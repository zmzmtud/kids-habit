/* 부모 메뉴 (동생 대시보드): 칭찬 스티커 주기, 칭찬 기록, 스티커 떼기, 메일 알림 연결
   아이가 실수로 들어오지 않도록 간단한 곱셈 문제를 맞혀야 열립니다. */
(function () {
  'use strict';

  const LOG = 'son-praise-log';   // 칭찬 기록 (스티커를 떼도 기록은 남음)
  const esc = s => Stickers.esc(s);

  function logs() { try { return JSON.parse(localStorage.getItem(LOG) || '[]'); } catch (e) { return []; } }
  function saveLogs(l) { localStorage.setItem(LOG, JSON.stringify(l.slice(-500))); }

  function timeText(t) {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(t)).split(':');
    const h = +p[0] % 24;
    return (h < 12 ? '오전 ' : '오후 ') + (h % 12 === 0 ? 12 : h % 12) + ':' + p[1];
  }

  let opts = {};
  let overlay = null;

  function close() { if (overlay) { overlay.remove(); overlay = null; } }

  function open() {
    close();
    overlay = document.createElement('div');
    overlay.className = 'pm-overlay';
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.body.appendChild(overlay);
    return overlay;
  }

  /* ---------- 1. 어른 확인 (곱셈 문제) ---------- */
  function gate() {
    const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7);
    const el = open();
    el.innerHTML = '<div class="pm-box pm-gate">'
      + '<h3>🔒 부모님 확인</h3><p>' + a + ' × ' + b + ' = ?</p>'
      + '<form><input type="number" inputmode="numeric" autocomplete="off" required>'
      + '<button type="submit">확인</button></form>'
      + '<button class="pm-x" type="button">닫기</button></div>';
    const input = el.querySelector('input');
    el.querySelector('.pm-x').onclick = close;
    el.querySelector('form').onsubmit = e => {
      e.preventDefault();
      if (+input.value === a * b) panel('praise');
      else { input.value = ''; input.placeholder = '다시 해 볼까요?'; input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 400); }
    };
    setTimeout(() => input.focus(), 50);
  }

  /* ---------- 2. 부모 메뉴 ---------- */
  const TABS = [['praise', '👍 칭찬 스티커'], ['log', '📝 칭찬 기록'], ['remove', '🗑 스티커 떼기'], ['alert', '📧 메일 알림']];

  function panel(tab) {
    const el = overlay && overlay.querySelector('.pm-panel') ? overlay : open();
    el.innerHTML = '<div class="pm-box pm-panel">'
      + '<div class="pm-tabs">' + TABS.map(([k, l]) => '<button type="button" data-tab="' + k + '"' + (k === tab ? ' class="on"' : '') + '>' + l + '</button>').join('') + '</div>'
      + '<div class="pm-body"></div>'
      + '<button class="pm-x" type="button">닫기</button></div>';
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => panel(b.dataset.tab));
    el.querySelector('.pm-x').onclick = close;
    const body = el.querySelector('.pm-body');
    ({ praise: praiseTab, log: logTab, remove: removeTab, alert: alertTab })[tab](body);
  }

  function praiseTab(body) {
    // 자주 쓰는 칭찬은 지난 기록에서 골라 쓸 수 있게
    const recent = [];
    logs().slice().reverse().forEach(l => { if (!recent.includes(l.note) && recent.length < 8) recent.push(l.note); });
    body.innerHTML = '<p class="pm-help">어떤 일을 잘했는지 적고 스티커를 주세요. 칭찬 기록에 남아요.</p>'
      + '<form class="pm-form"><input type="text" maxlength="60" placeholder="예: 스스로 장난감 정리했어요" required>'
      + '<button type="submit">스티커 주기 🎁</button></form>'
      + (recent.length ? '<div class="pm-chips">' + recent.map(n => '<button type="button">' + esc(n) + '</button>').join('') + '</div>' : '');
    const input = body.querySelector('input');
    body.querySelectorAll('.pm-chips button').forEach(b => b.onclick = () => { input.value = b.textContent; input.focus(); });
    body.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const note = input.value.trim();
      if (!note) return;
      const day = Dash.nowParts().key;
      const item = Stickers.praise(day, note);
      const l = logs(); l.push({ t: item.t, day: day, note: note }); saveLogs(l);
      close();
      if (window.Sound) Sound.gameLevelUp();
      Dash.celebrate(['👍', '⭐', '🎉', '💛']);
      Stickers.reveal(item, opts.refresh);
      opts.refresh && opts.refresh();
    };
    setTimeout(() => input.focus(), 50);
  }

  function logTab(body) {
    const l = logs().slice().reverse();
    if (!l.length) { body.innerHTML = '<p class="pm-empty">아직 칭찬 기록이 없어요</p>'; return; }
    let html = '<p class="pm-help">모두 ' + l.length + '번 칭찬했어요.</p><ul class="pm-log">';
    let last = '';
    l.forEach((x, i) => {
      if (x.day !== last) { html += '<li class="pm-day">' + Stickers.dateText(x.day) + '</li>'; last = x.day; }
      html += '<li><span class="pm-time">' + timeText(x.t) + '</span><span class="pm-note">' + esc(x.note) + '</span>'
        + '<button type="button" class="pm-del" data-t="' + x.t + '" aria-label="기록 지우기">✕</button></li>';
    });
    body.innerHTML = html + '</ul>';
    body.querySelectorAll('.pm-del').forEach(b => b.onclick = () => {
      if (b.classList.contains('sure')) {
        saveLogs(logs().filter(x => String(x.t) !== b.dataset.t));
        logTab(body);
      } else { b.classList.add('sure'); b.textContent = '지우기'; }
    });
  }

  function removeTab(body) {
    const items = Stickers.list();
    if (!items.length) { body.innerHTML = '<p class="pm-empty">붙어 있는 스티커가 없어요</p>'; return; }
    const today = Dash.nowParts().key;
    body.innerHTML = '<p class="pm-help">뗄 스티커를 누르고, 한 번 더 눌러 확인하세요. (모두 ' + items.length + '개)</p>'
      + '<div class="pm-grid">' + items.map(it => Stickers.card(it, today, it.note ? '<div class="s-note">' + esc(it.note) + '</div>' : '')).join('') + '</div>';
    body.querySelectorAll('.sticker[data-id]').forEach(s => s.onclick = () => {
      if (s.classList.contains('sure')) {
        Stickers.remove(s.dataset.id);
        opts.refresh && opts.refresh();
        removeTab(body);
      } else {
        body.querySelectorAll('.sticker.sure').forEach(x => x.classList.remove('sure'));
        s.classList.add('sure');
      }
    });
  }

  function alertTab(body) {
    const u = ParentAlert.url();
    body.innerHTML = '<p class="pm-help">아침·저녁 할 일을 다 하면 부모님 메일로 알려 드려요. '
      + '구글 Apps Script 웹 앱 주소를 넣어 주세요. 주소는 이 태블릿에만 저장돼요.</p>'
      + '<div class="pm-status">' + (u ? '✅ 연결됨' : '⚪ 아직 연결 안 됨') + '</div>'
      + '<form class="pm-form"><input type="url" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(u) + '">'
      + '<button type="submit">저장</button></form>'
      + '<div class="pm-row"><button type="button" class="pm-test"' + (u ? '' : ' disabled') + '>테스트 메일 보내기</button>'
      + (u ? '<button type="button" class="pm-off">연결 끊기</button>' : '') + '</div>'
      + '<p class="pm-msg"></p>';
    const msg = body.querySelector('.pm-msg');
    body.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const v = body.querySelector('input').value.trim();
      if (!ParentAlert.valid(v)) { msg.textContent = 'script.google.com 으로 시작하는 주소를 넣어 주세요'; return; }
      ParentAlert.setUrl(v);
      alertTab(body);
      body.querySelector('.pm-msg').textContent = '저장했어요. 테스트 메일을 보내 확인해 보세요.';
    };
    const t = body.querySelector('.pm-test');
    t.onclick = async () => {
      t.disabled = true; msg.textContent = '보내는 중…';
      try { await ParentAlert.test(opts.who || '아이'); msg.textContent = '📧 보냈어요! 메일함을 확인해 보세요.'; }
      catch (e) { msg.textContent = '보내지 못했어요. 주소와 배포 설정(액세스: 모든 사용자)을 확인해 주세요.'; }
      t.disabled = false;
    };
    const off = body.querySelector('.pm-off');
    if (off) off.onclick = () => { ParentAlert.setUrl(''); alertTab(body); };
  }

  window.ParentMenu = {
    init(o) {
      opts = o || {};
      document.querySelectorAll('[data-parent-menu]').forEach(b => b.addEventListener('click', gate));
    }
  };
})();
