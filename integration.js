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
  const checkpointKey='gyodaepang-active-v72'+(qa?'-qa':'');
  function hasCheckpoint(){try{const s=JSON.parse(localStorage.getItem(checkpointKey)||'null');return s?.version===72&&Date.now()-s.savedAt>=0&&Date.now()-s.savedAt<20*60*1000&&s.board?.tiles?.length===64;}catch{return false}}
  function abandonCheckpoint(){try{localStorage.removeItem(checkpointKey)}catch{}}
  paintAudio(muted);
  audioButton?.addEventListener('click',()=>{
    const next=!muted;paintAudio(next);try{localStorage.setItem('gyodaepang-muted',next?'1':'0')}catch{}
    // Same-origin synchronous call retains the original tap activation.
    try{frame?.contentWindow?.gpAudio?.setMuted(next)}catch{}
  });
  function inGame() {
    try { const game = frame?.contentDocument?.getElementById('game'); return !!game && !game.hidden; } catch { return false; }
  }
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
  function openGame() {
    if (overlay.open || closing) return;
    if (!qa && !navigator.onLine && !hasCheckpoint()) { alert('교대팡은 온라인 연결이 필요합니다. 인터넷 연결 후 다시 시도해 주세요.'); return; }
    document.body.classList.add('game-open');
    // Open the fully-sized container first, before attaching the iframe.
    overlay.showModal();
    const next = document.createElement('iframe');
    next.title = '교대팡 게임';
    next.setAttribute('allow', 'autoplay; fullscreen');
    next.setAttribute('data-loading','');
    next.setAttribute('width','100%');next.setAttribute('height','100%');
    next.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;border:0';
    next.src = './gyodaepang/index.html?v=77' + (qa ? '&qa=1' : '');
    frame = next;
    loading = document.createElement('div');
    loading.className = 'game-frame-loading';loading.setAttribute('role','status');loading.textContent = '교대팡 불러오는 중…';
    wrap.append(loading);
    next.addEventListener('load', () => revealGame(next), {once:true});
    wrap.append(next);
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
    frame?.remove(); frame = null;
    loading?.remove(); loading = null;
    overlay.close();
    document.body.classList.remove('game-open');
    marked = false;
    closing = false;
    launch.focus({ preventScroll: true });
  }
  function requestClose() {
    if (!overlay.open || closing) return;
    if ((inGame()||hasCheckpoint()) && !confirm('진행 중인 게임을 종료하고 교대달력으로 돌아갈까요? 이번 게임 기록은 저장되지 않습니다.')) return;
    const shouldBack = marked && history.state?.gyodaepangIntegration === true;
    abandonCheckpoint();finishClose();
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
  // Restore only a recent, legitimately active checkpoint after a process reload.
  if(hasCheckpoint()){openGame();}
  else if (history.state?.gyodaepangIntegration) {
    const clean = { ...history.state }; delete clean.gyodaepangIntegration;
    history.replaceState(clean, '', location.href);
  }
})();
