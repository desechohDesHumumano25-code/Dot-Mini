# Dot Mini · v0.5.0

[Español](#español) · [English](#english)

## Español

Complemento no oficial para Brave de escritorio. Abre una ventana flotante con el estado de la llamada de Dot y los controles para silenciar, reactivar y colgar. Requiere que Brave permita ventanas flotantes de documentos.

### Inicio rápido

1. Descarga [el ZIP de Dot Mini 0.5](https://github.com/desechohDesHumumano25-code/Dot-Mini/releases/tag/v0.5.0) y descomprímelo.
2. En `brave://extensions`, activa **Modo de desarrollador** y usa **Cargar descomprimida** con la carpeta que contiene `manifest.json`.
3. Abre Dot y, durante una llamada, pulsa **Dot Mini** dentro de la pestaña. No recargues si ya estás en una llamada que quieras mantener.

### Idioma

Una sola extensión, con español por defecto y selector **ES/EN**. **Cargar JSON** importa un diccionario local que usa las claves de `idiomas/es.json` o `idiomas/en.json`. La preferencia se guarda localmente.

### Qué se probó

La ventana y el silenciamiento se comprobaron en Brave/Windows durante el desarrollo. El autocierre depende de que la página confirme el fin de la llamada. El **indicador de actividad no funcionó en la prueba real de Brave** y no se considera una función lista. El complemento no toma audio ni graba la pantalla, no requiere cuenta aparte, no almacena el contenido de la llamada y no envía datos a servidores propios.

SHA-256 del ZIP: `5ea0a692e3f70da742f3f2f95b60b2278fd65cb9de11e77bb746c5549e3b6436`.

### Próxima idea: Visor Mini de trabajo

Ventana flotante de solo lectura para mostrar la vista compartida de una pestaña y el progreso seleccionado de una tarea en Linux, sin exponer el resto de la sesión. Propuesta en la lista; no implementada. No se ha comprobado si un complemento puede reutilizar directamente la vista que hoy aparece en el chat.

## English

An unofficial add-on for Brave desktop. Dot Mini opens a floating panel with the Dot call status and controls to mute, unmute, or hang up. Brave must support Document Picture-in-Picture.

### Quick start

1. Download [the Dot Mini 0.5 ZIP](https://github.com/desechohDesHumumano25-code/Dot-Mini/releases/tag/v0.5.0) and extract it.
2. Open `brave://extensions`, enable **Developer mode**, and select **Load unpacked**. Choose the folder containing `manifest.json`.
3. Open Dot. During a call, click **Dot Mini** inside the page. Do not reload a page if you want to keep its current call.

### Language

One extension, with Spanish by default and an **ES/EN** selector. **Load JSON** imports a local dictionary using the keys in `idiomas/es.json` or `idiomas/en.json`. The preference is stored locally.

### What was tested

Opening the panel and muting the microphone were tested in Brave on Windows. Automatic closure depends on the page confirming that the call ended. The **activity indicator did not work in the live Brave test** and is not a supported feature. The add-on does not capture audio, record your screen, store call content, or send data to its own servers. No separate account is required.

### Future idea: Floating work viewer

A read-only floating window for the shared view of a browser tab and selected progress from a Linux task, without exposing the rest of the session. This is a proposal, not an implemented feature. Reusing the existing browser view in chat has not been verified.

The ZIP checksum above applies to both language sections.
