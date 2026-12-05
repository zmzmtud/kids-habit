/* 부모 휴대폰 알림 (ntfy): 누나가 아침·저녁 생활습관을 다 하면 부모 휴대폰에 푸시 알림
   설정 창: 시계 카드를 3초 동안 길게 누르면 열림
   채널(토픽) 이름은 코드에 넣지 않고, 이 태블릿 브라우저에만 저장합니다.
   ntfy.sh 채널은 이름을 아는 사람 누구나 볼 수 있으니, 짐작하기 어려운 이름을 씁니다. */
(function () {
  'use strict';

  const SERVER = 'https://ntfy.sh';
  const KEY = 'ntfy-topic';
  const QUEUE = 'ntfy-queue';   // 인터넷이 끊겼을 때 나중에 다시 보낼 알림
  const SENT = 'ntfy-sent';     // 이미 보낸 알림 (하루 한 번)

  function topic() { return localStorage.getItem(KEY) || ''; }
  function setTopic(v) { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); }
  function valid(v) { return /^[A-Za-z0-9_-]{12,64}$/.test(v); }
  function suggest() {
    const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
    const r = new Uint32Array(10);
    crypto.getRandomValues(r);
    return 'nuna-habit-' + Array.from(r, x => abc[x % abc.length]).join('');
  }

  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }

  // 본문을 JSON 글자로 보내면 ntfy가 알아서 읽음 (브라우저 사전 확인 요청 없이 보낼 수 있음)
  async function send(msg) {
    const t = topic();
    if (!t) throw new Error('no-topic');
    const r = await fetch(SERVER + '/', {
      method: 'POST',
      body: JSON.stringify({ topic: t, title: msg.title, message: msg.message, tags: msg.tags || [], priority: 4 })
    });
    if (!r.ok) throw new Error(r.status);
  }

  async function flush() {
    if (!topic()) return;
    let q = read(QUEUE, []);
    for (const m of q.slice()) {
      try { await send(m); q = q.filter(x => x.id !== m.id); localStorage.setItem(QUEUE, JSON.stringify(q)); }
      catch (e) { return; }
    }
  }

  // id 하나당 한 번만 보냄 (예: '누나-2026-12-05-h')
  function notify(id, title, message, tags) {
    if (!topic()) return;
    const sent = read(SENT, []);
    if (sent.includes(id)) return;
    sent.push(id);
    localStorage.setItem(SENT, JSON.stringify(sent.slice(-30)));
    const q = read(QUEUE, []).filter(x => x.id !== id);
    q.push({ id, title, message, tags });
    localStorage.setItem(QUEUE, JSON.stringify(q.slice(-10)));
    flush();
  }

  function test() { return send({ title: '대시보드 알림 연결 확인', message: '부모 휴대폰 알림이 잘 연결됐어요 👍', tags: ['white_check_mark'] }); }

  /* ---------- 설정 창 ---------- */
  function esc(v) { return String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  let resetFn = null;   // 대시보드가 넘겨 주는 '오늘 기록 초기화' 함수

  function settings() {
    const old = document.querySelector('.pm-overlay'); if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'pm-overlay';
    el.addEventListener('click', e => { if (e.target === el) el.remove(); });
    document.body.appendChild(el);
    const t = topic();
    el.innerHTML = '<div class="pm-box"><h3 class="pm-title">📱 부모님 휴대폰 알림 (ntfy)</h3>'
      + '<p class="pm-help">아침·저녁 생활습관을 다 하면 부모님 휴대폰 ntfy 앱으로 알려 드려요 (아침·저녁 각각 하루 한 번). '
      + '휴대폰 ntfy 앱에서 구독한 채널 이름과 똑같이 넣어 주세요. 이름은 이 태블릿에만 저장돼요.</p>'
      + '<div class="pm-status">' + (t ? '✅ 연결됨: ' + esc(t) : '⚪ 아직 연결 안 됨') + '</div>'
      + '<form class="pm-form"><input type="text" autocapitalize="off" autocomplete="off" spellcheck="false" '
      + 'placeholder="예: nuna-habit-…" value="' + esc(t) + '"><button type="submit">저장</button></form>'
      + '<div class="pm-row"><button type="button" class="pm-new">추천 이름 만들기</button>'
      + '<button type="button" class="pm-test"' + (t ? '' : ' disabled') + '>테스트 알림 보내기</button>'
      + (t ? '<button type="button" class="pm-off">연결 끊기</button>' : '') + '</div>'
      + (resetFn ? '<div class="pm-row"><button type="button" class="pm-off pm-reset">🔄 오늘 기록 초기화</button></div>' : '')
      + '<p class="pm-msg"></p><button class="pm-x" type="button">닫기</button></div>';
    const input = el.querySelector('input');
    const msg = el.querySelector('.pm-msg');
    el.querySelector('.pm-x').onclick = () => el.remove();
    el.querySelector('.pm-new').onclick = () => {
      input.value = suggest();
      msg.textContent = '이 이름을 휴대폰 ntfy 앱에서 구독한 뒤 저장을 눌러요.';
    };
    el.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const v = input.value.trim();
      if (!valid(v)) { msg.textContent = '영문·숫자·-·_ 로 12글자 이상 적어 주세요 (남이 짐작하기 어렵게)'; return; }
      setTopic(v);
      settings();
      document.querySelector('.pm-msg').textContent = '저장했어요. 테스트 알림을 보내 확인해 보세요.';
    };
    const tb = el.querySelector('.pm-test');
    tb.onclick = async () => {
      tb.disabled = true; msg.textContent = '보내는 중…';
      try { await test(); msg.textContent = '📱 보냈어요! 휴대폰을 확인해 보세요.'; }
      catch (e) { msg.textContent = '보내지 못했어요. 인터넷 연결을 확인해 주세요.'; }
      tb.disabled = false;
    };
    const rs = el.querySelector('.pm-reset');
    if (rs) rs.onclick = () => {
      if (!rs.classList.contains('sure')) {   // 실수 방지: 한 번 더 눌러야 지움
        rs.classList.add('sure');
        rs.textContent = '정말 지울까요? 한 번 더 누르세요';
        msg.textContent = '오늘 체크, 샤워 타이머, 오늘 보낸 알림 기록이 지워져요.';
        return;
      }
      resetFn();
    };
    const off = el.querySelector('.pm-off:not(.pm-reset)');
    if (off) off.onclick = () => { setTopic(''); settings(); };
  }

  // 어떤 요소를 3초 길게 누르면 설정 창 열기
  function bindLongPress(target, opts) {
    if (!target) return;
    if (opts && opts.onReset) resetFn = opts.onReset;
    let timer;
    target.addEventListener('pointerdown', () => { timer = setTimeout(settings, 3000); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => target.addEventListener(ev, () => clearTimeout(timer)));
  }

  setInterval(flush, 5 * 60 * 1000);
  window.addEventListener('online', flush);
  if (document.readyState === 'complete') flush(); else window.addEventListener('load', flush);

  // 오늘 보낸 알림 기록 지우기 (다시 다 하면 또 알림이 가도록)
  function forget(prefix) {
    localStorage.setItem(SENT, JSON.stringify(read(SENT, []).filter(x => x.indexOf(prefix) !== 0)));
    localStorage.setItem(QUEUE, JSON.stringify(read(QUEUE, []).filter(x => x.id.indexOf(prefix) !== 0)));
  }

  window.PhoneAlert = { topic, setTopic, notify, test, flush, settings, bindLongPress, forget };
})();
