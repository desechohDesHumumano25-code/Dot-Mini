"use strict";
const tabs = chrome.tabs;
const english = /^en(?:-|$)/i.test(chrome.i18n?.getUILanguage?.() || '');
const t = (es, en) => english ? en : es;
const toolbarTitle = () => t("Vincular esta pestaña de ChatGPT a Dat", "Link this ChatGPT tab to Dat");
const ours = info => info?.muted && info.reason==="extension" && info.extensionId===chrome.runtime.id;
function chat(url) {
  try { const u=new URL(url); return u.protocol==="https:" && u.origin==="https://chatgpt.com"; }
  catch { return false; }
}
const usable = t => t && !t.incognito && !t.discarded && chat(t.url);
const ready = t => usable(t) && t.status==="complete" && !t.pendingUrl;
let current, pending=Promise.resolve();
function queue(task) {
  pending=pending.then(task).catch(()=>badge(t("Error local. Revisá la conexión o la pestaña.", "Local error. Check the connection or tab.")));
}
function badge(error) {
  chrome.action.setBadgeText({text:error?"!":""}).catch(()=>{});
  chrome.action.setTitle({title:error||toolbarTitle()}).catch(()=>{});
}
const leaseKey="dat-owned-mute";
async function lease(){return (await chrome.storage.session.get(leaseKey))[leaseKey];}
async function releaseLease(id, token) {
  const currentLease=await lease();
  if(!currentLease || currentLease.id!==id || currentLease.token!==token) return;
  const tab=await tabs.get(id).catch(()=>null);
  if(tab && !tab.incognito && ours(tab.mutedInfo)) await tabs.update(id,{muted:false});
  await chrome.storage.session.remove(leaseKey);
}
async function setMute(s,tab,muted) {
  if(!muted) return releaseLease(tab.id,s.token);
  await chrome.storage.session.set({[leaseKey]:{id:tab.id,token:s.token}});
  const fresh=await live(s);
  if(!fresh || fresh.id!==tab.id || fresh.mutedInfo?.muted!==false) {
    await chrome.storage.session.remove(leaseKey);
    return;
  }
  await tabs.update(tab.id,{muted:true});
}
// Do not restore a previous control target after worker suspension.
queue(async()=>{
  const orphan=await lease();
  if(orphan && Number.isInteger(orphan.id) && typeof orphan.token==="string")
    await releaseLease(orphan.id,orphan.token);
});
function invalidate(id) {
  if(current?.id!==id) return;
  const s=current;
  s.id=null;
  s.bound=false;
  queue(()=>releaseLease(id,s.token));
  refresh(s);
}
tabs.onRemoved.addListener(invalidate);
tabs.onReplaced.addListener((added,removed)=>invalidate(removed));
tabs.onUpdated.addListener((id,change,tab)=>{
  if(current?.id!==id) return;
  if(change.discarded || (change.url!==undefined && !chat(change.url)) ||
     (change.status==="complete" && !usable(tab))) return invalidate(id);
  if(change.status || change.url || change.mutedInfo) refresh(current);
});
tabs.onActivated.addListener(()=>{ if(current) refresh(current); });

