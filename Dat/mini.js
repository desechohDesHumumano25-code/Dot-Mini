(()=>{
"use strict";
const dotRoute=()=>location.pathname==="/dots"||location.pathname.startsWith("/dots/");
const excluded='article,[data-message-author-role],[data-testid^="conversation-turn"],#dot-mini-dock';
  const enabled = el => !el.disabled && el.getAttribute("aria-disabled") !== "true";
  const shown = el => el.isConnected && !el.closest("[inert], [hidden], [aria-hidden='true']") &&
    el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible" &&
    (!el.checkVisibility || el.checkVisibility({opacityProperty:true,visibilityProperty:true}));
  const label = el => [el.getAttribute("aria-label"),el.getAttribute("title"),
    ...((el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean)
      .map(id => document.getElementById(id)?.textContent)),
    el.childElementCount <= 2 && el.textContent.length < 90 ? el.textContent : ""].filter(Boolean);
  const buttons = root => [...root.querySelectorAll("button, [role='button']")]
    .filter(el => !el.closest(excluded) && shown(el));

  function group(a,b) {
    let parent = a.parentElement;
    for (let i=0; i<5 && parent && parent!==document.body && parent!==document.documentElement; i++,parent=parent.parentElement) {
      if (parent.contains(b) && parent.querySelectorAll("button, [role='button']").length <= 8) return parent;
    }
    return null;
  }
  function readNative() {
    const regions = [...document.querySelectorAll('[data-pip-obstacle="orbit-call"] [role="region"]')]
      .filter(el => !el.closest(excluded) && shown(el) &&
        DotMiniState.matches([el.getAttribute("aria-label")],["controles de llamada","call controls"]));
    const onDot = dotRoute();
    if (regions.length > 1)
      return null;
    const orbit=[...document.querySelectorAll('[data-pip-obstacle="orbit-call"]')].filter(el=>shown(el)&&!el.closest(excluded));
    if(orbit.length>1) return null;
    const root=regions[0] || orbit[0] || document;
    const entries = buttons(root).map(node => ({
      node, visible:true, disabled:!enabled(node), labels:label(node), group:true
    }));
    const found = DotMiniState.read(entries);
    const state = found && group(found.mic,found.end) ? found : null;
    if(!onDot && root===document && state){
      // Outside Dot, accept only the exact same native pair surviving SPA navigation.
      if(state.mic!==trustedMic || state.end!==trustedEnd) return null;
    }
    if(state && (onDot || root!==document)){trustedMic=state.mic;trustedEnd=state.end}
    return state;
  }
  let documentToken, lastMic, lastEnd, trustedMic, trustedEnd;
  function working(){
    if(!dotRoute()) return false;
    const controls=document.querySelectorAll('main button[data-testid="stop-button"], [data-pip-obstacle="orbit-call"] [role="status"]');
    return [...controls].some(el=>shown(el)&&!el.closest(excluded)&&enabled(el)&&
      DotMiniState.matches(label(el),["stop generating","stop streaming","detener generacion","detener la generacion","dot is working","dot esta trabajando","dot is thinking","dot esta pensando"]));
  }
  chrome.runtime.onMessage.addListener((m,s,reply)=>{
    if(s.id!==chrome.runtime.id || window!==top || !["probe","mic"].includes(m?.type)) return;
    const state=readNative();
    if(lastMic!==state?.mic || lastEnd!==state?.end){
      lastMic=state?.mic;
      lastEnd=state?.end;
      documentToken=crypto.randomUUID();
    }
    if(m.type==="mic"){
      if(!state || m.token!==documentToken || m.expected!==state.muted) return reply(false);
      state.mic.click();
      return reply(true);
    }
    reply({busy:working(),token:documentToken,muted:state?.muted,dot:dotRoute()});
  });
})();


