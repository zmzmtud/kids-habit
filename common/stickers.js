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

  function svg(i) {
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

  /* ---------- 스티커 모으기 ---------- */
  const KEY = 'son-stickers';
  function load() { return JSON.parse(localStorage.getItem(KEY) || '{}'); }   // { '2026-12-04': 0, ... }
  function save(d) { localStorage.setItem(KEY, JSON.stringify(d)); }

  // 오늘 스티커를 아직 안 받았으면 하나 주고 번호를 돌려줌, 이미 받았으면 null
  function award(dayKey) {
    const d = load();
    if (dayKey in d) return null;
    const idx = Object.keys(d).length % FRIENDS.length;
    d[dayKey] = idx;
    save(d);
    return idx;
  }

  function renderAlbum(el, todayKey) {
    const d = load();
    const days = Object.keys(d).sort();
    const count = days.length;
    let html = '<div class="album-count">모은 스티커 <b>' + count + '</b>개</div><div class="album">';
    days.slice().reverse().forEach(k => {
      const [, m, dd] = k.split('-');
      html += '<div class="sticker' + (k === todayKey ? ' today' : '') + '">' + svg(d[k])
        + '<div class="s-name">' + FRIENDS[d[k]].name + '</div><div class="s-date">' + (+m) + '/' + (+dd) + '</div></div>';
    });
    if (!(todayKey in d)) {
      html = html.replace('<div class="album">', '<div class="album"><div class="sticker locked"><div class="q">?</div><div class="s-name">오늘의 친구</div><div class="s-date">다 하면 받아요</div></div>');
    }
    html += '</div>';
    el.innerHTML = html;
  }

  function reveal(idx, onClose) {
    const f = FRIENDS[idx];
    const wrap = document.createElement('div');
    wrap.className = 'reveal';
    wrap.innerHTML = '<div class="reveal-card"><div class="reveal-title">오늘의 스티커!</div>'
      + '<div class="reveal-img">' + svg(idx) + '</div>'
      + '<div class="reveal-name">' + f.name + '</div>'
      + '<div class="reveal-tip">눌러서 앨범에 붙이기</div></div>';
    wrap.addEventListener('click', () => { wrap.remove(); if (onClose) onClose(); });
    document.body.appendChild(wrap);
  }

  window.Stickers = { FRIENDS, svg, award, renderAlbum, reveal, load };
})();