async function live(s) {
  const id=s.id;
  if(current!==s || id===null) return;
  const tab=await tabs.get(id).catch(()=>null);
  if(current!==s || s.id!==id) return;
  if(!usable(tab)) { invalidate(id); return; }
  if(ready(tab)) return tab;
}
async function micState(id) {
  // A sleeping page cannot hold up the tab audio controls.
  let timer;
  try {
    return await Promise.race([
      tabs.sendMessage(id,{type:"probe"},{frameId:0}).catch(()=>null),
      new Promise(resolve=>{timer=setTimeout(()=>resolve(null),250);})
    ]);
  } finally { clearTimeout(timer); }
}
async function inspect(s) {
  const tab=await live(s);
  if(!tab) return {status:s.id===null?"invalid":"starting"};
  let mic=await micState(tab.id);
  const fresh=await live(s);
  if(!fresh) return {status:"starting"};
  if(fresh.url!==tab.url) mic=null;
  const last=await chrome.windows.getLastFocused().catch(()=>null);
  const otherWindow=!!last && last.id!==fresh.windowId;
  const info=fresh.mutedInfo;
  const external=!!info?.muted && !ours(info);
  const canMic=!!mic?.token && typeof mic.muted==="boolean";
  const dot=/^\/dots(?:\/|$)/.test(new URL(fresh.url).pathname);
  const status=external?"external":!s.bound?"free":!dot?"away":canMic?"active":"audio-only";
  return {status, busy:mic?.busy===true, token:mic?.token, canMic, micMuted:mic?.muted===true,
    audioMuted:!!info?.muted,external, bound:s.bound, canPin:true,
    canAudio:s.bound && typeof info?.muted==="boolean" && !external,
    canFocus:dot || !fresh.active || otherWindow, away:!dot && (!fresh.active || otherWindow)};
}
function hostState(v,id) {
  return {kind:"state",viewId:String(id),status:v.status,
    micLabel:!v.canMic?"Sin control de mic.":v.micMuted?"Activar micrófono":"Silenciar micrófono",
    audioLabel:v.external?"Silencio externo":v.audioMuted?"Activar sonido":"Silenciar sonido",
    pinLabel:v.bound?"Soltar audio":"Fijar audio",
    canMic:v.canMic,canAudio:v.canAudio,canFocus:v.canFocus,canPin:v.canPin,
    away:v.away,micMuted:v.micMuted,audioMuted:v.audioMuted && !v.external};
}
async function paint(s) {
  const view=await inspect(s);
  if(current!==s) return;
  const next=JSON.stringify({...view,busy:undefined});
  if(s.signature!==next) {
    s.previous=s.view && {id:String(s.revision),canAudio:s.view.canAudio,audioMuted:s.view.audioMuted};
    s.signature=next; s.revision++;
  }
  s.view=view;
  s.port?.postMessage({...hostState(view,s.revision),busy:!!view.busy});
}
function refresh(s) { queue(()=>{if(current===s) return paint(s);}); }
async function perform(s,m) {
  if(current!==s || !s.view) return;
  if(m.viewId!==String(s.revision)){
    const old=s.previous;
    if(m.viewId!==old?.id || m.action!=="audio" || !old.canAudio || old.audioMuted!==s.view.audioMuted) return;
  }
  const v=s.view;
  s.previous=null;
  s.revision++;
  const tab=await live(s);
  if(!tab) return;
  const info=tab.mutedInfo;
  switch(m.action) {
    case "audio":
      if(v.canAudio && s.bound && info?.muted===v.audioMuted && (!info.muted || ours(info)))
        await setMute(s,tab,!info.muted);
      break;
    case "pin":
      if(!v.canPin) return;
      if(s.bound && ours(info)) await releaseLease(tab.id,s.token);
      if(s.id===tab.id) s.bound=!s.bound;
      break;
    case "focus":
      if(!v.canFocus) return;
      await tabs.update(tab.id,{active:true});
      const active=await live(s);
      if(active?.active) await chrome.windows.update(active.windowId,{focused:true});
      break;
    case "mic":
      if(v.canMic && Date.now()>=(s.micReady||0)) {
        s.micReady=Date.now()+650;
        const request=tabs.sendMessage(tab.id,{type:"mic",token:v.token,expected:v.micMuted},{frameId:0});
        await Promise.race([request,new Promise(resolve=>setTimeout(resolve,400))]);
      }
  }
}
const panelURL = () => chrome.runtime.getURL("panel.html");

