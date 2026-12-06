/* 3. 가족 일정: 구글 캘린더(Apps Script 웹 앱)에서 받아와 표시
   웹 앱 주소는 코드에 넣지 않고, 이 태블릿 브라우저에만 저장합니다. */
(function () {
  'use strict';

  const KEY = 'family-calendar-url';
  const TZ = 'Asia/Seoul';
  const WD = ['일', '월', '화', '수', '목', '금', '토'];

  function dayKey(d) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  }
  function timeText(d) {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).format(d).split(':');
    const h = +p[0] % 24, m = p[1];
    return (h < 12 ? '오전 ' : '오후 ') + (h % 12 === 0 ? 12 : h % 12) + (m === '00' ? '시' : ':' + m);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function body() { return document.querySelector('.cal .cal-body'); }

  const URL_RE = /^https:\/\/script\.google(usercontent)?\.com\//;

  // 붙여넣은 글 안에서 웹 앱 주소만 골라냄 (대시보드 연결 링크 #cal=... 를 붙여넣어도 됨)
  function pickUrl(text) {
    const m = String(text || '').match(/https:\/\/script\.google(?:usercontent)?\.com\/[^\s"'<>&#]+/);
    return m ? m[0] : '';
  }
  function save(v) {
    localStorage.setItem(KEY, v);
    localStorage.removeItem(KEY + '-cache');
    load();
  }

  function showSetup(msg) {
    body().innerHTML =
      '<div class="cal-empty">' + (msg || '가족 캘린더를 연결해 주세요') + '</div>'
      + '<div class="cal-setup"><button type="button" class="cal-paste">📋 복사한 주소 붙여넣어 연결</button></div>'
      + '<form class="cal-setup">'
      + '<input type="url" placeholder="또는 여기에 주소 붙여넣기" required>'
      + '<button type="submit">연결</button></form>';
    body().querySelector('.cal-paste').addEventListener('click', async () => {
      let t = '';
      try { t = await navigator.clipboard.readText(); } catch (e) { /* 허용 안 됨 */ }
      const v = pickUrl(t);
      if (v) save(v);
      else showSetup('복사한 주소가 없어요. 주소를 먼저 복사하거나, 아래 칸을 길게 눌러 붙여넣어 주세요');
    });
    body().querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const v = pickUrl(e.target.querySelector('input').value);
      if (!URL_RE.test(v)) {
        showSetup('script.google.com 으로 시작하는 주소를 넣어 주세요');
        return;
      }
      save(v);
    });
  }

  // 연결된 상태에서 제목을 2초 누르면: 주소 복사(홈 화면 앱에 옮길 때) / 새 주소 넣기
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length);
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove();
    return ok;
  }
  function showManage() {
    const url = localStorage.getItem(KEY);
    if (!url) { showSetup('새 주소를 넣어 주세요'); return; }
    body().innerHTML =
      '<div class="cal-empty">Safari와 홈 화면 앱은 연결을 따로 저장해요.<br>'
      + '<b>주소 복사</b> 후 다른 쪽에서 <b>📋 붙여넣어 연결</b>을 누르세요.</div>'
      + '<div class="cal-setup"><button type="button" class="cal-copy">📋 연결 주소 복사</button>'
      + '<button type="button" class="cal-new">새 주소 넣기</button>'
      + '<button type="button" class="cal-back">닫기</button></div>';
    body().querySelector('.cal-copy').addEventListener('click', async e => {
      e.target.textContent = (await copyText(url)) ? '✅ 복사했어요' : '복사가 안 됐어요';
    });
    body().querySelector('.cal-new').addEventListener('click', () => {
      localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-cache');
      showSetup('새 주소를 넣어 주세요');
    });
    body().querySelector('.cal-back').addEventListener('click', load);
  }

  function render(data) {
    const now = new Date();
    const today = dayKey(now);
    const tomorrow = dayKey(new Date(now.getTime() + 86400000));
    const evs = (data.events || [])
      .map(e => Object.assign({}, e, { s: new Date(e.start), e2: new Date(e.end) }))
      .filter(e => e.e2 > now)
      .sort((a, b) => a.s - b.s);

    if (!evs.length) {
      body().innerHTML = '<div class="cal-empty">앞으로 7일 동안 일정이 없어요 😊</div>';
      return;
    }
    let html = '<ul class="cal-list">';
    let last = '';
    evs.forEach(e => {
      const k = dayKey(e.s);
      if (k !== last) {
        const d = new Date(k + 'T12:00:00+09:00');
        const label = k === today ? '오늘' : k === tomorrow ? '내일' : (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + ' (' + WD[d.getUTCDay()] + ')';
        html += '<li class="cal-day' + (k === today ? ' is-today' : '') + '">' + label + '</li>';
        last = k;
      }
      html += '<li class="cal-ev' + (k === today ? ' is-today' : '') + '"><span class="cal-time">'
        + (e.allDay ? '하루 종일' : timeText(e.s)) + '</span><span class="cal-title">' + esc(e.title || '(제목 없음)') + '</span></li>';
    });
    html += '</ul>';
    body().innerHTML = html;
  }

  async function load() {
    const url = localStorage.getItem(KEY);
    if (!url) { showSetup(); return; }
    try {
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const data = await r.json();
      localStorage.setItem(KEY + '-cache', JSON.stringify(data));
      render(data);
    } catch (e) {
      const c = localStorage.getItem(KEY + '-cache');
      if (c) render(JSON.parse(c));
      else showSetup('일정을 불러오지 못했어요. 주소를 다시 확인해 주세요');
    }
  }

  // 제목을 길게(2초) 누르면 주소 복사·새 주소 넣기
  function bindReset() {
    const h = document.querySelector('.cal h2');
    let t;
    const startPress = () => { t = setTimeout(showManage, 2000); };
    const endPress = () => clearTimeout(t);
    h.addEventListener('pointerdown', startPress);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => h.addEventListener(ev, endPress));
  }

  // 주소 뒤에 #cal=<웹 앱 주소> 를 붙여 열면 그 주소를 저장하고 주소창에서는 지움
  // (# 뒤는 서버로 보내지지 않음)
  function takeFromLink() {
    const m = location.hash.match(/[#&]cal=([^&]+)/);
    if (!m) return;
    let v = m[1];
    try { v = decodeURIComponent(v); } catch (e) {}
    if (URL_RE.test(v)) {
      localStorage.setItem(KEY, v);
      localStorage.removeItem(KEY + '-cache');
    }
    history.replaceState(null, '', location.pathname + location.search);
  }

  function init() {
    if (!document.querySelector('.cal .cal-body')) return;
    takeFromLink();
    bindReset();
    load();
    setInterval(load, 15 * 60 * 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
