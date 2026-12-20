/* 동생 스티커: 직접 그린 몬스터 친구들 (SVG) */
(function () {
  'use strict';

  // 몬스터 친구 목록: 이름, 몸 색, 배 색, 귀 모양, 꼬리 모양
  const FRIENDS = [
    { name: '불꼬리',  body: '#ff8a4c', belly: '#ffe0b8', ears: 'pointy', tail: 'flame' },
    { name: '새싹이',  body: '#6cc96a', belly: '#d8f5c8', ears: 'leaf',   tail: 'leaf' },
    { name: '물방울',  body: '#56b4f0', belly: '#d6f0ff', ears: 'fin',    tail: 'drop' },
    { name: '번개콩',  body: '#ffd23f', belly: '#fff4c2', ears: 'pointy', tail: 'bolt' },
    { name: '별똥이',  body: '#a78bfa', belly: '#ece4ff', ears: 'antenna', tail: 'star' },
    { name: '구름빵',  body: '#f2f2f7', belly: '#ffffff', ears: 'round',  tail: 'cloud' },
    { name: '돌돌이',  body: '#a1887f', belly: '#e8dcd5', ears: 'horn',   tail: 'round' },
    { name: '얼음콩',  body: '#8fe3f0', belly: '#e9fbff', ears: 'horn',   tail: 'drop' },
    { name: '꽃잎이',  body: '#ff9ec7', belly: '#ffe3f0', ears: 'leaf',   tail: 'flower' },
    { name: '달토끼',  body: '#c9d4ff', belly: '#f2f5ff', ears: 'long',   tail: 'round' },
    { name: '바람이',  body: '#7fe0c0', belly: '#dcfff3', ears: 'fin',    tail: 'swirl' },
    { name: '해님이',  body: '#ffb347', belly: '#fff0d6', ears: 'round',  tail: 'star' },
  ];

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * (1 + amt)))));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function ears(type, col, dark) {
    const s = 'stroke="' + dark + '" stroke-width="3" stroke-linejoin="round"';
    switch (type) {
      case 'pointy': return '<path d="M38 42 L30 8 L56 30z" fill="' + col + '" ' + s + '/><path d="M82 42 L90 8 L64 30z" fill="' + col + '" ' + s + '/>';
      case 'leaf': return '<path d="M60 26 C44 6 60 -2 70 6 C76 14 70 22 60 26z" fill="#4caf50" stroke="#2e7d32" stroke-width="3"/><path d="M60 26 L68 8" stroke="#2e7d32" stroke-width="2"/>';
      case 'fin': return '<path d="M44 30 Q60 0 76 30z" fill="' + dark + '" stroke="' + shade(dark, -0.2) + '" stroke-width="3"/>';
      case 'antenna': return '<path d="M48 30 Q42 14 36 10 M72 30 Q78 14 84 10" stroke="' + dark + '" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="36" cy="10" r="6" fill="#ffe066" stroke="' + dark + '" stroke-width="2"/><circle cx="84" cy="10" r="6" fill="#ffe066" stroke="' + dark + '" stroke-width="2"/>';
      case 'round': return '<circle cx="36" cy="32" r="12" fill="' + col + '" ' + s + '/><circle cx="84" cy="32" r="12" fill="' + col + '" ' + s + '/>';
      case 'horn': return '<path d="M42 32 L46 12 L54 30z" fill="#fff8e1" ' + s + '/><path d="M78 32 L74 12 L66 30z" fill="#fff8e1" ' + s + '/>';
      case 'long': return '<ellipse cx="44" cy="18" rx="8" ry="22" fill="' + col + '" ' + s + '/><ellipse cx="76" cy="18" rx="8" ry="22" fill="' + col + '" ' + s + '/><ellipse cx="44" cy="20" rx="3.5" ry="14" fill="#ffc1d9"/><ellipse cx="76" cy="20" rx="3.5" ry="14" fill="#ffc1d9"/>';
    }
    return '';
  }

  function tail(type, col, dark) {
    switch (type) {
      case 'flame': return '<path d="M96 92 Q116 80 108 58 Q120 66 118 50 Q130 74 112 96z" fill="#ff5a36" stroke="#d84315" stroke-width="3"/><path d="M104 90 Q114 80 110 68 Q118 78 110 92z" fill="#ffd54f"/>';
      case 'leaf': return '<path d="M96 96 Q126 96 124 66 Q100 66 96 96z" fill="#4caf50" stroke="#2e7d32" stroke-width="3"/>';
      case 'drop': return '<path d="M98 96 Q114 94 114 80 Q114 70 106 60 Q98 72 98 80z" fill="' + dark + '" stroke="' + shade(dark, -0.2) + '" stroke-width="3"/>';
      case 'bolt': return '<path d="M96 94 L110 82 L104 80 L120 60 L112 76 L118 78 L100 98z" fill="#ffb300" stroke="#8d6e00" stroke-width="3" stroke-linejoin="round"/>';
      case 'star': return '<path d="M112 62 l5 10 11 2 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -2z" fill="#ffe066" stroke="#c9a400" stroke-width="3" stroke-linejoin="round"/>';
      case 'cloud': return '<g fill="#fff" stroke="#c5c9d6" stroke-width="3"><circle cx="108" cy="88" r="10"/><circle cx="118" cy="78" r="8"/></g>';
      case 'flower': return '<g transform="translate(112 78)"><circle r="7" cy="-9" fill="#ff7fb0"/><circle r="7" cx="9" fill="#ff7fb0"/><circle r="7" cy="9" fill="#ff7fb0"/><circle r="7" cx="-9" fill="#ff7fb0"/><circle r="6" fill="#ffe066"/></g>';
      case 'swirl': return '<path d="M96 92 Q120 96 118 76 Q116 64 106 70 Q100 76 108 80" fill="none" stroke="' + dark + '" stroke-width="5" stroke-linecap="round"/>';
      case 'round': return '<circle cx="104" cy="94" r="9" fill="' + col + '" stroke="' + dark + '" stroke-width="3"/>';
    }
    return '';
  }

  /* ---------- 포켓몬 그림 묶음 (이 태블릿에만 저장, 공개 저장소에는 없음) ----------
     부모 메뉴 > 설정에서 그림 파일(.json)을 불러오면 IndexedDB에 저장하고,
     스티커 번호 f를 그 묶음의 순서대로 보여 줘요. 없으면 직접 그린 몬스터로 보여요. */
  let PACK = null;   // [{ no, n: 이름, img: data URL }]
  const DB = 'kh-sticker-pack', ST = 'pack', PK = 'son';
  function db() {
    return new Promise((ok, no) => {
      if (!window.indexedDB) return no(new Error('idb'));
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(ST);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
  }
  function idb(mode, fn) {
    return db().then(d => new Promise((ok, no) => {
      const t = d.transaction(ST, mode), req = fn(t.objectStore(ST));
      t.oncomplete = () => ok(req && req.result);
      t.onerror = () => no(t.error);
    }));
  }
  function loadPack() {
    return idb('readonly', s => s.get(PK))
      .then(v => { PACK = v && Array.isArray(v.list) && v.list.length ? v.list : null; return PACK; })
      .catch(() => null);
  }
  function setPack(obj) {
    if (!obj || obj.kind !== 'kh-sticker-pack' || !Array.isArray(obj.list) || !obj.list.length
        || obj.list.some(x => !x || typeof x.n !== 'string' || !/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(x.img || ''))) {
      return Promise.reject(new Error('pack'));
    }
    const v = { list: obj.list.map(x => ({ no: x.no, n: x.n, img: x.img })) };
    return idb('readwrite', s => s.put(v, PK)).then(() => { PACK = v.list; return PACK.length; });
  }
  // QR 코드로 불러오기: 저장소의 son/stickers.pack은 잠긴(암호화된) 파일이라 열쇠 없이는 그림을 볼 수 없어요.
  // 열쇠는 QR 코드 주소의 # 뒤에만 있고 (서버로 보내지지 않음), 저장소에는 없어요.
  function keyOf(text) { const m = String(text || '').match(/[A-Za-z0-9_-]{43}/); return m ? m[0] : null; }
  function packFromKey(text, url) {
    const key = keyOf(text);
    if (!key || !window.crypto || !crypto.subtle) return Promise.reject(new Error('key'));
    let s = key.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const raw = Uint8Array.from(atob(s), c => c.charCodeAt(0));
    return fetch(url || 'stickers.pack', { cache: 'no-store' })
      .then(r => { if (!r.ok) throw new Error('net'); return r.arrayBuffer(); })
      .then(buf => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
        .then(k => crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, k, new Uint8Array(buf, 12))))
      .then(pt => setPack(JSON.parse(new TextDecoder().decode(pt))));
  }
  function clearPack() { return idb('readwrite', s => s.delete(PK)).then(() => { PACK = null; }); }
  function packSize() { return PACK ? PACK.length : 0; }
  function count() { return PACK ? PACK.length : FRIENDS.length; }
  function name(i) { return PACK ? PACK[i % PACK.length].n : FRIENDS[i % FRIENDS.length].name; }

  function svg(i) {
    if (PACK) {
      const p = PACK[i % PACK.length];
      return '<svg viewBox="0 0 130 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(p.n) + '">'
        + '<image href="' + p.img + '" x="0" y="0" width="130" height="130"/></svg>';
    }
    const f = FRIENDS[i % FRIENDS.length];
    const dark = shade(f.body, -0.35);
    return '<svg viewBox="-4 -4 136 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + f.name + '">'
      + tail(f.tail, f.body, dark)
      + ears(f.ears, f.body, dark)
      + '<ellipse cx="60" cy="74" rx="44" ry="42" fill="' + f.body + '" stroke="' + dark + '" stroke-width="3"/>'
      + '<ellipse cx="60" cy="88" rx="26" ry="22" fill="' + f.belly + '"/>'
      + '<ellipse cx="42" cy="114" rx="11" ry="6" fill="' + f.body + '" stroke="' + dark + '" stroke-width="3"/>'
      + '<ellipse cx="78" cy="114" rx="11" ry="6" fill="' + f.body + '" stroke="' + dark + '" stroke-width="3"/>'
      + '<ellipse cx="45" cy="64" rx="8" ry="10" fill="#2b2b3a"/><ellipse cx="75" cy="64" rx="8" ry="10" fill="#2b2b3a"/>'
      + '<circle cx="48" cy="60" r="3.2" fill="#fff"/><circle cx="78" cy="60" r="3.2" fill="#fff"/>'
      + '<ellipse cx="32" cy="78" rx="7" ry="4.5" fill="#ff8fa3" opacity=".7"/><ellipse cx="88" cy="78" rx="7" ry="4.5" fill="#ff8fa3" opacity=".7"/>'
      + '<path d="M52 78 Q60 86 68 78" fill="#c2185b" stroke="#2b2b3a" stroke-width="2.5" stroke-linejoin="round"/>'
      + '</svg>';
  }

  /* ---------- 스티커 모으기 (날짜가 바뀌어도 계속 쌓임) ---------- */
  // 저장 모양: { next: 다음 친구 번호, items: [{ id, day, t, kind, f, note }], awarded: { 날짜: { m: 1, e: 1 } } }
  // kind: 'm' 아침 완료, 'e' 저녁 완료, 's' 매일 할 일 완료, 'p' 칭찬, 'd' 예전 방식(하루 1개)
  const KEY = 'son-stickers-v2';
  const OLD_KEY = 'son-stickers';
  const KIND = {
    m: { label: '아침', icon: '☀️', title: '아침 스티커!' },
    e: { label: '저녁', icon: '🌙', title: '저녁 스티커!' },
    s: { label: '매일', icon: '📅', title: '매일 스티커!' },
    p: { label: '칭찬', icon: '👍', title: '칭찬 스티커!' },
    d: { label: '하루', icon: '⭐', title: '별 3개 모아서 새 친구!' },
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (d && Array.isArray(d.items)) return d;
    // 예전 기록(하루 1개 방식)을 그대로 옮겨 옴
    d = { next: 0, items: [], awarded: {} };
    try {
      const old = JSON.parse(localStorage.getItem(OLD_KEY) || '{}');
      Object.keys(old).sort().forEach(day => {
        d.items.push({ id: 'old-' + day, day: day, t: Date.parse(day + 'T21:00:00+09:00'), kind: 'd', f: old[day] });
        d.awarded[day] = { m: 1, e: 1 };   // 그날은 이미 받았으니 또 주지 않음
        d.next++;
      });
    } catch (e) { /* 무시 */ }
    save(d);
    return d;
  }
  function save(d) { localStorage.setItem(KEY, JSON.stringify(d)); }

  function add(d, dayKey, kind, note) {
    const item = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), day: dayKey, t: Date.now(),
                   kind: kind, f: d.next % count() };
    if (note) item.note = note;
    d.next++;
    d.items.push(item);
    viewBoard = null;
    return item;
  }

  // 별 받기: 아침('m')·저녁('e')·매일('s') 할 일을 다 하면 별 1개.
  // 하루에 별 3개가 다 모이면 캐릭터 스티커 1개(kind 'd')를 돌려줌.
  // 돌려주는 값: null(이미 받은 별) 또는 { stars: 받은 별 수, item: 새 스티커 또는 null }
  function award(dayKey, kind) {
    const d = load();
    const a = d.awarded[dayKey] || (d.awarded[dayKey] = {});
    if (a[kind]) return null;
    a[kind] = 1;
    // 오래된 지급 기록은 정리 (최근 14일만 보관)
    Object.keys(d.awarded).sort().slice(0, -14).forEach(k => delete d.awarded[k]);
    const stars = ['m', 'e', 's'].filter(k => a[k]).length;
    let item = null;
    if (stars === 3 && !a.d) { a.d = 1; item = add(d, dayKey, 'd'); }
    save(d);
    return { stars: stars, item: item };
  }

  function todayStars(dayKey) { return Object.assign({}, load().awarded[dayKey]); }

  // 칭찬 스티커 (부모가 직접 줌, 개수 제한 없음)
  function praise(dayKey, note) {
    const d = load();
    const item = add(d, dayKey, 'p', note);
    save(d);
    return item;
  }

  function remove(id) {
    const d = load();
    d.items = d.items.filter(x => x.id !== id);
    save(d);
  }

  // 오늘 기록 초기화: 스티커는 그대로 두고, 오늘 받은 아침/저녁 스티커를 부모가 뗐다면 다시 받을 수 있게 함
  // 오늘 기록 초기화: 스티커는 그대로 두고 오늘 받은 별을 다시 받을 수 있게 함
  // (오늘의 캐릭터 스티커가 앨범에 남아 있으면 별도 그대로 둠: 같은 날 두 번 받지 않도록)
  function resetToday(dayKey) {
    const d = load();
    const a = d.awarded[dayKey];
    if (!a) return;
    if (!d.items.some(x => x.day === dayKey && x.kind === 'd')) delete d.awarded[dayKey];
    save(d);
  }

  function list() { return load().items.slice().sort((a, b) => b.t - a.t); }

  function dateText(day) { const [, m, dd] = day.split('-'); return (+m) + '/' + (+dd); }

  function card(it, todayKey, extra) {
    const k = KIND[it.kind] || KIND.d;
    return '<div class="sticker' + (it.day === todayKey ? ' today' : '') + '" data-id="' + it.id + '">'
      + '<span class="s-kind k-' + it.kind + '">' + k.icon + ' ' + k.label + '</span>'
      + svg(it.f) + '<div class="s-name">' + esc(name(it.f)) + '</div>'
      + '<div class="s-date">' + dateText(it.day) + '</div>' + (extra || '') + '</div>';
  }

  const BOARD = 15;   // 한 판에 15칸 (5개 × 3줄)
  let viewBoard = null;   // 앨범에서 넘겨 보는 판 번호 (null = 지금 채우는 판)

  function renderAlbum(el, todayKey) {
    const d = load();
    const items = d.items.slice().sort((a, b) => a.t - b.t);   // 오래된 것부터 칸을 채움
    const a = d.awarded[todayKey] || {};
    const n = items.length;
    const cur = n === 0 ? 0 : Math.floor((n - 1) / BOARD);   // 지금 채우는 판 (0부터)
    if (viewBoard !== null && (viewBoard < 0 || viewBoard >= cur)) viewBoard = null;
    const board = viewBoard === null ? cur : viewBoard;   // 보여 주는 판
    const onBoard = items.slice(board * BOARD, board * BOARD + BOARD);

    const star = (k, label) => '<div class="ts' + (a[k] ? ' on' : '') + '"><span class="ts-star">⭐</span><span class="ts-label">' + label + '</span></div>';
    let html = '<div class="album-wrap"><div class="today-stars">'
      + '<div class="ts-title">오늘의 별</div>'
      + star('m', '아침') + star('e', '저녁') + star('s', '매일')
      + '<div class="ts-help">' + (a.d ? '오늘 친구 받았어요!' : '별 3개 = 친구 1명') + '</div></div>'
      + '<div class="board-wrap"><div class="album-count">모은 스티커 <b>' + n + '</b>개'
      + (cur > 0 ? ' <span class="board-nav"><button type="button" class="bn-prev"' + (board === 0 ? ' disabled' : '') + ' aria-label="이전 판">◀</button>'
        + '<span class="board-no">' + (board + 1) + '번째 판' + (board < cur ? '' : ' (지금)') + '</span>'
        + '<button type="button" class="bn-next"' + (board === cur ? ' disabled' : '') + ' aria-label="다음 판">▶</button></span>' : '')
      + '</div><div class="board">';
    for (let i = 0; i < BOARD; i++) {
      const it = onBoard[i];
      if (it) {
        const k = KIND[it.kind] || KIND.d;
        html += '<div class="cell' + (it.day === todayKey ? ' today' : '') + '" data-id="' + it.id + '">' + svg(it.f)
          + (it.kind !== 'd' ? '<span class="cell-kind">' + k.icon + '</span>' : '') + '</div>';
      } else {
        html += '<div class="cell empty"><span>' + (board * BOARD + i + 1) + '</span></div>';
      }
    }
    html += '</div></div></div>';
    el.innerHTML = html;
    const go = dlt => { const b = board + dlt; viewBoard = b >= cur ? null : Math.max(0, b); renderAlbum(el, todayKey); };
    const pv = el.querySelector('.bn-prev'), nx = el.querySelector('.bn-next');
    if (pv) pv.onclick = () => go(-1);
    if (nx) nx.onclick = () => go(1);
    el.querySelectorAll('.cell[data-id]').forEach(c => c.addEventListener('click', () => {
      const it = items.find(x => x.id === c.dataset.id);
      if (it) reveal(it, null, true);
    }));
  }

  // 스티커 크게 보여주기 (새로 받았을 때, 또는 앨범에서 눌렀을 때)
  function reveal(it, onClose, view) {
    const k = KIND[it.kind] || KIND.d;
    const wrap = document.createElement('div');
    wrap.className = 'reveal';
    wrap.innerHTML = '<div class="reveal-card"><div class="reveal-title">' + (view ? k.icon + ' ' + k.label + ' 스티커 · ' + dateText(it.day) : k.title) + '</div>'
      + '<div class="reveal-img">' + svg(it.f) + '</div>'
      + '<div class="reveal-name">' + esc(name(it.f)) + '</div>'
      + (it.note ? '<div class="reveal-note">👍 ' + esc(it.note) + '</div>' : '')
      + '<div class="reveal-tip">' + (view ? '눌러서 닫기' : '눌러서 앨범에 붙이기') + '</div></div>';
    wrap.addEventListener('click', () => { wrap.remove(); if (onClose) onClose(); });
    document.body.appendChild(wrap);
  }

  window.Stickers = { FRIENDS, loadPack, setPack, clearPack, packFromKey, keyOf, packSize, name, KIND, svg, award, todayStars, praise, remove, resetToday, list, load, card, renderAlbum, reveal, esc, dateText };
})();
