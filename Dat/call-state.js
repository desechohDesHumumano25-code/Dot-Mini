(function () {
  "use strict";
  const normalize = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[\s.!]+$/g, "").replace(/\s+/g, " ");
  const terms = {
    end: ["end call","hang up","end voice call","leave call","finalizar llamada","terminar llamada","colgar","colgar llamada","salir de la llamada","finalizar la llamada","terminar la llamada","finalizar conversacion de voz"],
    mute: ["mute","mute microphone","mute mic","mute your microphone","silenciar","silenciar microfono","silenciar el microfono","desactivar microfono","desactivar el microfono","mutear microfono"],
    unmute: ["unmute","unmute microphone","unmute mic","unmute your microphone","dejar de silenciar","dejar de silenciar el microfono","reactivar microfono","reactivar el microfono","activar microfono","activar el microfono","desmutear microfono","quitar silencio"],
    exit: ["exit voice mode","end voice conversation","salir del modo de voz","terminar conversacion de voz"]
  };
  const has = (key, labels) => labels.some(s => terms[key].includes(normalize(s)));
  function read(buttons) {
    const live = buttons.filter(b => b.visible && !b.disabled);
    const mics = live.filter(b => has("mute",b.labels) || has("unmute",b.labels));
    const ends = live.filter(b => has("end",b.labels) || has("exit",b.labels));
    if (mics.length !== 1 || ends.length !== 1 || mics[0] === ends[0]) return null;
    const mic=mics[0], end=ends[0];
    if (!mic.group || mic.group !== end.group) return null;
    const mute=has("mute",mic.labels), unmute=has("unmute",mic.labels);
    if (mute === unmute) return null;
    return {mic:mic.node,end:end.node,muted:unmute};
  }
  const starts = ["start call","start voice call","start voice","call dot","call","iniciar llamada","iniciar una llamada","iniciar llamada de voz","llamar","llamar a dot","iniciar voz"];
  const ended = ["call ended","voice call ended","llamada finalizada","llamada terminada"];
  globalThis.DotMiniState = {read, ended, matches:(labels,list)=>labels.some(v=>list.includes(normalize(v)))}; })();
