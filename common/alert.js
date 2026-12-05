/* 부모 알림 (누나 대시보드): 아침·저녁 할 일을 다 하면 부모에게 메일
   설정 창: 시계 카드를 3초 동안 길게 누르면 열림
   메일은 부모의 구글 계정에서 돌아가는 Apps Script 웹 앱이 보냅니다.
   웹 앱 주소는 코드에 넣지 않고, 이 태블릿 브라우저에만 저장합니다. */
(function () {
  'use strict';

  const KEY = 'parent-alert-url';
  const QUEUE = 'parent-alert-queue';   // 인터넷이 끊겼을 때 나중에 다시 보낼 알림
  const SENT = 'parent-alert-sent';     // 이미 보낸 알림 (같은 날 다시 체크해도 한 번만)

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
  function sentList() { try { return JSON.parse(localStorage.getItem(SENT) || '[]'); } catch (e) { return []; } }
  function notify(who, kind, day, lines) {
    if (!url()) return;
    const id = who + '-' + day + '-' + kind;
    const sent = sentList();
    if (sent.includes(id)) return;
    sent.push(id);
    localStorage.setItem(SENT, JSON.stringify(sent.slice(-30)));
    const msg = { id: id, who: who, kind: kind, day: day, at: Date.now(), tasks: lines.join('\n') };
    const q = queue().filter(x => x.id !== msg.id);
    q.push(msg);
    saveQueue(q);
    flush();
  }

  function test(who) {
    return send({ id: 'test-' + Date.now(), who: who, kind: 'test', day: '', at: Date.now(), tasks: '' });
  }

  /* ---------- 설정 창 ---------- */
  function esc(v) { return String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function settings(who) {
    const old = document.querySelector('.pm-overlay'); if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'pm-overlay';
    el.addEventListener('click', e => { if (e.target === el) el.remove(); });
    document.body.appendChild(el);
    const u = url();
    el.innerHTML = '<div class="pm-box"><h3 class="pm-title">📧 부모님 메일 알림</h3>'
      + '<p class="pm-help">아침·저녁 할 일을 다 하면 부모님 메일로 알려 드려요. '
      + '구글 Apps Script 웹 앱 주소를 넣어 주세요. 주소는 이 태블릿에만 저장돼요.</p>'
      + '<div class="pm-status">' + (u ? '✅ 연결됨' : '⚪ 아직 연결 안 됨') + '</div>'
      + '<form class="pm-form"><input type="url" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(u) + '">'
      + '<button type="submit">저장</button></form>'
      + '<div class="pm-row"><button type="button" class="pm-test"' + (u ? '' : ' disabled') + '>테스트 메일 보내기</button>'
      + (u ? '<button type="button" class="pm-off">연결 끊기</button>' : '') + '</div>'
      + '<p class="pm-msg"></p><button class="pm-x" type="button">닫기</button></div>';
    const msg = el.querySelector('.pm-msg');
    el.querySelector('.pm-x').onclick = () => el.remove();
    el.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const v = el.querySelector('input').value.trim();
      if (!valid(v)) { msg.textContent = 'script.google.com 으로 시작하는 주소를 넣어 주세요'; return; }
      setUrl(v);
      settings(who);
      document.querySelector('.pm-msg').textContent = '저장했어요. 테스트 메일을 보내 확인해 보세요.';
    };
    const t = el.querySelector('.pm-test');
    t.onclick = async () => {
      t.disabled = true; msg.textContent = '보내는 중…';
      try { await test(who); msg.textContent = '📧 보냈어요! 메일함을 확인해 보세요.'; }
      catch (e) { msg.textContent = '보내지 못했어요. 주소와 배포 설정(액세스: 모든 사용자)을 확인해 주세요.'; }
      t.disabled = false;
    };
    const off = el.querySelector('.pm-off');
    if (off) off.onclick = () => { setUrl(''); settings(who); };
  }

  // 어떤 요소를 3초 길게 누르면 설정 창 열기
  function bindLongPress(target, who) {
    if (!target) return;
    let timer;
    const start = () => { timer = setTimeout(() => settings(who), 3000); };
    const stop = () => clearTimeout(timer);
    target.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => target.addEventListener(ev, stop));
  }

  setInterval(flush, 5 * 60 * 1000);
  window.addEventListener('online', flush);
  if (document.readyState === 'complete') flush(); else window.addEventListener('load', flush);

  window.ParentAlert = { url, setUrl, valid, notify, test, flush, settings, bindLongPress };
})();
