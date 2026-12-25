package com.lisandre.manualcam

import android.annotation.SuppressLint
import android.content.ContentValues
import android.content.Context
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraMetadata
import android.hardware.camera2.CaptureRequest
import android.hardware.camera2.params.RggbChannelVector
import android.os.Build
import android.provider.MediaStore
import android.util.Range
import androidx.camera.camera2.interop.Camera2CameraControl
import androidx.camera.camera2.interop.Camera2CameraInfo
import androidx.camera.camera2.interop.CaptureRequestOptions
import androidx.camera.core.Camera
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.video.MediaStoreOutputOptions
import androidx.camera.video.Quality
import androidx.camera.video.QualitySelector
import androidx.camera.video.Recorder
import androidx.camera.video.Recording
import androidx.camera.video.VideoCapture
import androidx.camera.video.VideoRecordEvent
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleOwner
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import kotlinx.coroutines.suspendCancellableCoroutine
import java.text.SimpleDateFormat
import java.util.Locale

/** What the hardware actually allows. Queried once per camera. */
data class CameraCaps(
    val isoRange: Range<Int> = Range(50, 3200),
    val exposureRange: Range<Long> = Range(1_000_000L, 66_000_000L),
    val minFocusDistance: Float = 10f,
    val zoomMin: Float = 1f,
    val zoomMax: Float = 1f,
    val hardwareLevel: String = "?",
    val supportsManualSensor: Boolean = false,
)

/** Everything the user can dial by hand. */
data class ManualSettings(
    val exposureManual: Boolean = false,
    val iso: Int = 200,
    val exposureNanos: Long = 16_666_666L, // 1/60
    val focusManual: Boolean = false,
    val focusDiopters: Float = 0f,         // 0 = infinity
    val wbManual: Boolean = false,
    val wbKelvin: Int = 5600,
)

enum class CaptureMode { PHOTO, VIDEO }

class CameraEngine(private val context: Context) {

    private var provider: ProcessCameraProvider? = null
    private var camera: Camera? = null
    private var imageCapture: ImageCapture? = null
    private var videoCapture: VideoCapture<Recorder>? = null
    private var recording: Recording? = null

    var caps: CameraCaps = CameraCaps(); private set
    val isRecording: Boolean get() = recording != null

    suspend fun bind(
        lifecycleOwner: LifecycleOwner,
        surfaceProvider: Preview.SurfaceProvider,
        mode: CaptureMode,
        settings: ManualSettings,
    ) {
        val cameraProvider = provider ?: awaitProvider().also { provider = it }
        cameraProvider.unbindAll()

        val preview = Preview.Builder().build().apply { setSurfaceProvider(surfaceProvider) }
        val selector = CameraSelector.DEFAULT_BACK_CAMERA

        camera = when (mode) {
            CaptureMode.PHOTO -> {
                val ic = ImageCapture.Builder()
                    .setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY)
                    .build()
                imageCapture = ic
                videoCapture = null
                cameraProvider.bindToLifecycle(lifecycleOwner, selector, preview, ic)
            }
            CaptureMode.VIDEO -> {
                val recorder = Recorder.Builder()
                    .setQualitySelector(QualitySelector.from(Quality.UHD))
                    .build()
                val vc = VideoCapture.withOutput(recorder)
                videoCapture = vc
                imageCapture = null
                cameraProvider.bindToLifecycle(lifecycleOwner, selector, preview, vc)
            }
        }

