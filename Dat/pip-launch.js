(() => {
  "use strict";
  if(window.top!==window || location.origin!=="https://chatgpt.com")return;

  let session = null;
  function closeWindow(win) {
    try { if(win && !win.closed) win.close(); } catch {}
  }
  function retire(current) {
    current.host?.remove();
    current.host=null;
    closeWindow(current.win);
    current.win=null;
  }
  function showGesture(current, unavailable=false) {
    if (session!==current) return;
    if (current.host?.isConnected) {
      current.status.textContent=unavailable?"Imagen en imagen no está disponible en esta página.":"Pulsa el botón para abrir Dat.";
      return;
    }
    const host=document.createElement("div");
    host.id="dat-pip-gesture";
    for(const [key,value] of Object.entries({
      position:"fixed",right:"max(14px, env(safe-area-inset-right))",
      top:"max(88px, env(safe-area-inset-top))","z-index":"2147483646",
      "max-width":"min(280px, calc(100vw - 24px))",
    }))host.style.setProperty(key,value,"important");
    const shadow=host.attachShadow({mode:"closed"});
    const s=new CSSStyleSheet();
    s.replaceSync(`
      .launch{font:13px/1.35 system-ui,sans-serif;background:#181f2c;color:#eaf0fa;border:1px solid #40506b;border-radius:10px;padding:8px;box-shadow:0 8px 22px #0005}
      button{font:inherit;min-height:30px;color:#eaf0fa;background:#273449;border:1px solid #526787;border-radius:7px;cursor:pointer;padding:4px 8px}
      button:focus-visible{outline:2px solid #9cbcfc;outline-offset:2px}
      button:disabled{opacity:.7;cursor:default}
      .row{display:flex;gap:5px}
      p{margin:5px 0 0;color:#ccd6e6;font-size:11px}
    `);
    shadow.adoptedStyleSheets=[s];
    const card=document.createElement("div");
    card.className="launch";
    const row=document.createElement("div");
    row.className="row";
    const open=document.createElement("button");
    open.type="button";
    open.id="dat-pip-gesture-open";
    open.textContent="Abrir Dat encima";
    const x=document.createElement("button");
    x.type="button";
    x.id="dat-pip-gesture-close";
    x.textContent="×";
    x.setAttribute("aria-label","Cerrar aviso de Dat");
    const status=document.createElement("p");
    status.setAttribute("role","status");
    status.textContent=unavailable?"Imagen en imagen no está disponible en esta página.":"Pulsa el botón para abrir Dat.";
    x.addEventListener("click",e=>{
      if(!e.isTrusted||session!==current)return;
      current.host?.remove();
      current.host=null;
      session=null;
    });
    open.addEventListener("click",e=>{
      if(!e.isTrusted||session!==current||current.pending)return;
      if(!request(current)) showGesture(current,true);
    });
    row.append(open,x);
    card.append(row,status);
    shadow.append(card);
    document.documentElement.append(host);
    current.host=host;
    current.status=status;
  }
  function request(current){
    if (session!==current || typeof globalThis.DatStartPip!=="function")return false;
    const pip=window.documentPictureInPicture;
    if (typeof pip?.requestWindow!=="function")return false;
    let opening;
    try {
      // Invoke synchronously on the toolbar message (or the real page click)
      // so any browser-granted transient user activation is still present.
      opening=pip.requestWindow({width:320,height:245,disallowReturnToOpener:true});
      current.pending=true;
    } catch { return false; }
    Promise.resolve(opening).then(async win=>{
      if(session!==current){closeWindow(win);return;}
      current.win=win;
      win.addEventListener("pagehide",()=>{
        if(session!==current || current.win!==win)return;
        current.win=null;
        if(!current.pending) session=null;
      },{once:true});
      await globalThis.DatStartPip(win,current.token);
      if (session!==current || win.closed) {if(current.win===win) current.win=null;closeWindow(win);return;}
      current.host?.remove();
      current.host=null;
    }).catch(()=>{
      if(session!==current)return;
      const win=current.win;
      current.win=null;
      closeWindow(win);
      showGesture(current,false);
    }).finally(()=>{
      current.pending=false;
      if (session===current && !current.win && !current.host) session=null;
    });
    return true;
  }

  chrome.runtime.onMessage.addListener((m,sender,reply)=>{
    if(m?.type!=="dat-pip-direct" || sender.id!==chrome.runtime.id || sender.tab ||
      typeof m.token!=="string" || !/^[A-Za-z0-9_-]{16,128}$/.test(m.token))return;
    try{
      if(session?.token===m.token && (session.pending || session.win || session.host?.isConnected)) {
        reply({ok:true,mode:session.host?"gesture":"direct"});
        return;
      }
      if(session)retire(session);
      const next=session={token:m.token,host:null,win:null,pending:false};
      if(request(next))reply({ok:true,mode:"direct"});
      else {
        const available=typeof window.documentPictureInPicture?.requestWindow==="function";
        showGesture(next,!available);
        reply({ok:true,mode:"gesture"});
      }
    }catch{reply({ok:false});}
  });
})();
