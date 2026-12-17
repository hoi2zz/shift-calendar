/* Integration controller: game and calendar logic remain intact. */
(() => {
  'use strict';
  const launch = document.getElementById('gameTab');
  const overlay = document.getElementById('gameOverlay');
  const back = document.getElementById('returnToCalendar');
  const wrap = document.getElementById('gameFrameWrap');
  const qa = new URLSearchParams(location.search).get('integrationQA') === '1';
  let frame = null, marked = false, closing = false;
  function inGame() {
    try { const game = frame?.contentDocument?.getElementById('game'); return !!game && !game.hidden; } catch { return false; }
  }
  function openGame() {
    if (overlay.open || closing) return;
    if (!qa && !navigator.onLine) { alert('교대팡은 온라인 연결이 필요합니다. 인터넷 연결 후 다시 시도해 주세요.'); return; }
    // Lazy-load the frozen game; no changes are made to the current calendar view.
    const next = document.createElement('iframe');
    next.title = '교대팡 게임';
    next.setAttribute('allow', 'autoplay; fullscreen');
    next.src = './gyodaepang/index.html' + (qa ? '?qa=1' : '');
    frame = next;
    wrap.append(next);
    document.body.classList.add('game-open');
    overlay.showModal();
    marked = true;
    history.pushState({ ...(history.state || {}), gyodaepangIntegration: true }, '', location.href);
    back.focus();
  }
  function finishClose() {
    if (closing || !overlay.open) return;
    closing = true;
    // Removing the frame also stops any unfinished timer and game audio.
    frame?.remove(); frame = null;
    overlay.close();
    document.body.classList.remove('game-open');
    marked = false;
    closing = false;
    launch.focus({ preventScroll: true });
  }
  function requestClose() {
    if (!overlay.open || closing) return;
    if (inGame() && !confirm('진행 중인 게임을 종료하고 교대달력으로 돌아갈까요? 이번 게임 기록은 저장되지 않습니다.')) return;
    const shouldBack = marked && history.state?.gyodaepangIntegration === true;
    finishClose();
    if (shouldBack) history.back();
  }
  launch.addEventListener('click', openGame);
  back.addEventListener('click', requestClose);
  overlay.addEventListener('cancel', event => { event.preventDefault(); requestClose(); });
  window.addEventListener('popstate', () => { if (overlay.open) finishClose(); });
  // A reloaded document must not inherit a stale modal marker.
  if (history.state?.gyodaepangIntegration) {
    const clean = { ...history.state }; delete clean.gyodaepangIntegration;
    history.replaceState(clean, '', location.href);
  }
})();
