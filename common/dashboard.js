/* 공통 영역: 날짜·시간, 강릉 날씨, 할 일 체크 저장 */
(function () {
  'use strict';

  const TZ = 'Asia/Seoul';
  const GANGNEUNG = { lat: 37.7519, lon: 128.8761 };
  const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  /* ---------- 시간 도우미 ---------- */
  function nowParts() {
    const d = new Date();
    const f = new Intl.DateTimeFormat('en-CA', {
      timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, weekday: 'short'
    }).formatToParts(d);
    const p = {};
    f.forEach(x => { p[x.type] = x.value; });
    const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    return {
      y: +p.year, m: +p.month, d: +p.day,
      h: +p.hour % 24, min: +p.minute, s: +p.second, wd: wd,
      key: p.year + '-' + p.month + '-' + p.day
    };
  }

  function ampm(h) { return h < 12 ? '오전' : '오후'; }
  function h12(h) { const v = h % 12; return v === 0 ? 12 : v; }
  function pad(n) { return String(n).padStart(2, '0'); }

  /* ---------- 1. 날짜와 시간 ---------- */
  function startClock() {
    const dateEl = document.getElementById('date');
    const ampmEl = document.getElementById('ampm');
    const timeEl = document.getElementById('time');
    function tick() {
      const n = nowParts();
      dateEl.textContent = n.y + '년 ' + n.m + '월 ' + n.d + '일 ' + WEEKDAYS[n.wd] + '요일';
      ampmEl.textContent = ampm(n.h);
      ampmEl.className = 'ampm ' + (n.h < 12 ? 'am' : 'pm');
      timeEl.textContent = h12(n.h) + ':' + pad(n.min);
      document.body.dataset.period = n.h < 12 ? 'morning' : 'evening';
      document.dispatchEvent(new CustomEvent('clock', { detail: n }));
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- 2. 강릉 날씨 (Open-Meteo, 키 필요 없음) ---------- */
  function wInfo(code) {
    if (code === 0) return ['☀️', '맑음'];
    if (code === 1) return ['🌤️', '대체로 맑음'];
    if (code === 2) return ['⛅', '구름 조금'];
    if (code === 3) return ['☁️', '흐림'];
    if (code === 45 || code === 48) return ['🌫️', '안개'];
    if (code >= 51 && code <= 57) return ['🌦️', '이슬비'];
    if (code >= 61 && code <= 67) return ['🌧️', '비'];
    if (code >= 71 && code <= 77) return ['🌨️', '눈'];
    if (code >= 80 && code <= 82) return ['🌧️', '소나기'];
    if (code === 85 || code === 86) return ['🌨️', '눈 소나기'];
    if (code >= 95) return ['⛈️', '뇌우'];
    return ['🌡️', '-'];
  }

  function windWord(ms) {
    if (ms < 2) return '고요';
    if (ms < 4) return '약한 바람';
    if (ms < 9) return '바람 조금';
    if (ms < 14) return '바람 강함';
    return '매우 강함';
  }

  async function loadWeather() {
    const box = document.getElementById('weather');
    const url = 'https://api.open-meteo.com/v1/forecast'
      + '?latitude=' + GANGNEUNG.lat + '&longitude=' + GANGNEUNG.lon
      + '&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m'
      + '&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max'
      + '&current=temperature_2m,weather_code,wind_speed_10m'
      + '&timezone=Asia%2FSeoul&forecast_days=2&wind_speed_unit=ms';
    try {
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      renderWeather(box, j);
      localStorage.setItem('weatherCache', JSON.stringify(j));
    } catch (e) {
      const cached = localStorage.getItem('weatherCache');
      if (cached) {
        renderWeather(box, JSON.parse(cached));
        box.querySelector('.w-note').textContent = '인터넷 연결이 안 돼서 지난 날씨를 보여줘요';
      } else {
        box.querySelector('.w-body').innerHTML = '<p class="w-error">날씨를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p>';
      }
    }
  }

  function renderWeather(box, j) {
    const n = nowParts();
    const today = n.key;
    const di = j.daily.time.indexOf(today);
    const i = di >= 0 ? di : 0;
    const [dIcon, dWord] = wInfo(j.daily.weather_code[i]);
    const cur = j.current || {};
    const [cIcon, cWord] = wInfo(cur.weather_code);

    let hours = '';
    j.hourly.time.forEach((t, k) => {
      if (t.slice(0, 10) !== today) return;
      const hh = +t.slice(11, 13);
      if (hh < n.h) return;
      const [ic] = wInfo(j.hourly.weather_code[k]);
      const pp = j.hourly.precipitation_probability[k];
      const ws = j.hourly.wind_speed_10m[k];
      hours += '<div class="hour' + (hh === n.h ? ' now' : '') + '">'
        + '<div class="h-time"><small>' + ampm(hh) + '</small>' + h12(hh) + '시</div>'
        + '<div class="h-icon">' + ic + '</div>'
        + '<div class="h-temp">' + Math.round(j.hourly.temperature_2m[k]) + '°</div>'
        + '<div class="h-rain' + (pp >= 50 ? ' wet' : '') + '">☔ ' + (pp == null ? '-' : pp + '%') + '</div>'
        + '<div class="h-wind">🍃 ' + ws.toFixed(1) + '</div>'
        + '</div>';
    });
    if (!hours) hours = '<p class="w-error">오늘 남은 시간 예보가 없어요</p>';

    const rainMax = j.daily.precipitation_probability_max[i];
    let tip = '';
    if (rainMax >= 50) tip = '☂️ 오늘은 우산을 챙기세요!';
    else if (j.daily.temperature_2m_min[i] <= 0) tip = '🧤 많이 추워요. 따뜻하게 입어요!';
    else if (j.daily.temperature_2m_max[i] >= 30) tip = '💧 더워요. 물을 자주 마셔요!';

    box.querySelector('.w-body').innerHTML =
      '<div class="w-summary">'
      + '<div class="w-now"><span class="w-big">' + cIcon + '</span>'
      + '<div><div class="w-cur">' + Math.round(cur.temperature_2m) + '°</div><div class="w-word">지금 ' + cWord + '</div></div></div>'
      + '<div class="w-range"><div>' + dIcon + ' 오늘 ' + dWord + '</div>'
      + '<div><span class="lo">최저 ' + Math.round(j.daily.temperature_2m_min[i]) + '°</span> / '
      + '<span class="hi">최고 ' + Math.round(j.daily.temperature_2m_max[i]) + '°</span></div>'
      + '<div>☔ 비 올 확률 ' + rainMax + '% · 🍃 ' + windWord(cur.wind_speed_10m) + ' ' + (cur.wind_speed_10m || 0).toFixed(1) + 'm/s</div></div>'
      + '</div>'
      + (tip ? '<div class="w-tip">' + tip + '</div>' : '')
      + '<div class="hours">' + hours + '</div>';
    box.querySelector('.w-note').textContent = '강릉시 · 1시간 간격 · 바람 m/s';
  }

  /* ---------- 할 일 체크 (날마다 새로) ---------- */
  function setupChecklist(storeName, onChange, onCheck) {
    const n0 = nowParts();
    let state = JSON.parse(localStorage.getItem(storeName) || '{}');
    if (state.day !== n0.key) state = { day: n0.key, done: {} };

    function save() { localStorage.setItem(storeName, JSON.stringify(state)); }

    function paint() {
      document.querySelectorAll('[data-task]').forEach(el => {
        const on = !!state.done[el.dataset.task];
        el.classList.toggle('done', on);
        el.setAttribute('aria-pressed', on);
      });
      if (onChange) onChange(state.done);
    }

    document.querySelectorAll('[data-task]').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.dataset.task;
        if (state.done[id]) delete state.done[id];
        else {
          state.done[id] = Date.now();
          el.classList.add('pop');
          setTimeout(() => el.classList.remove('pop'), 500);
        }
        save();
        paint();
        if (state.done[id] && onCheck) onCheck(id, state.done);
      });
    });

    // 자정이 지나면 자동으로 새 하루 시작
    document.addEventListener('clock', e => {
      if (e.detail.key !== state.day) {
        state = { day: e.detail.key, done: {} };
        save();
        paint();
      }
    });

    paint();
  }

  /* ---------- 축하 효과 ---------- */
  function celebrate(chars) {
    const list = chars || ['⭐', '🌟', '✨', '🎉'];
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('span');
      s.className = 'confetti';
      s.textContent = list[i % list.length];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDelay = Math.random() * 0.6 + 's';
      s.style.fontSize = (24 + Math.random() * 28) + 'px';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 3200);
    }
  }

  /* ---------- 화면 꺼짐 방지 (지원하는 기기에서만) ---------- */
  async function keepAwake() {
    try {
      if ('wakeLock' in navigator) {
        await navigator.wakeLock.request('screen');
        document.addEventListener('visibilitychange', async () => {
          if (document.visibilityState === 'visible') {
            try { await navigator.wakeLock.request('screen'); } catch (e) { /* 무시 */ }
          }
        });
      }
    } catch (e) { /* 지원 안 하면 무시 */ }
  }

  window.Dash = {
    nowParts, ampm, h12, pad,
    start(opts) {
      startClock();
      loadWeather();
      setInterval(loadWeather, 30 * 60 * 1000);
      setupChecklist(opts.store, opts.onChange, opts.onCheck);
      document.addEventListener('click', keepAwake, { once: true });
    },
    celebrate
  };
})();

/* 예전 화면(update.js가 없는 페이지)이 캐시에 남아 있어도 새 버전을 찾을 수 있게,
   모든 대시보드가 불러오는 이 파일에서 update.js를 한 번 더 불러옴 */
(function () {
  if (window.__updateCheck) return;
  const s = document.createElement('script');
  s.src = '../common/update.js?v=2';
  document.head.appendChild(s);
})();