function closeSession(s) {
  if(current!==s) return;
  current=undefined;
  clearTimeout(s.connectTimer);
  try { s.port?.disconnect(); } catch {}
  const sourceId=s.sourceId;
  s.id=null;
  queue(()=>releaseLease(sourceId,s.token));
}
function expirePending(s) {
  clearTimeout(s.connectTimer);
  s.connectTimer=setTimeout(()=>{
    if(current===s && !s.port) closeSession(s);
  },60000);
}
tabs.onRemoved.addListener(id=>{
  if(current?.sourceId===id) closeSession(current);
});
tabs.onReplaced.addListener((_added,removed)=>{
  if(current?.sourceId===removed) closeSession(current);
});
tabs.onUpdated.addListener((id,change,tab)=>{
  if(current?.sourceId===id &&
    (change.discarded || (typeof change.url==="string" && !chat(change.url)) ||
      (change.status==="complete" && !usable(tab)))) closeSession(current);
});

chrome.action.onClicked.addListener(tab=>{
  if(!Number.isInteger(tab.id) || !ready(tab)) return badge(t("Abre Dat desde ChatGPT.","Open Dat from ChatGPT."));
  if(current && current.sourceId!==tab.id)
    return badge(t("Cierra Dat antes de vincular otra pestaña.","Close Dat before linking another tab."));
  const s=current || (current={token:crypto.randomUUID(),id:tab.id,sourceId:tab.id,bound:true,revision:0,port:null});

  // Send directly inside the trusted click, before any promise, worker queue or timer.
  let attempt;
  try { attempt=tabs.sendMessage(tab.id,{type:"dat-pip-direct",token:s.token},{frameId:0}); }
  catch {
    if(!s.port) closeSession(s);
    return badge(t("No se pudo abrir Dat en esta pestaña.","Could not open Dat in this tab."));
  }
  if(!s.port) expirePending(s);
  badge();
  Promise.resolve(attempt).then(reply=>{
    if(current===s && reply?.ok!==true && !s.port)
      badge(t("Abre Dat desde el control en la página de ChatGPT.","Open Dat using its control on the ChatGPT page."));
  },()=>{
    if(current===s && !s.port)
      badge(t("Recarga ChatGPT cuando no haya una llamada y vuelve a intentar.","Reload ChatGPT when no call is active, then try again."));
  });
});

chrome.runtime.onConnect.addListener(port=>{
  const sender=port.sender;
  const id=sender?.tab?.id;
  if(port.name!=="dat-panel" || sender?.id!==chrome.runtime.id || sender.frameId!==0 ||
    !Number.isInteger(id) || sender.tab.incognito || !chat(sender.url) ||
    (typeof sender.tab.url==="string" && !chat(sender.tab.url)) ||
    (sender.documentLifecycle && sender.documentLifecycle!=="active")) {port.disconnect();return;}
  let disconnected=false, authorised=false, authenticating=false;
  port.onDisconnect.addListener(()=>{
    disconnected=true;
    const s=current;
    if(s?.port===port) closeSession(s);
  });
  port.onMessage.addListener(m=>{
    if(disconnected) return;
    if(!authorised) {
      if(authenticating || m?.kind!=="pip-session") return;
      authenticating=true;
      queue(async()=>{
        const s=current;
        if(disconnected) return;
        if(!s || s.sourceId!==id || s.token!==m.token || s.port) {port.disconnect();return;}
        const tab=await tabs.get(id).catch(()=>null);
        if(disconnected || current!==s || !ready(tab)) {port.disconnect();return;}
        clearTimeout(s.connectTimer);
        s.port=port;
        authorised=true;
        await paint(s);
      });
      return;
    }
    if(m?.kind!=="request" || !["read","audio","mic","pin","focus"].includes(m.action)) return;
    queue(async()=>{
      const s=current;
      if(disconnected || !s || s.port!==port || s.sourceId!==id) return;
      if(m.action==="read") return paint(s);
      try {await perform(s,m);}
      finally {if(current===s) await paint(s);}
    });
  });
});

chrome.runtime.onInstalled?.addListener(()=>badge());
chrome.runtime.onStartup?.addListener(()=>badge());
