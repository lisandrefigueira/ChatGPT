# ManualCam

Câmera manual para Android, de uso pessoal. Feita para o Galaxy S25.

Inspirada no Rabbit Cam, mas sem assinatura, sem cadastro e sem telemetria.
Nada sai do aparelho.

## O que faz (v0.1)

- **Exposição manual** — ISO e obturador travados por `CONTROL_AE_MODE_OFF`.
  A faixa vem do próprio sensor (`SENSOR_INFO_SENSITIVITY_RANGE`), não é chutada.
- **Obturador** em passos de cinema: 1/8 a 1/8000, filtrados pelo que o sensor aceita.
- **Foco manual** por dioptria, com leitura em centímetros, e AF contínuo quando em AUTO.
- **Balanço de branco manual** em Kelvin (2000–10000 K), via ganhos RGB.
- **Troca de lente** pelos presets de zoom que o aparelho realmente expõe
  (0.6x / 1x / 2x / 3x / 5x / 10x — os fora de faixa somem da barra).
- **Foto** (JPEG, qualidade máxima) e **vídeo 4K** com áudio, no mesmo app.
- Arquivos vão para `DCIM/ManualCam` na galeria.
- Leitura de topo no estilo de monitor de câmera, com indicador REC.

Se o aparelho não declarar `MANUAL_SENSOR`, o app avisa em vermelho no topo
em vez de fingir que os controles funcionam.

## Instalar no celular

1. Copie o `app-debug.apk` para o celular.
2. No S25: **Configurações › Apps › Acesso especial › Instalar apps desconhecidos**
   e libere o app de onde vai abrir o arquivo (Meus Arquivos, Drive, etc).
3. Abra o APK e instale. Na primeira vez o Play Protect pergunta — é só confirmar.
4. Permita câmera e microfone.

O APK é assinado com a chave de debug. Isso serve para uso pessoal; só não dá
para publicar na Play Store assim.

## Compilar

Precisa de JDK 17+, Android SDK 35 e build-tools 35.

```bash
ANDROID_HOME=/caminho/do/sdk gradle :app:assembleDebug
# saída: app/build/outputs/apk/debug/app-debug.apk
```

## Estrutura

| Arquivo | Papel |
|---|---|
| `CameraEngine.kt` | CameraX + Camera2 Interop: capacidades do sensor, request manual, foto, vídeo |
| `CameraScreen.kt` | UI em Compose: leitura de topo, coluna de dials, slider, deck inferior |
| `MainActivity.kt` | Permissões e tema |

Os controles manuais entram pelo `Camera2CameraControl.captureRequestOptions`,
que altera o *repeating request* ao vivo — mexer no ISO não refaz o binding,
então o preview não pisca.

## Ainda não tem

Log/LUT, focus peaking, zebra, histograma, ProRes, monitor remoto, gravação em SSD.
