(() => {
  "use strict";
  let lang="es", custom=null;
  const phrase=(key)=>DotMiniLanguage.phrase(lang,key,custom);
  const remember=()=>chrome.storage.local.set({dotMiniLang:lang,dotMiniPack:custom}).catch(()=>{});
  const translateUI=()=>{
    launch.setAttribute("aria-label",phrase("open"));
    if(pane&&!pane.win.closed){
      pane.win.document.documentElement.lang=lang==="en"?"en":"es";
      pane.select.value=lang;
      pane.select.setAttribute("aria-label",phrase("language"));
      pane.upload.textContent=phrase("load");
      pane.end.textContent=phrase("hang");
      pane.result.textContent=pane.feedback?phrase(pane.feedback):"";
      check();
    }
  };
  const feedback=(key)=>{if(pane){pane.feedback=key;pane.result.textContent=key?phrase(key):"";}};
  const mine = "dot-mini-launcher-01";
  if (document.getElementById(mine)) return;
  const launch = document.createElement("button");
  launch.id=mine;
  launch.type="button";
  launch.textContent="Dot Mini";
  launch.setAttribute("aria-label",phrase("open"));
  launch.style.cssText="position:fixed;bottom:10px;left:10px;z-index:2147483646;padding:6px 10px;border:1px solid #777;border-radius:6px;background:#272b32;color:#fff;font:13px system-ui;cursor:pointer";
  document.body.append(launch);
  let pane, observer, queued=false, pending=null;
  let lampHits=0, lampSource=null, lastSample=0;
  let pixelsCanvas=null, pixelsContext=null;
  const isDot = () => location.hostname==="chatgpt.com" && location.pathname.startsWith("/dots/");
  function label(node) {
    return [node.getAttribute("aria-label"),node.getAttribute("title"),node.textContent?.trim(),
      ...((node.getAttribute("aria-labelledby")||"").split(/\s+/).filter(Boolean).map(id=>document.getElementById(id)?.textContent?.trim()))].filter(Boolean);
  }
  function visible(node) {
    return node.isConnected && !node.closest("[inert], [hidden], [aria-hidden='true']") &&
      node.getClientRects().length>0 && getComputedStyle(node).visibility==="visible";
  }
  function group(a,b) {
    let n=a.parentElement;
    for(let i=0;n && i<5;i++,n=n.parentElement) {
      if(n===document.body || n===document.documentElement) break;
      if(n.contains(b)&&n.querySelectorAll("button, [role='button']").length<=8) return n;
    }
    return null;
  }
  function lampInAvatar(native, state) {
    if(!native || !state){lampSource=null;lampHits=0;return false;}
    const slots=[...native.querySelectorAll(DotMiniState.slotSelector)];
    if(slots.length!==1){lampSource=null;lampHits=0;return false;}
    const frames=[...slots[0].querySelectorAll('iframe[title="Vista previa del personaje"], iframe[title="Character preview"]')].filter(visible);
    if(frames.length!==1){lampSource=null;lampHits=0;return false;}
    const frame=frames[0];
    if(lampSource!==frame){lampSource=frame;lampHits=0;lastSample=0;pixelsContext=null;}
    if(performance.now()-lastSample<425)return lampHits>=2;
    lastSample=performance.now();
    try{
      if (new URL(frame.getAttribute("src"),location.href).origin !== location.origin) {lampHits=0;return false;}
      const doc=frame.contentDocument;
      const canvases=doc?[...doc.querySelectorAll("canvas")].filter(c=>c.width>0&&c.height>0&&c.getClientRects().length):[];
      if(canvases.length!==1){lampHits=0;return false;}
      const target=canvases[0];
      if(!pixelsContext){
        pixelsCanvas=document.createElement("canvas");pixelsCanvas.width=pixelsCanvas.height=64;
        pixelsContext=pixelsCanvas.getContext("2d",{willReadFrequently:true});
      }
      pixelsContext.clearRect(0,0,64,64);
      pixelsContext.drawImage(target,0,0,64,64);
      const yes=DotMiniState.lampPixels(pixelsContext.getImageData(0,0,64,64).data);
      lampHits=yes?Math.min(2,lampHits+1):0;
      return lampHits>=2;
    }catch{
      lampHits=0;pixelsContext=null;
      return false;
    }
  }
  function read() {
    if(!isDot()) return {state:null,endVisible:false,startCount:0,endedExplicit:false,activity:"unknown"};
    const all=[...document.querySelectorAll("button, [role='button']")].filter(n=>n!==launch);
    const nativeRegions=[...document.querySelectorAll('[data-pip-obstacle="orbit-call"] [role="region"]')].filter(n=>visible(n)&&DotMiniState.matches([n.getAttribute("aria-label")],["controles de llamada","call controls"]));
    const native=nativeRegions.length===1 ? nativeRegions[0] : null;
    const entries=all.filter(n=>!native||native.contains(n)).map(node=>({
      node,visible:visible(node),disabled:node.disabled||node.getAttribute("aria-disabled")==="true",
      labels:label(node),group:true
    }));
    const candidate=DotMiniState.read(entries);
    const state=candidate && group(candidate.mic,candidate.end) ? candidate : null;
    const messages=[...document.querySelectorAll('[role="status"], [aria-live], [aria-label], [title]')].filter(node=>{
      if(node.closest('article, [data-message-author-role], [data-testid^="conversation-turn"]')) return false;
      return visible(node);
    }).flatMap(node=>{
      const own=[node.getAttribute("aria-label"),node.getAttribute("title")].filter(Boolean);
      if(node.matches('[role="status"], [aria-live]') && node.childElementCount<=2 && node.textContent.length<90) own.push(node.textContent);
      return own;
    });
    return {
      state,native,
      endVisible:entries.some(e=>e.visible && DotMiniState.isEnd(e.labels)),
      startCount:all.filter(n=>visible(n) && !n.disabled && n.getAttribute("aria-disabled")!=="true" && DotMiniState.matches(label(n),DotMiniState.starts)).length,
      endedExplicit:DotMiniState.matches(messages,DotMiniState.ended),
      activity:state ? DotMiniState.activity(messages) : "unknown",
      avatarSignal:!!state && DotMiniState.avatarSignal(native,n=>{
        if (!n.getClientRects().length || n.closest("[hidden]")) return false;
        const style=getComputedStyle(n);
        return style.visibility==="visible" && style.opacity!=="0" &&
          (!n.checkVisibility || n.checkVisibility({opacityProperty:true,visibilityProperty:true}));
      })
    };
  }
  function check() {
    if(!pane || pane.win.closed) return;
    const info=read(),state=info.state;
    if(state) pane.hadCall=true;
    const close=DotMiniState.canClose({...info,hadCall:pane.hadCall});
    if(close && !pane.closeTimer) {
      const target=pane;
      target.closeTimer=setTimeout(()=>{
        target.closeTimer=null;
        if(pane===target && DotMiniState.canClose({...read(),hadCall:target.hadCall})) target.win.close();
      },850);
    } else if(!close && pane.closeTimer) {
      clearTimeout(pane.closeTimer); pane.closeTimer=null;
    }
    const visual=lampInAvatar(info.native,state);
    const mark=info.activity==="busy"?phrase("busy"):info.activity==="idle"?phrase("idle"):(visual||info.avatarSignal)?phrase("signal"):"";
    if(pane.lamp.textContent!==mark) pane.lamp.textContent=mark;
    pane.lamp.hidden=!mark;
    pane.lamp.dataset.busy=String(info.activity==="busy" || visual || info.avatarSignal);
    if(pending && pending.kind==="mic" && state && state.muted!==pending.before) {
      clearTimeout(pending.timeout);
      pending=null;
      feedback(state ? "" : "ended");
    }
    pane.status.textContent=state ? (state.muted ? phrase("muted") : phrase("active")) : phrase("notDetected");
    pane.mic.textContent=state?.muted ? phrase("unmute") : phrase("mute");
    pane.mic.disabled=pane.end.disabled=!state||!!pending;
  }
  function activate(kind) {
    const {state}=read();
    if(!state || pending) {check(); return;}
    const node=kind==="end"?state.end:state.mic;
    feedback(kind==="end"?"ending":"checking");
    pending={kind,before:state.muted,timeout:setTimeout(()=>{
      pending=null; feedback("notConfirmed"); check();
    },3000)};
    node.click();
    check();
  }
  async function open() {
    if(!isDot()) return;
    if(pane && !pane.win.closed){pane.win.focus();return;}
    if(!window.documentPictureInPicture?.requestWindow){launch.textContent=phrase("unavailable");return;}
    let win;
    try { win=await window.documentPictureInPicture.requestWindow({width:252,height:154}); }
    catch {launch.textContent=phrase("openError");return;}
    const d=win.document;
    d.title="Dot Mini";
    const css=d.createElement("style");
    css.textContent=`:root{color-scheme:light dark}body{box-sizing:border-box;padding:5px;margin:0;font:13px system-ui}strong{font-size:14px}p{margin:2px 0}p:empty{display:none}button{min-height:30px;padding:3px 8px;margin-right:5px;font:inherit}#lamp{font-size:11px;margin-left:6px}#lamp:not([hidden])::before{content:"● ";color:#777}#lamp[data-busy=true]:not([hidden])::before{color:#e1a31f}button:focus-visible{outline:2px solid Highlight}#result{font-size:12px}`;
    d.head.append(css);
    const add=(tag,text,parent=d.body)=>{let n=d.createElement(tag);n.textContent=text;parent.append(n);return n;};
    add("strong","Dot Mini");
    const lamp=add("span","");lamp.id="lamp";lamp.hidden=true;lamp.setAttribute("role","status");
    const status=add("p",phrase("checkingCall")); status.setAttribute("role","status");
    const controls=add("div","");
    const mic=add("button",phrase("mute"),controls),end=add("button",phrase("hang"),controls);
    const result=add("p","");result.id="result";result.setAttribute("aria-live","polite");
    const select=add("select","",controls);
    for(const [id,title] of [["es","ES"],["en","EN"],["custom","JSON"]]){
      const option=add("option",title,select); option.value=id;
      if(id==="custom")option.hidden=!custom;
    }
    const input=add("input","");input.type="file";input.accept=".json,application/json";input.hidden=true;
    const upload=add("button",phrase("load"));
    upload.style.cssText="min-height:24px;padding:1px 5px;margin-top:3px;font-size:11px";
    const panel={win,status,mic,end,result,lamp,closeTimer:null,hadCall:false,select,upload,feedback:""};
    pane=panel;
    select.addEventListener("change",()=>{
      const pick=select.value;
      if(pick==="es"||pick==="en"||(pick==="custom"&&custom)){lang=pick;remember();translateUI();}
    });
    upload.addEventListener("click",()=>input.click());
    input.addEventListener("change",async()=>{
      const file=input.files?.[0];input.value="";
      if(!file)return;
      try{
        if(file.size>8192)throw Error("size");
        const pack=DotMiniLanguage.unpack(JSON.parse(await file.text()));
        if(pane!==panel)return;
        if(!pack)throw Error("format");
        custom=pack;lang="custom";select.options[2].hidden=false;
        feedback("loaded");remember();translateUI();
      }catch{if(pane===panel)feedback("invalid");}
    });
    translateUI();
    mic.addEventListener("click",()=>activate("mic"));
    end.addEventListener("click",()=>activate("end"));
    observer=new MutationObserver(()=>{
      if(queued)return;
      queued=true;
      queueMicrotask(()=>{queued=false;check();});
    });
    observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["aria-label","aria-labelledby","aria-disabled","aria-hidden","hidden","disabled","inert","title","aria-live","role","class","style"]});
    const monitor=setInterval(check,500);
    win.addEventListener("pagehide",()=>{
      clearInterval(monitor);
      lampSource=null;lampHits=0;pixelsContext=null;
      observer.disconnect();
      if(pending)clearTimeout(pending.timeout);
      if(pane?.closeTimer)clearTimeout(pane.closeTimer);
      pending=null;pane=null;
    },{once:true});
    check();
  }
  chrome.storage.local.get(["dotMiniLang","dotMiniPack"]).then(saved=>{
    custom=DotMiniLanguage.unpack(saved.dotMiniPack);
    if(saved.dotMiniLang==="en" || (saved.dotMiniLang==="custom"&&custom))lang=saved.dotMiniLang;
    if(pane) pane.select.options[2].hidden=!custom;
    translateUI();
  }).catch(()=>{});
  launch.addEventListener("click",open);
})();
