# Dot Mini · v0.4.0

Complemento no oficial para Brave de escritorio. Abre una ventana flotante con el estado de la llamada de Dot y los controles para silenciar, reactivar y colgar. Requiere que Brave permita ventanas flotantes de documentos.

## Inicio rápido

1. Descarga [el ZIP de Dot Mini 0.4](https://github.com/desechohDesHumumano25-code/Dot-Mini/releases/tag/v0.4.0) y descomprímelo.
2. En `brave://extensions`, activa **Modo de desarrollador** y usa **Cargar descomprimida** con la carpeta que contiene `manifest.json`.
3. Abre Dot y, durante una llamada, pulsa **Dot Mini** dentro de la pestaña. No recargues si ya estás en una llamada que quieras mantener.

## Qué se probó

La ventana y el silenciamiento se comprobaron en Brave/Windows durante el desarrollo. El autocierre depende de que la página confirme el fin de la llamada. El **indicador de actividad no funcionó en la prueba real de Brave** y no se considera una función lista. El complemento no toma audio ni graba la pantalla, no requiere cuenta aparte, no almacena el contenido de la llamada y no envía datos a servidores propios.

SHA-256 del ZIP: `df0269334f85ffe3c8fed6ff7a4d11a831c9cb9c86ec5d269da7494043bb718b`.

## Próxima idea: Visor Mini de trabajo

Ventana flotante de solo lectura para mostrar la vista compartida de una pestaña y el progreso seleccionado de una tarea en Linux, sin exponer el resto de la sesión. Propuesta en la lista; no implementada. No se ha comprobado si un complemento puede reutilizar directamente la vista que hoy aparece en el chat.
