(function(){
"use strict";
const variants={
  "es": {
    "open": "Abrir panel flotante de Dot Mini",
    "unavailable": "Ventana flotante no disponible",
    "openError": "No se pudo abrir Dot Mini",
    "ended": "Los controles de la llamada dejaron de estar visibles.",
    "busy": "Dot trabajando",
    "idle": "Dot en reposo",
    "signal": "Señal de Dot",
    "muted": "Llamada · Micrófono silenciado",
    "active": "Llamada · Micrófono activo",
    "notDetected": "Llamada no detectada",
    "unmute": "Reactivar",
    "mute": "Silenciar",
    "hang": "Colgar",
    "ending": "Finalizando…",
    "checking": "Comprobando el cambio…",
    "notConfirmed": "Dot no confirmó el cambio. Revísalo en la pestaña.",
    "checkingCall": "Comprobando llamada…",
    "language": "Idioma",
    "load": "Cargar JSON",
    "invalid": "JSON de idioma no válido.",
    "loaded": "Idioma cargado."
  },
  "en": {
    "open": "Open the Dot Mini floating panel",
    "unavailable": "Floating window unavailable",
    "openError": "Could not open Dot Mini",
    "ended": "The call controls are no longer visible.",
    "busy": "Dot is working",
    "idle": "Dot is idle",
    "signal": "Dot signal",
    "muted": "Call · Microphone muted",
    "active": "Call · Microphone on",
    "notDetected": "No call detected",
    "unmute": "Unmute",
    "mute": "Mute",
    "hang": "Hang up",
    "ending": "Ending call…",
    "checking": "Checking the change…",
    "notConfirmed": "Dot did not confirm the change. Check the original tab.",
    "checkingCall": "Checking call…",
    "language": "Language",
    "load": "Load JSON",
    "invalid": "Invalid language JSON.",
    "loaded": "Language file loaded."
  }
};
function unpack(obj){
  if(!obj || typeof obj!=="object" || Array.isArray(obj))return null;
  const known=Object.keys(variants.es), keys=Object.keys(obj);
  if(!keys.length || keys.length>known.length || keys.some(k=>!known.includes(k)))return null;
  const cleaned={};
  for(const k of keys){
    const v=obj[k];
    if(typeof v!=="string" || !v.trim() || v.length>180 || /[\u0000-\u001f]/.test(v))return null;
    cleaned[k]=v;
  }
  return cleaned;
}
function phrase(l,key,custom){
  const pack=l==="en"?variants.en:variants.es;
  return (l==="custom"&&custom&&Object.hasOwn(custom,key)?custom[key]:pack[key]) || variants.es[key] || "";
}
const api={variants,unpack,phrase};
if(typeof module==="object"&&module.exports) module.exports=api;
else globalThis.DotMiniLanguage=api;
})();
