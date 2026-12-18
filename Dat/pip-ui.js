globalThis.DatStartPip = (window, sessionToken) => {
  "use strict";
  const document = window.document;
  document.title="Dat";
  // A constructed stylesheet belongs to the document that created it.
  const sheet=new window.CSSStyleSheet();
  sheet.replaceSync(":root{color-scheme:dark;font:13px/1.4 system-ui,sans-serif;background:#101623;color:#eaf0fa}\n*{box-sizing:border-box}\n[hidden]{display:none!important}\nbody{margin:0;width:100%;max-width:100vw;padding:8px}\n.card{background:#181f2c;border:1px solid #364257;border-radius:12px;padding:11px;box-shadow:0 3px 12px #0004}\nheader,.brand,.state{display:flex;align-items:center}\nheader{justify-content:space-between;gap:10px}\n.brand{gap:8px;font-size:17px;line-height:1.15}\n.brand img{object-fit:contain}\n.state{gap:7px;min-height:18px;margin:8px 0 9px;color:#c0cde0;overflow-wrap:anywhere}\n#dot{width:7px;height:7px;flex:none;background:#7ed8bc;border-radius:50%}\n.row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}\n.secondary{margin-top:6px}\nbutton,select{min-height:33px;border:1px solid #41516b;border-radius:7px;background:#252e3e;color:#f0f4fb;font:inherit;padding:5px 7px;line-height:1.2}\nbutton{min-width:0;overflow-wrap:anywhere;cursor:pointer}\nbutton:not(:disabled):not([aria-disabled=true]):hover,select:hover{background:#30415b}\nbutton:disabled,button[aria-disabled=true]{color:#aebace;background:#202838;cursor:default}\nbutton[data-pressed=\"true\"]:not(:disabled):not([aria-disabled=true]){background:#203b37;color:#a4eed4;border-color:#507c70}\nselect{min-height:29px}\n:focus-visible{outline:2px solid #9cbcfc;outline-offset:2px}\n.feedback{margin:8px 0 0;color:#ffd0a1;font-size:12px}\n.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n\nbody{margin:0;display:block;min-width:0;min-height:0}.card{width:min(100%,360px);margin:auto}");
  document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];
  const node=(tag,props={},parent)=>{
    const element=document.createElement(tag);
    Object.assign(element,props);
    if(parent) parent.append(element);
    return element;
  };
  const card=node("main",{className:"card"},document.body);
  const header=node("header",{},card), brand=node("div",{className:"brand"},header);
  node("img",{src:"data:image/png;base64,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",width:22,height:22,alt:""},brand);
  node("strong",{textContent:"Dat"},brand);
  const group=node("div",{className:"language"},header);
  node("label",{id:"language-label",htmlFor:"language",className:"sr-only",textContent:"Idioma"},group);
  const langSelect=node("select",{id:"language"},group);
  node("option",{value:"es",textContent:"ES"},langSelect);node("option",{value:"en",textContent:"EN"},langSelect);
  const line=node("p",{className:"state"},card);line.setAttribute("role","status");
  node("span",{id:"dot",hidden:true},line).setAttribute("aria-hidden","true");node("span",{id:"state"},line);
  const row=node("div",{className:"row"},card), secondary=node("div",{className:"row secondary"},card);
  for(const [id,parent] of [["mic",row],["audio",row],["focus",secondary],["pin",secondary]])
    node("button",{id,type:"button",disabled:true},parent);
  node("p",{id:"feedback",className:"feedback",hidden:true},card).setAttribute("aria-live","polite");
  const $ = (id) => document.getElementById(id);
  const language = $("language");
  const controls = Object.fromEntries(["mic","audio","focus","pin"].map(k=>[k,$(k)]));
  const labels = {
    es: {
      language:"Idioma", mic:"Micrófono", audio:"Audio de la pestaña", focus:"Volver a la llamada", show:"Ir a la pestaña",
      pin:"Fijar audio", unpin:"Soltar audio", micOn:"Activar micrófono", micOff:"Silenciar micrófono",
      audioOn:"Activar audio de pestaña", audioOff:"Silenciar audio de pestaña", externalAudio:"Silenciado en Brave",
      connected:"Llamada activa", muted:"Llamada activa · Micrófono silenciado", checking:"Comprobando micrófono…",
      starting:"Conectando con Brave…", away:"Fuera de la vista de llamada", audioOnly:"Solo audio de la pestaña",
      external:"El audio está silenciado fuera de Dat", invalid:"Abre Dat desde una pestaña de ChatGPT", free:"Audio de la pestaña sin fijar",
      ambiguous:"Más de una llamada detectada", none:"No se detecta una llamada", disconnected:"No se pudo conectar con Brave",
      rebind:"Vuelve a pulsar el icono de Dat en una pestaña de ChatGPT.",
      pending:"Comprobando el cambio…", failed:"Brave no confirmó el cambio. Vuelve a intentarlo.", unknown:"Estado no disponible",
    },
    en: {
      language:"Language", mic:"Microphone", audio:"Tab audio", focus:"Return to call", show:"Go to tab",
      pin:"Pin audio", unpin:"Unpin audio", micOn:"Unmute mic", micOff:"Mute mic",
      audioOn:"Unmute tab audio", audioOff:"Mute tab audio", externalAudio:"Muted in Brave",
      connected:"Call active", muted:"Call active · Microphone muted", checking:"Checking microphone…",
      starting:"Connecting to Brave…", away:"Outside call view", audioOnly:"Tab audio only",
      external:"Audio muted outside Dat", invalid:"Open Dat from a ChatGPT tab", free:"Tab audio not pinned",
      ambiguous:"More than one call detected", none:"No call detected", disconnected:"Could not connect to Brave",
      rebind:"Click the Dat icon again from a ChatGPT tab.",
      pending:"Checking the change…", failed:"Brave did not confirm the change. Try again.", unknown:"Status unavailable",
    },
  };
  let lang = "es", port, view, pending, tick, feedback = "", disconnected = false;
  chrome.storage.local.get("datPanelLanguage").then(value=>{
    if(value.datPanelLanguage==="en" && !chosen){lang="en";language.value=lang;render();}
  }).catch(()=>{});
  let chosen=false;
  const tr = key => labels[lang][key] ?? labels.es[key] ?? labels[lang].unknown;
  language.value=lang;

  function render() {
    document.documentElement.lang=lang;
    $("language-label").textContent=tr("language");
    const state=view?.status;
    let code=state === "active" ? (view.micMuted ? "muted" : "connected") : state === "audio-only" ? "audioOnly" : state;
    if(!code) code=disconnected?"rebind":"starting";
    $("state").textContent=tr(code);
    $("dot").hidden=state!=="active";
    const available={mic:view?.canMic,audio:view?.canAudio,focus:view?.canFocus,pin:view?.canPin};
    const pinned=typeof view?.pinned==="boolean" ? view.pinned : typeof view?.bound==="boolean" ? view.bound :
      /soltar|unpin/i.test(view?.pinLabel || "");
    const texts={
      mic:view?.canMic ? (view.micMuted?"micOn":"micOff") : "mic",
      audio:state==="external" ? "externalAudio" : view?.canAudio ? (view.audioMuted?"audioOn":"audioOff") : "audio",
      focus:state==="away"||view?.away?"show":"focus", pin:pinned?"unpin":"pin",
    };
    for(const [key,b] of Object.entries(controls)){
      b.textContent=tr(texts[key]);
      b.setAttribute("aria-label",tr(texts[key]));
      b.disabled=state==="rebind" || !available[key] || !port;
      if(pending&&!b.disabled)b.setAttribute("aria-disabled","true");
      else b.removeAttribute("aria-disabled");
      if(key==="mic"||key==="audio"||key==="pin"){
        b.dataset.pressed=String(key==="pin"?pinned:key==="mic"?!!view?.micMuted:!!view?.audioMuted);
      }
    }
    const label=$("feedback");
    label.textContent=feedback?tr(feedback):"";
    label.hidden=!feedback;
  }
  function submit(action,viewId){
    if(!port) return;
    try { port.postMessage({kind:"request",action,...(viewId ? {viewId}: {})}); }
    catch { disconnect(); }
  }
  function disconnect(){
    port=null;view=null;disconnected=true;
    if(pending) clearTimeout(pending.timer);
    pending=null;feedback="";
    clearInterval(tick);
    render();
  }
  function snapshot(m){
    if(m?.kind!=="state" || typeof m.viewId!=="string" || typeof m.status!=="string") return;
    const before=pending;
    view=m;
    if(before){
      const changed=before.key==="mic"?m.canMic&&m.micMuted!==before.value:
        before.key==="audio"?m.canAudio&&m.audioMuted!==before.value:
        before.key==="pin"?(m.pinLabel??m.pinned??m.bound)!==before.value:m.viewId!==before.id;
      if(changed){
        clearTimeout(before.timer); pending=null; feedback="";
      }
    }
    render();
  }
  language.addEventListener("change",()=>{
    lang=language.value==="en"?"en":"es";
    chosen=true;
    chrome.storage.local.set({datPanelLanguage:lang}).catch(()=>{});
    render();
  });
  for(const [key,b] of Object.entries(controls)){
    b.addEventListener("click",()=>{
      if(!view||!port||pending||b.disabled) return;
      const value=key==="mic"?view.micMuted:key==="audio"?view.audioMuted:view.pinLabel??view.pinned??view.bound;
      const id=view.viewId;
      pending={key,value,id,timer:setTimeout(()=>{
        pending=null;feedback="failed";render();
      },2200)};
      feedback="pending";
      render();
      submit(key,id);
    });
  }
  try{
    port=chrome.runtime.connect({name:"dat-panel"});
    port.onMessage.addListener(snapshot);
    port.onDisconnect.addListener(()=>{void chrome.runtime.lastError;disconnect();});
    port.postMessage({kind:"pip-session",token:sessionToken});
    submit("read");
    if(port) tick=setInterval(()=>{if(!pending)submit("read");},1150);
  }catch{disconnect();}
  window.addEventListener("pagehide",()=>{clearInterval(tick);try{port?.disconnect();}catch{}},{once:true});
  render();
};
