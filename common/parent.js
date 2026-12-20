/* 부모 메뉴 (동생 대시보드): 칭찬 스티커 주기, 칭찬 기록, 스티커 떼기, 설정(오늘 기록 초기화)
   여는 법: 앨범의 '👍 칭찬 스티커' 버튼, 또는 시계 카드를 3초 길게 누르기 (설정 탭으로 열림)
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
  function gate(first) {
    const startTab = typeof first === 'string' ? first : 'praise';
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
      if (+input.value === a * b) panel(startTab);
      else { input.value = ''; input.placeholder = '다시 해 볼까요?'; input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 400); }
    };
    setTimeout(() => input.focus(), 50);
  }

  /* ---------- 2. 부모 메뉴 ---------- */
  const TABS = [['praise', '👍 칭찬 스티커'], ['log', '📝 칭찬 기록'], ['remove', '🗑 스티커 떼기'], ['settings', '⚙️ 설정']];

  function panel(tab) {
    const el = overlay && overlay.querySelector('.pm-panel') ? overlay : open();
    el.innerHTML = '<div class="pm-box pm-panel">'
      + '<div class="pm-tabs">' + TABS.map(([k, l]) => '<button type="button" data-tab="' + k + '"' + (k === tab ? ' class="on"' : '') + '>' + l + '</button>').join('') + '</div>'
      + '<div class="pm-body"></div>'
      + '<button class="pm-x" type="button">닫기</button></div>';
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => panel(b.dataset.tab));
    el.querySelector('.pm-x').onclick = close;
    const body = el.querySelector('.pm-body');
    ({ praise: praiseTab, log: logTab, remove: removeTab, settings: settingsTab })[tab](body);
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

  function settingsTab(body) {
    body.innerHTML = '<p class="pm-help">오늘 체크한 할 일을 모두 지우고 처음부터 다시 시작해요. '
      + '모아 둔 스티커와 칭찬 기록은 지워지지 않아요.</p>'
      + '<div class="pm-row"><button type="button" class="pm-off pm-reset">🔄 오늘 기록 초기화</button></div>'
      + '<p class="pm-msg"></p>'
      + '<h4 class="pm-sub">📲 기록 옮기기 (Safari ↔ 홈 화면 앱)</h4>'
      + '<p class="pm-help">Safari와 홈 화면 앱은 기록을 따로 저장해요. 기록이 있는 쪽에서 <b>복사</b>하고, '
      + '다른 쪽에서 <b>붙여넣기</b>하면 스티커·칭찬 기록·오늘 체크·가족 일정 연결이 합쳐져요. 지워지는 것은 없어요.</p>'
      + '<div class="pm-row"><button type="button" class="pm-copy">📋 이 기기 기록 복사</button></div>'
      + '<textarea class="pm-code" readonly hidden></textarea>'
      + '<textarea class="pm-paste" placeholder="여기를 길게 눌러 붙여넣기"></textarea>'
      + '<div class="pm-row"><button type="button" class="pm-import">📥 붙여넣은 기록 합치기</button></div>'
      + '<p class="pm-msg pm-tmsg"></p>'
      + '<h4 class="pm-sub">🐾 포켓몬 스티커 그림</h4>'
      + '<p class="pm-help">포켓몬 그림 파일(.json)을 이 태블릿에 불러오면 스티커가 포켓몬으로 바뀌어요. '
      + '그림은 이 기기에만 저장되고 인터넷에 올라가지 않아요. Safari와 홈 화면 앱은 따로 불러와야 해요.</p>'
      + '<p class="pm-help pm-pstat"></p>'
      + '<div class="pm-row"><label class="pm-pick">📂 그림 파일 불러오기<input type="file" accept=".json,application/json" hidden></label>'
      + '<button type="button" class="pm-off pm-punload" hidden>원래 몬스터로 되돌리기</button></div>'
      + '<p class="pm-help">QR 코드로 받은 <b>열쇠 코드</b>가 있으면 아래 칸에 붙여넣어도 돼요.</p>'
      + '<textarea class="pm-paste pm-pkey" placeholder="여기를 길게 눌러 열쇠 코드 붙여넣기"></textarea>'
      + '<div class="pm-row"><button type="button" class="pm-pkeygo">🔑 열쇠 코드로 불러오기</button></div>'
      + '<p class="pm-msg pm-pmsg"></p>';
    const pstat = body.querySelector('.pm-pstat'), pmsg = body.querySelector('.pm-pmsg');
    const unload = body.querySelector('.pm-punload');
    const showPack = () => {
      const n = Stickers.packSize();
      pstat.textContent = n ? '✅ 지금 포켓몬 ' + n + '마리 그림을 쓰고 있어요.' : '지금은 직접 그린 몬스터 12마리를 쓰고 있어요.';
      unload.hidden = !n;
    };
    showPack();
    body.querySelector('.pm-pick input').onchange = e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      pmsg.textContent = '불러오는 중이에요…';
      file.text().then(t => Stickers.setPack(JSON.parse(t))).then(n => {
        pmsg.textContent = '✅ 포켓몬 ' + n + '마리를 불러왔어요!';
        showPack();
        if (opts.refresh) opts.refresh();
      }).catch(() => { pmsg.textContent = '이 파일은 쓸 수 없어요. 받은 포켓몬 그림 파일(.json)을 골라 주세요.'; });
      e.target.value = '';
    };
    body.querySelector('.pm-pkeygo').onclick = () => {
      const v = body.querySelector('.pm-pkey').value;
      if (!Stickers.keyOf(v)) { pmsg.textContent = '열쇠 코드가 올바르지 않아요. 복사한 글자 전체를 붙여넣어 주세요.'; return; }
      pmsg.textContent = '불러오는 중이에요… (인터넷 필요, 잠시 걸려요)';
      Stickers.packFromKey(v, 'stickers.pack').then(n => {
        pmsg.textContent = '✅ 포켓몬 ' + n + '마리를 불러왔어요!';
        showPack();
        if (opts.refresh) opts.refresh();
      }).catch(() => { pmsg.textContent = '불러오지 못했어요. 인터넷 연결과 열쇠 코드를 확인해 주세요.'; });
    };
    unload.onclick = () => {
      Stickers.clearPack().then(() => { pmsg.textContent = '원래 몬스터로 되돌렸어요.'; showPack(); if (opts.refresh) opts.refresh(); });
    };
    const tmsg = body.querySelector('.pm-tmsg');
    const code = body.querySelector('.pm-code');
    body.querySelector('.pm-copy').onclick = async () => {
      const c = Transfer.makeCode(opts.transferKeys || []);
      code.value = c; code.hidden = false;
      code.focus(); code.select(); code.setSelectionRange(0, c.length);
      tmsg.textContent = (await Transfer.copy(c))
        ? '✅ 복사했어요. 이제 다른 쪽(Safari 또는 홈 화면 앱)을 열어 아래 칸에 붙여넣어 주세요.'
        : '위 칸의 글자를 길게 눌러 "모두 선택 → 복사" 해 주세요.';
    };
    body.querySelector('.pm-import').onclick = () => {
      const v = body.querySelector('.pm-paste').value;
      try {
        Transfer.apply(v);
        tmsg.textContent = '✅ 합쳤어요! 잠시 뒤 새로고침해요.';
        setTimeout(() => location.reload(), 1200);
      } catch (e) {
        tmsg.textContent = '코드가 올바르지 않아요. KH1: 로 시작하는 글자 전체를 붙여넣어 주세요.';
      }
    };
    const rs = body.querySelector('.pm-reset');
    const msg = body.querySelector('.pm-msg');
    rs.onclick = () => {
      if (!rs.classList.contains('sure')) {   // 실수 방지: 한 번 더 눌러야 지움
        rs.classList.add('sure');
        rs.textContent = '정말 지울까요? 한 번 더 누르세요';
        msg.textContent = '오늘 아침·저녁 체크가 모두 지워져요.';
        return;
      }
      if (opts.onReset) opts.onReset();
    };
  }

  // 길게 누르기(3초)로 부모 메뉴 열기
  function bindLongPress(target, tab) {
    if (!target) return;
    let timer;
    target.addEventListener('pointerdown', () => { timer = setTimeout(() => gate(tab), 3000); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => target.addEventListener(ev, () => clearTimeout(timer)));
  }

  window.ParentMenu = {
    init(o) {
      opts = o || {};
      document.querySelectorAll('[data-parent-menu]').forEach(b => b.addEventListener('click', () => gate('praise')));
      bindLongPress(document.querySelector('.clock'), 'settings');
    }
  };
})();
