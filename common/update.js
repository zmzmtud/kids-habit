/* 새 버전 자동 반영
   iPad 홈 화면에 추가한 대시보드는 앱을 다시 열어도 예전 화면을 그대로 보여 줄 때가 있어요.
   서버의 페이지가 지금 보고 있는 페이지보다 새것이면 새 주소(?v=시각)로 다시 불러옵니다.
   (체크 기록·스티커는 이 기기에 저장돼 있어서 새로고침해도 그대로예요) */
(function () {
  'use strict';
  if (window.__updateCheck) return;   // 두 번 실행되지 않게
  window.__updateCheck = true;

  const LOADED = Date.parse(document.lastModified);   // 지금 화면의 페이지가 만들어진 시각 (서버 기준)
  const GUARD = 'update-reload-at';
  let etag = null;

  function busy() {
    // 아이가 스티커를 보거나 부모 메뉴를 쓰는 중이면 기다림
    return document.querySelector('.reveal, .pm-overlay') || document.visibilityState !== 'visible';
  }

  function reload() {
    const last = +sessionStorage.getItem(GUARD) || 0;
    if (Date.now() - last < 5 * 60 * 1000) return;   // 너무 자주 새로고침하지 않도록
    sessionStorage.setItem(GUARD, String(Date.now()));
    location.replace(location.pathname + '?v=' + Date.now() + location.hash);
  }

  async function check() {
    if (busy() || !navigator.onLine) return;
    try {
      const r = await fetch(location.pathname + '?check=' + Date.now(), { method: 'HEAD', cache: 'no-store' });
      if (!r.ok) return;
      const lm = Date.parse(r.headers.get('last-modified') || '');
      const et = r.headers.get('etag');
      // 1) 서버 페이지가 지금 화면보다 새것
      if (!isNaN(lm) && !isNaN(LOADED) && lm - LOADED > 2000) { reload(); return; }
      // 2) 화면을 켜 둔 사이에 새로 배포됨
      if (et) {
        if (etag && et !== etag) { reload(); return; }
        etag = et;
      }
    } catch (e) { /* 인터넷이 안 되면 다음에 */ }
  }

  setTimeout(check, 5000);
  setInterval(check, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(check, 1000); });
  window.addEventListener('pageshow', e => { if (e.persisted) setTimeout(check, 1000); });
  window.addEventListener('online', () => setTimeout(check, 1000));
})();
