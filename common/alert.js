/* 부모 알림: 아침·저녁 할 일을 다 하면 부모에게 메일
   메일은 부모의 구글 계정에서 돌아가는 Apps Script 웹 앱이 보냅니다.
   웹 앱 주소는 코드에 넣지 않고, 이 태블릿 브라우저에만 저장합니다. */
(function () {
  'use strict';

  const KEY = 'parent-alert-url';
  const QUEUE = 'parent-alert-queue';   // 인터넷이 끊겼을 때 나중에 다시 보낼 알림

  function url() { return localStorage.getItem(KEY) || ''; }
  function setUrl(v) { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); }
  function valid(v) { return /^https:\/\/script\.google(usercontent)?\.com\//.test(v); }

  function queue() { try { return JSON.parse(localStorage.getItem(QUEUE) || '[]'); } catch (e) { return []; } }
  function saveQueue(q) { localStorage.setItem(QUEUE, JSON.stringify(q.slice(-20))); }

  async function send(msg) {
    const u = url();
    if (!u) throw new Error('no-url');
    const qs = Object.keys(msg).map(k => k + '=' + encodeURIComponent(msg[k])).join('&');
    const r = await fetch(u + (u.includes('?') ? '&' : '?') + 'action=alert&' + qs, { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'fail');
    return j;
  }

  async function flush() {
    if (!url()) return;
    let q = queue();
    for (const msg of q.slice()) {
      try {
        await send(msg);
        q = q.filter(x => x.id !== msg.id);
        saveQueue(q);
      } catch (e) { return; }   // 아직 안 되면 다음에 다시
    }
  }

  // who: '동생', kind: 'm' | 'e', day: '2026-12-05', lines: ['밥 먹기 오전 7:40', ...]
  function notify(who, kind, day, lines) {
    if (!url()) return;
    const msg = { id: who + '-' + day + '-' + kind, who: who, kind: kind, day: day, at: Date.now(), tasks: lines.join('\n') };
    const q = queue().filter(x => x.id !== msg.id);
    q.push(msg);
    saveQueue(q);
    flush();
  }

  function test(who) {
    return send({ id: 'test-' + Date.now(), who: who, kind: 'test', day: '', at: Date.now(), tasks: '' });
  }

  setInterval(flush, 5 * 60 * 1000);
  window.addEventListener('online', flush);
  if (document.readyState === 'complete') flush(); else window.addEventListener('load', flush);

  window.ParentAlert = { url, setUrl, valid, notify, test, flush };
})();