        caps = readCaps(camera!!)
        apply(settings)
    }

    /** ProcessCameraProvider.getInstance returns a ListenableFuture; bridge it without pulling in Guava. */
    private suspend fun awaitProvider(): ProcessCameraProvider = suspendCancellableCoroutine { cont ->
        val future = ProcessCameraProvider.getInstance(context)
        future.addListener({
            try {
                cont.resume(future.get())
            } catch (e: Throwable) {
                cont.resumeWithException(e)
            }
        }, ContextCompat.getMainExecutor(context))
    }

    private fun readCaps(cam: Camera): CameraCaps {
        val info = Camera2CameraInfo.from(cam.cameraInfo)
        val iso = info.getCameraCharacteristic(CameraCharacteristics.SENSOR_INFO_SENSITIVITY_RANGE)
        val exp = info.getCameraCharacteristic(CameraCharacteristics.SENSOR_INFO_EXPOSURE_TIME_RANGE)
        val minFocus = info.getCameraCharacteristic(CameraCharacteristics.LENS_INFO_MINIMUM_FOCUS_DISTANCE)
        val level = info.getCameraCharacteristic(CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL)
        val capabilities = info.getCameraCharacteristic(
            CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES
        ) ?: IntArray(0)
        val zoom = cam.cameraInfo.zoomState.value

        return CameraCaps(
            isoRange = iso ?: Range(50, 3200),
            exposureRange = exp ?: Range(1_000_000L, 66_000_000L),
            minFocusDistance = minFocus ?: 10f,
            zoomMin = zoom?.minZoomRatio ?: 1f,
            zoomMax = zoom?.maxZoomRatio ?: 1f,
            hardwareLevel = when (level) {
                CameraMetadata.INFO_SUPPORTED_HARDWARE_LEVEL_3 -> "LEVEL_3"
                CameraMetadata.INFO_SUPPORTED_HARDWARE_LEVEL_FULL -> "FULL"
                CameraMetadata.INFO_SUPPORTED_HARDWARE_LEVEL_LIMITED -> "LIMITED"
                CameraMetadata.INFO_SUPPORTED_HARDWARE_LEVEL_LEGACY -> "LEGACY"
                CameraMetadata.INFO_SUPPORTED_HARDWARE_LEVEL_EXTERNAL -> "EXTERNAL"
                else -> "?"
            },
            supportsManualSensor = capabilities.contains(
                CameraMetadata.REQUEST_AVAILABLE_CAPABILITIES_MANUAL_SENSOR
            ),
        )
    }

    /** Push the manual dials into the live repeating request. No rebind needed. */
    @SuppressLint("UnsafeOptInUsageError")
    fun apply(s: ManualSettings) {
        val cam = camera ?: return
        val b = CaptureRequestOptions.Builder()

        if (s.exposureManual) {
            b.setCaptureRequestOption(CaptureRequest.CONTROL_AE_MODE, CameraMetadata.CONTROL_AE_MODE_OFF)
            b.setCaptureRequestOption(
                CaptureRequest.SENSOR_SENSITIVITY,
                s.iso.coerceIn(caps.isoRange.lower, caps.isoRange.upper)
            )
            b.setCaptureRequestOption(
                CaptureRequest.SENSOR_EXPOSURE_TIME,
                s.exposureNanos.coerceIn(caps.exposureRange.lower, caps.exposureRange.upper)
            )
        } else {
            b.setCaptureRequestOption(CaptureRequest.CONTROL_AE_MODE, CameraMetadata.CONTROL_AE_MODE_ON)
        }

        if (s.focusManual) {
            b.setCaptureRequestOption(CaptureRequest.CONTROL_AF_MODE, CameraMetadata.CONTROL_AF_MODE_OFF)
            b.setCaptureRequestOption(
                CaptureRequest.LENS_FOCUS_DISTANCE,
                s.focusDiopters.coerceIn(0f, caps.minFocusDistance)
            )
        } else {
            b.setCaptureRequestOption(
                CaptureRequest.CONTROL_AF_MODE,
                CameraMetadata.CONTROL_AF_MODE_CONTINUOUS_VIDEO
            )
        }

        if (s.wbManual) {
            b.setCaptureRequestOption(CaptureRequest.CONTROL_AWB_MODE, CameraMetadata.CONTROL_AWB_MODE_OFF)
            b.setCaptureRequestOption(
                CaptureRequest.COLOR_CORRECTION_MODE,
                CameraMetadata.COLOR_CORRECTION_MODE_TRANSFORM_MATRIX
            )
            b.setCaptureRequestOption(CaptureRequest.COLOR_CORRECTION_GAINS, kelvinToGains(s.wbKelvin))
        } else {
            b.setCaptureRequestOption(CaptureRequest.CONTROL_AWB_MODE, CameraMetadata.CONTROL_AWB_MODE_AUTO)
        }

        Camera2CameraControl.from(cam.cameraControl).captureRequestOptions = b.build()
    }

    fun setZoom(ratio: Float) {
        camera?.cameraControl?.setZoomRatio(ratio.coerceIn(caps.zoomMin, caps.zoomMax))
    }

    fun takePhoto(onDone: (String?) -> Unit) {
        val ic = imageCapture ?: return onDone(null)
        val name = "MC_${stamp()}"
        val values = ContentValues().apply {
            put(MediaStore.MediaColumns.DISPLAY_NAME, name)
            put(MediaStore.MediaColumns.MIME_TYPE, "image/jpeg")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Images.Media.RELATIVE_PATH, "DCIM/ManualCam")
            }
        }
        val options = ImageCapture.OutputFileOptions.Builder(
            context.contentResolver, MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values
        ).build()

        ic.takePicture(
            options,
            ContextCompat.getMainExecutor(context),
            object : ImageCapture.OnImageSavedCallback {
                override fun onImageSaved(result: ImageCapture.OutputFileResults) = onDone(name)
                override fun onError(e: ImageCaptureException) = onDone(null)
            }
        )
    }

    @SuppressLint("MissingPermission")
    fun toggleRecording(onEvent: (VideoRecordEvent) -> Unit) {
        recording?.let { it.stop(); recording = null; return }
        val vc = videoCapture ?: return

        val values = ContentValues().apply {
            put(MediaStore.MediaColumns.DISPLAY_NAME, "MC_${stamp()}")
            put(MediaStore.MediaColumns.MIME_TYPE, "video/mp4")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Video.Media.RELATIVE_PATH, "DCIM/ManualCam")
            }
        }
        val output = MediaStoreOutputOptions
            .Builder(context.contentResolver, MediaStore.Video.Media.EXTERNAL_CONTENT_URI)
            .setContentValues(values)
            .build()

        recording = vc.output
            .prepareRecording(context, output)
            .withAudioEnabled()
            .start(ContextCompat.getMainExecutor(context)) { event ->
                if (event is VideoRecordEvent.Finalize) recording = null
                onEvent(event)
            }
    }

    private fun stamp(): String =
        SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(System.currentTimeMillis())

    companion object {
        /** Rough daylight-locus approximation. Good enough to eyeball on a monitor. */
        fun kelvinToGains(kelvin: Int): RggbChannelVector {
            val t = kelvin.coerceIn(2000, 10000) / 100.0

            val r = if (t <= 66) 255.0 else
                (329.698727446 * Math.pow(t - 60, -0.1332047592)).coerceIn(0.0, 255.0)
            val g = if (t <= 66)
                (99.4708025861 * Math.log(t) - 161.1195681661).coerceIn(0.0, 255.0)
            else
                (288.1221695283 * Math.pow(t - 60, -0.0755148492)).coerceIn(0.0, 255.0)
            val b = if (t >= 66) 255.0 else if (t <= 19) 0.0 else
                (138.5177312231 * Math.log(t - 10) - 305.0447927307).coerceIn(0.0, 255.0)

            // Gains are the inverse of the illuminant, normalised so green == 1.
            val gr = if (r > 1) g / r else 1.0
            val gb = if (b > 1) g / b else 4.0
            return RggbChannelVector(
                gr.coerceIn(0.5, 4.0).toFloat(),
                1f,
                1f,
                gb.coerceIn(0.5, 4.0).toFloat()
            )
        }

        /** 16666666ns -> "1/60" */
        fun shutterLabel(nanos: Long): String {
            val denom = (1_000_000_000.0 / nanos).toInt()
            return if (denom >= 1) "1/$denom" else String.format(Locale.US, "%.1fs", nanos / 1e9)
        }
    }
}
