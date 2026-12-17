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
  const busy = ["dot is working","dot is working on it","dot esta trabajando","dot esta trabajando en ello","dot esta trabajando en esto"];
  const idle = ["dot is idle","dot is not working","dot esta en reposo","dot no esta trabajando"];
  const matches = (labels, list) => labels.some(v => list.includes(normalize(v)));
  const canClose = ({hadCall,endVisible,startCount,endedExplicit}) => hadCall && !endVisible && (startCount === 1 || endedExplicit);
  function activity(labels) {
    const yes = matches(labels,busy), no = matches(labels,idle);
    return yes !== no ? (yes ? "busy" : "idle") : "unknown";
  }
  const avatarSlot = 'span[role="presentation"] > span.relative.block > span.pointer-events-none.absolute[class~="-inset-1/2"] > span.contents';
  function avatarSignal(region, shown) {
    if (!region) return false;
    const slots=[...region.querySelectorAll(avatarSlot)];
    if (slots.length!==1) return false;
    // This is the ornament slot beside the avatar, never the adjacent avatar image.
    return [...slots[0].querySelectorAll('svg,img,[role="img"]')].some(shown);
  }
  function lampPixels(pixels,size=64) {
    let amber=0, bright=0;
    for(let y=Math.floor(size*.16); y<Math.ceil(size*.42); y++)
      for(let x=Math.floor(size*.52); x<Math.ceil(size*.78); x++){
        const k=4*(y*size+x),[r,g,b,a]=[pixels[k],pixels[k+1],pixels[k+2],pixels[k+3]];
        if(a<72 || r<115 || r-g<10 || g<.56*r || g>.96*r || g-b<16)continue;
        amber++;
        if(r>=180 && g>=135)bright++;
      }
    return amber>=5 && bright>=2;
  }
  const slotSelector=avatarSlot;
  if (typeof module === "object" && module.exports) module.exports={read, starts, ended, matches, canClose, activity, avatarSignal, lampPixels, slotSelector, isEnd:labels=>has("end",labels)||has("exit",labels)};
  else globalThis.DotMiniState={read, starts, ended, matches, canClose, activity, avatarSignal, lampPixels, slotSelector, isEnd:labels=>has("end",labels)||has("exit",labels)};
})();
