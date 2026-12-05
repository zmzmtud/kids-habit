/* 기록 옮기기: Safari ↔ 홈 화면 앱
   iPad는 홈 화면에 추가한 앱의 저장 공간을 Safari와 따로 써요.
   한쪽에서 '복사'한 코드를 다른 쪽에 '붙여넣기'하면 기록이 합쳐져요 (지워지지 않음). */
(function () {
  'use strict';

  const PREFIX = 'KH1:';

  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return localStorage.getItem(k); } }
  function put(k, v) { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }

  function enc(obj) { return PREFIX + btoa(unescape(encodeURIComponent(JSON.stringify(obj)))); }
  function dec(code) {
    const s = String(code || '').trim().replace(/\s+/g, '');
    if (s.indexOf(PREFIX) !== 0) throw new Error('code');
    return JSON.parse(decodeURIComponent(escape(atob(s.slice(PREFIX.length)))));
  }

  function makeCode(keys) {
    const data = {};
    keys.forEach(k => { const v = localStorage.getItem(k); if (v != null) data[k] = v; });
    return enc({ t: Date.now(), data: data });
  }

  // 키마다 합치는 방법
  const MERGE = {
    // 스티커: 같은 스티커(id)는 하나만, 받은 날 표시도 합침
    'son-stickers-v2'(a, b) {
      a = a || { next: 0, items: [], awarded: {} };
      const ids = new Set(a.items.map(x => x.id));
      b.items.forEach(x => { if (!ids.has(x.id)) a.items.push(x); });
      a.next = Math.max(a.next || 0, b.next || 0, a.items.length);
      Object.keys(b.awarded || {}).forEach(d => { a.awarded[d] = Object.assign({}, a.awarded[d], b.awarded[d]); });
      return a;
    },
    // 칭찬 기록: 같은 시각 기록은 하나만
    'son-praise-log'(a, b) {
      a = a || [];
      const ts = new Set(a.map(x => x.t));
      b.forEach(x => { if (!ts.has(x.t)) a.push(x); });
      return a.sort((x, y) => x.t - y.t);
    },
    // 오늘 체크: 같은 날이면 합침, 다른 날이면 더 최근 날짜
    'son-tasks'(a, b) {
      if (!a || a.day < b.day) return b;
      if (a.day === b.day) a.done = Object.assign({}, b.done, a.done);
      return a;
    },
  };

  function apply(code) {
    const { data } = dec(code);
    const keys = Object.keys(data || {});
    keys.forEach(k => {
      let v = data[k];
      let parsed; try { parsed = JSON.parse(v); } catch (e) { parsed = null; }
      if (MERGE[k] && parsed) put(k, MERGE[k](get(k), parsed));
      else localStorage.setItem(k, v);   // 가족 일정 주소 등은 그대로 덮어씀
    });
    return keys.length;
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  window.Transfer = { makeCode, apply, copy };
})();
