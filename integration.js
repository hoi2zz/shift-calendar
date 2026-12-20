/* Integration controller: game and calendar logic remain intact. */
(() => {
  'use strict';
  const launch = document.getElementById('gameTab');
  const overlay = document.getElementById('gameOverlay');
  const back = document.getElementById('returnToCalendar');
  const wrap = document.getElementById('gameFrameWrap');
  const qa = new URLSearchParams(location.search).get('integrationQA') === '1';
  const audioButton = document.getElementById('gameAudioToggle');
  let muted=false;try{muted=localStorage.getItem('gyodaepang-muted')==='1'}catch{}
  function paintAudio(v){muted=!!v;if(!audioButton)return;audioButton.textContent=muted?'🔇 소리 끔':'🔊 소리 켬';audioButton.setAttribute('aria-label',muted?'소리 끔':'소리 켬');audioButton.setAttribute('aria-pressed',String(muted))}
  let frame = null, marked = false, closing = false;
  // Discard only the legacy unfinished-run snapshots, never records or settings.
  function abandonCheckpoint(){try{localStorage.removeItem('gyodaepang-active-v72'+(qa?'-qa':''))}catch{}}
  paintAudio(muted);
  audioButton?.addEventListener('click',()=>{
    const next=!muted;paintAudio(next);try{localStorage.setItem('gyodaepang-muted',next?'1':'0')}catch{}
    // Same-origin synchronous call retains the original tap activation.
    try{frame?.contentWindow?.gpAudio?.setMuted(next)}catch{}
  });
  let loading = null;
  function revealGame(next) {
    if (frame !== next || !overlay.open) return;
    // In browsers that lay out a dialog across two paint cycles, retain the
    // full-sized loading surface until the frame has its final viewport.
    const later = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : f => f();
    later(() => later(() => {
      if (frame !== next || !overlay.open) return;
      next.removeAttribute('data-loading');
      if (loading) { loading.remove(); loading = null; }
    }));
  }
  function mountFrame() {
    if(frame||!overlay.open||closing||document.hidden)return;
    const next = document.createElement('iframe');
    next.title = '교대팡 게임';
    next.setAttribute('allow', 'autoplay; fullscreen');
    next.setAttribute('data-loading','');
    next.setAttribute('width','100%');next.setAttribute('height','100%');
    next.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;border:0';
    // Test-only: constrain the iframe to an explicit phone-sized viewport.
    // Ordinary calendar launches always use the whole available frame.
    if(qa){
      const size=/^(\d{3,4})x(\d{3,4})$/.exec(new URLSearchParams(location.search).get('viewport')||'');
      if(size && +size[1]>=280 && +size[1]<=900 && +size[2]>=340 && +size[2]<=1000){
        next.style.width='min(100%, '+size[1]+'px)';
        next.style.height='min(100%, '+size[2]+'px)';
        next.style.left='50%';next.style.transform='translateX(-50%)';next.style.right='auto';next.style.bottom='auto';
      }
    }
    next.src = './gyodaepang/classic.html?v=classic9' + (qa ? '&qa=1' : '');
    frame = next;
    loading = document.createElement('div');
    loading.className = 'game-frame-loading';loading.setAttribute('role','status');loading.textContent = '교대팡 불러오는 중…';
    wrap.append(loading);
    next.addEventListener('load', () => revealGame(next), {once:true});
    wrap.append(next);
  }
  function discardFrame() {
    abandonCheckpoint();
    // Invalidate stale load/ready callbacks before detaching the browsing context.
    const old=frame;frame=null;
    old?.remove();
    loading?.remove();loading=null;
  }
  function openGame() {
    if (overlay.open || closing) return;
    if (!qa && !navigator.onLine) { alert('교대팡은 온라인 연결이 필요합니다. 인터넷 연결 후 다시 시도해 주세요.'); return; }
    abandonCheckpoint();
    document.body.classList.add('game-open');
    overlay.showModal();
    mountFrame();
    marked = true;
    if(!history.state?.gyodaepangIntegration)history.pushState({ ...(history.state || {}), gyodaepangIntegration: true }, '', location.href);
    back.focus();
  }
  window.addEventListener('message', event => {
    if(!frame||event.origin!==location.origin||event.source!==frame.contentWindow)return;
    if(event.data?.type==='gyodaepang:view-ready')revealGame(frame);
    if(event.data?.type==='gyodaepang:mute-state'&&typeof event.data.muted==='boolean')paintAudio(event.data.muted);
  });
  function finishClose() {
    if (closing || !overlay.open) return;
    closing = true;
    // Removing the frame also stops any unfinished timer and game audio.
    discardFrame();
    overlay.close();
    document.body.classList.remove('game-open');
    marked = false;
    closing = false;
    launch.focus({ preventScroll: true });
  }
  function requestClose() {
    if (!overlay.open || closing) return;
    const shouldBack = marked && history.state?.gyodaepangIntegration === true;
    finishClose();
    if (shouldBack) history.back();
  }
  launch.addEventListener('click', openGame);
  back.addEventListener('click', requestClose);
  overlay.addEventListener('cancel', event => { event.preventDefault(); requestClose(); });
  window.addEventListener('popstate', () => {
    if (!overlay.open || closing) return;
    // Safari edge-back may still start at the OS/browser level. Keep the
    // current iframe mounted and restore the game marker instead of closing.
    if (history.state?.gyodaepangIntegration !== true) {
      history.pushState({ ...(history.state || {}), gyodaepangIntegration: true }, '', location.href);
    }
    marked = true;
  });
  // Backgrounding or leaving destroys the run, including a manual pause.
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){discardFrame();}
    else if(overlay.open){mountFrame();}
  });
  window.addEventListener('pagehide',discardFrame);
  window.addEventListener('pageshow',()=>{if(overlay.open)mountFrame()});
  abandonCheckpoint();
  if (history.state?.gyodaepangIntegration) {
    const clean = { ...history.state }; delete clean.gyodaepangIntegration;
    history.replaceState(clean, '', location.href);
  }
})();
