package com.lisandre.manualcam

import android.view.ViewGroup
import androidx.camera.view.PreviewView
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.camera.video.VideoRecordEvent

private val Amber = Color(0xFFFFB300)
private val Dim = Color(0xCC1A1A1A)

/** Standard cine/stills shutter speeds, as denominators of a second. */
private val SHUTTERS = listOf(8, 15, 24, 30, 48, 50, 60, 100, 120, 250, 500, 1000, 2000, 4000, 8000)

private enum class Dial { NONE, ISO, SHUTTER, FOCUS, WB }

@Composable
fun CameraScreen() {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val engine = remember { CameraEngine(context) }

    var mode by remember { mutableStateOf(CaptureMode.VIDEO) }
    var settings by remember { mutableStateOf(ManualSettings()) }
    var dial by remember { mutableStateOf(Dial.NONE) }
    var zoom by remember { mutableStateOf(1f) }
    var recording by remember { mutableStateOf(false) }
    var toast by remember { mutableStateOf<String?>(null) }
    var caps by remember { mutableStateOf(CameraCaps()) }

    val previewView = remember {
        PreviewView(context).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
            )
            implementationMode = PreviewView.ImplementationMode.COMPATIBLE
            scaleType = PreviewView.ScaleType.FIT_CENTER
        }
    }

    // Rebind only when the capture mode changes.
    LaunchedEffect(mode) {
        engine.bind(lifecycleOwner, previewView.surfaceProvider, mode, settings)
        caps = engine.caps
        zoom = 1f
    }

    // Manual dials go straight into the live request.
    LaunchedEffect(settings) { engine.apply(settings) }

    LaunchedEffect(toast) {
        if (toast != null) {
            kotlinx.coroutines.delay(1800)
            toast = null
        }
    }

    Box(Modifier.fillMaxSize().background(Color.Black)) {

        AndroidView(factory = { previewView }, modifier = Modifier.fillMaxSize())

        // ---- top readout -------------------------------------------------
        Row(
            Modifier.align(Alignment.TopStart).padding(16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Readout(if (mode == CaptureMode.VIDEO) "4K" else "FOTO")
            Readout("ISO ${if (settings.exposureManual) settings.iso.toString() else "AUTO"}")
            Readout(
                if (settings.exposureManual) CameraEngine.shutterLabel(settings.exposureNanos) else "SHUT AUTO"
            )
            Readout(if (settings.wbManual) "${settings.wbKelvin}K" else "WB AUTO")
            Readout(if (settings.focusManual) "MF" else "AF")
            if (!caps.supportsManualSensor) Readout("SEM MANUAL HW", Color(0xFFFF5252))
        }

        if (recording) {
            Row(
                Modifier.align(Alignment.TopEnd).padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(Modifier.size(10.dp).clip(CircleShape).background(Color(0xFFFF1744)))
                Spacer(Modifier.width(6.dp))
                Text("REC", color = Color(0xFFFF1744), fontWeight = FontWeight.Bold, fontSize = 13.sp)
            }
        }

        toast?.let {
            Text(
                it,
                color = Amber,
                fontSize = 13.sp,
                modifier = Modifier.align(Alignment.TopCenter).padding(top = 56.dp)
                    .background(Dim, RoundedCornerShape(4.dp)).padding(horizontal = 10.dp, vertical = 4.dp)
            )
        }

        // ---- right-hand dial column -------------------------------------
        Column(
            Modifier.align(Alignment.CenterEnd).padding(end = 12.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
            horizontalAlignment = Alignment.End
        ) {
            DialButton("ISO", if (settings.exposureManual) "${settings.iso}" else "A", dial == Dial.ISO) {
                dial = if (dial == Dial.ISO) Dial.NONE else Dial.ISO
            }
            DialButton(
                "SHUT",
                if (settings.exposureManual) CameraEngine.shutterLabel(settings.exposureNanos) else "A",
                dial == Dial.SHUTTER
            ) { dial = if (dial == Dial.SHUTTER) Dial.NONE else Dial.SHUTTER }
            DialButton("FOCO", if (settings.focusManual) "M" else "A", dial == Dial.FOCUS) {
                dial = if (dial == Dial.FOCUS) Dial.NONE else Dial.FOCUS
            }
            DialButton("WB", if (settings.wbManual) "${settings.wbKelvin / 100}" else "A", dial == Dial.WB) {
                dial = if (dial == Dial.WB) Dial.NONE else Dial.WB
            }
        }

        // ---- bottom deck -------------------------------------------------
        Column(
            Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(bottom = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            if (dial != Dial.NONE) {
                DialSlider(dial, settings, caps) { settings = it }
                Spacer(Modifier.height(10.dp))
            }

            // zoom presets that the lens set actually covers
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf(0.6f, 1f, 2f, 3f, 5f, 10f)
                    .filter { it >= caps.zoomMin - 0.01f && it <= caps.zoomMax + 0.01f }
                    .forEach { z ->
                        Pill(if (z < 1f) ".6x" else "${z.toInt()}x", selected = zoom == z) {
                            zoom = z; engine.setZoom(z)
                        }
                    }
            }

            Spacer(Modifier.height(12.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
                Pill("FOTO", selected = mode == CaptureMode.PHOTO, enabled = !recording) {
                    if (!recording) mode = CaptureMode.PHOTO
                }
                Spacer(Modifier.width(20.dp))

                // shutter / record
                Box(
                    Modifier.size(66.dp).clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.18f))
                        .border(BorderStroke(3.dp, Color.White), CircleShape)
                        .clickable {
                            if (mode == CaptureMode.PHOTO) {
                                engine.takePhoto { name -> toast = name?.let { "Salvo: $it" } ?: "Falhou" }
                            } else {
                                engine.toggleRecording { ev ->
                                    when (ev) {
                                        is VideoRecordEvent.Start -> recording = true
                                        is VideoRecordEvent.Finalize -> {
                                            recording = false
                                            toast = if (ev.hasError()) "Erro ao gravar" else "Video salvo"
                                        }
                                    }
                                }
                            }
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Box(
                        Modifier
                            .size(if (mode == CaptureMode.VIDEO && recording) 26.dp else 50.dp)
                            .clip(if (mode == CaptureMode.VIDEO && recording) RoundedCornerShape(5.dp) else CircleShape)
                            .background(if (mode == CaptureMode.VIDEO) Color(0xFFFF1744) else Color.White)
                    )
                }

                Spacer(Modifier.width(20.dp))
                Pill("VIDEO", selected = mode == CaptureMode.VIDEO, enabled = !recording) {
                    if (!recording) mode = CaptureMode.VIDEO
                }
            }
        }
    }
}

@Composable
private fun DialSlider(
    dial: Dial,
    s: ManualSettings,
    caps: CameraCaps,
    onChange: (ManualSettings) -> Unit,
) {
    Column(
        Modifier.fillMaxWidth(0.7f).background(Dim, RoundedCornerShape(10.dp)).padding(14.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        when (dial) {
            Dial.ISO -> {
                AutoToggle("ISO / OBTURADOR", s.exposureManual) {
                    onChange(s.copy(exposureManual = it))
                }
                if (s.exposureManual) {
                    Text("ISO ${s.iso}", color = Amber, fontFamily = FontFamily.Monospace, fontSize = 15.sp)
                    Slider(
                        value = s.iso.toFloat(),
                        onValueChange = { onChange(s.copy(iso = it.toInt())) },
                        valueRange = caps.isoRange.lower.toFloat()..caps.isoRange.upper.toFloat()
                    )
                    Text(
                        "${caps.isoRange.lower} - ${caps.isoRange.upper}",
                        color = Color.Gray, fontSize = 10.sp
                    )
                }
            }
            Dial.SHUTTER -> {
                AutoToggle("ISO / OBTURADOR", s.exposureManual) {
                    onChange(s.copy(exposureManual = it))
                }
                if (s.exposureManual) {
                    val usable = SHUTTERS.filter {
                        val n = 1_000_000_000L / it
                        n in caps.exposureRange.lower..caps.exposureRange.upper
                    }.ifEmpty { SHUTTERS }
                    val idx = usable.indexOfFirst {
                        1_000_000_000L / it <= s.exposureNanos
                    }.let { if (it < 0) usable.lastIndex else it }

                    Text(
                        "1/${usable[idx]}",
                        color = Amber, fontFamily = FontFamily.Monospace, fontSize = 15.sp
                    )
                    Slider(
                        value = idx.toFloat(),
                        onValueChange = {
                            onChange(s.copy(exposureNanos = 1_000_000_000L / usable[it.toInt()]))
                        },
                        valueRange = 0f..usable.lastIndex.toFloat(),
                        steps = (usable.size - 2).coerceAtLeast(0)
                    )
                }
            }
            Dial.FOCUS -> {
                AutoToggle("FOCO", s.focusManual) { onChange(s.copy(focusManual = it)) }
                if (s.focusManual) {
                    val cm = if (s.focusDiopters <= 0.01f) "INF" else "${(100f / s.focusDiopters).toInt()} cm"
                    Text(cm, color = Amber, fontFamily = FontFamily.Monospace, fontSize = 15.sp)
                    Slider(
                        value = s.focusDiopters,
                        onValueChange = { onChange(s.copy(focusDiopters = it)) },
                        valueRange = 0f..caps.minFocusDistance
                    )
                }
            }
            Dial.WB -> {
                AutoToggle("BALANCO DE BRANCO", s.wbManual) { onChange(s.copy(wbManual = it)) }
                if (s.wbManual) {
                    Text("${s.wbKelvin} K", color = Amber, fontFamily = FontFamily.Monospace, fontSize = 15.sp)
                    Slider(
                        value = s.wbKelvin.toFloat(),
                        onValueChange = { onChange(s.copy(wbKelvin = (it / 100).toInt() * 100)) },
                        valueRange = 2000f..10000f
                    )
                }
            }
            Dial.NONE -> {}
        }
    }
}

@Composable
private fun AutoToggle(label: String, manual: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        Modifier.fillMaxWidth().padding(bottom = 6.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Pill("AUTO", selected = !manual) { onChange(false) }
            Pill("MANUAL", selected = manual) { onChange(true) }
        }
    }
}

@Composable
private fun Readout(text: String, color: Color = Amber) {
    Text(
        text,
        color = color,
        fontSize = 11.sp,
        fontFamily = FontFamily.Monospace,
        modifier = Modifier.background(Dim, RoundedCornerShape(3.dp))
            .padding(horizontal = 6.dp, vertical = 3.dp)
    )
}

@Composable
private fun DialButton(label: String, value: String, selected: Boolean, onClick: () -> Unit) {
    Column(
        Modifier.width(64.dp)
            .background(if (selected) Amber.copy(alpha = 0.22f) else Dim, RoundedCornerShape(6.dp))
            .border(
                BorderStroke(1.dp, if (selected) Amber else Color.White.copy(alpha = 0.25f)),
                RoundedCornerShape(6.dp)
            )
            .clickable(onClick = onClick)
            .padding(vertical = 6.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(label, color = Color.White.copy(alpha = 0.7f), fontSize = 9.sp)
        Text(value, color = if (selected) Amber else Color.White, fontSize = 13.sp, fontFamily = FontFamily.Monospace)
    }
}

@Composable
private fun Pill(text: String, selected: Boolean, enabled: Boolean = true, onClick: () -> Unit) {
    Text(
        text,
        color = when {
            !enabled -> Color.Gray
            selected -> Color.Black
            else -> Color.White
        },
        fontSize = 11.sp,
        fontWeight = FontWeight.Bold,
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .background(if (selected) Amber else Color.White.copy(alpha = 0.12f))
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 6.dp)
    )
}
