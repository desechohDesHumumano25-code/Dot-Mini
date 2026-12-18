# Dat · Brave 1.0.6

[Español](#español) · [English](#english) · [Versiones anteriores / Older releases](https://github.com/desechohDesHumumano25-code/Dot-Mini/releases)

## Español

Dat (antes Dot Mini) es una extensión no oficial para Brave de escritorio. Muestra una tarjeta flotante para las llamadas de Dot en ChatGPT y separa el audio de la pestaña del micrófono. No necesita un programa de Windows.

1. [Descarga Dat 1.0.6](./downloads/Dat_Brave_1.0.6_Tarjeta_Flotante.zip) y descomprime el ZIP.
2. En `brave://extensions`, activa **Modo de desarrollador** y selecciona **Cargar descomprimida**. Elige **Dat**, la carpeta con `manifest.json`. Desactiva cualquier edición anterior de Dat antes de probar.
3. Desde la pestaña de Dot, pulsa el icono de Dat. Si aparece **Abrir Dat encima**, pulsa ese botón. En la prueba de Brave en Windows se usaron ambos clics.
4. Mantén abierta la pestaña de origen. La tarjeta usa **Imagen en imagen**, conserva el marco de Brave y sigue visible al cambiar de pestaña sin abrir otra pestaña de Dat.

La apertura y la persistencia se verificaron en Brave para Windows. No es una garantía para otros navegadores, sistemas o perfiles. Dat puede silenciar el audio de la pestaña vinculada; el botón del micrófono solo se habilita si Dat reconoce el control de la llamada en ChatGPT.

**Permisos:** sitio `https://chatgpt.com/*` y `storage` para preferencias y estado de la extensión. Esta versión no graba audio o pantalla, no almacena el contenido de la llamada ni lo envía a servidores propios. El selector ES/EN está en la tarjeta.

## English

Dat (formerly Dot Mini) is an unofficial Brave desktop extension. It shows a floating card for Dot calls on ChatGPT and keeps tab audio and microphone controls separate. No Windows companion app is needed.

1. [Download Dat 1.0.6](./downloads/Dat_Brave_1.0.6_Tarjeta_Flotante.zip) and extract it.
2. Open `brave://extensions`, turn on **Developer mode**, and select **Load unpacked**. Choose **Dat**, the folder containing `manifest.json`. Disable older Dat editions before testing.
3. Click the Dat icon from the Dot tab. If **Abrir Dat encima** appears, click it. Both clicks were needed in the Brave for Windows test.
4. Keep the source tab open. The card uses **Picture-in-Picture**, keeps Brave's window frame, and stays visible when switching tabs without opening an extra Dat tab.

Opening the card and switching tabs were verified in Brave for Windows. Other browsers, operating systems, and profiles were not verified. Dat can mute the linked tab's audio; the microphone button is only enabled when Dat recognizes ChatGPT's call control.

**Permissions:** `https://chatgpt.com/*` and `storage` for extension preferences and state. This version does not record audio or the screen, store call content, or send it to servers of its own. The card includes an ES/EN selector.

## Código y cambios / Source and changes

- [Dat 1.0.6](./Dat) · [Notas de versión / Release notes](./docs/Dat-1.0.6.md)
- The original root-level extension is the legacy 0.5 version. For 1.0.6, use the `Dat` folder above.
- ZIP SHA-256: `d32a56f1ba3c380a9c09aaec608007e58fff9a01079453b2444a9ff076c1e922`
