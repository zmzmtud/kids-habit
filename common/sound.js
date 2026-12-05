/* 체크할 때 나는 소리 (파일 없이 브라우저에서 직접 만들어 냄) */
(function () {
  'use strict';

  let ctx = null;
  let master = null;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  const NOTE = { G3: 196.0, A3: 220.0, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, 'F#4': 369.99,
                 G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99,
                 C6: 1046.5, E6: 1318.5, B5: 987.77, G6: 1567.98 };

  /* ---------- 게임 효과음 (8비트 느낌) ---------- */
  function blip(freq, start, dur, type, vol) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + start;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.25, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  // 할 일 하나 끝: 반짝 두 음
  function gameCoin() {
    blip(NOTE.B5, 0, 0.09);
    blip(NOTE.E6, 0.08, 0.35);
  }

  // 아침/저녁 다 끝: 레벨 업 팡파레
  function gameLevelUp() {
    const seq = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.G5, NOTE.C6];
    seq.forEach((f, i) => blip(f, i * 0.09, 0.12));
    blip(NOTE.E6, 0.56, 0.5);
    blip(NOTE.G6, 0.56, 0.5, 'square', 0.12);
    blip(NOTE.C4, 0.56, 0.5, 'triangle', 0.35);
  }

  /* ---------- 비올라 음색 ---------- */
  // 톱니파 두 개 + 몸통 울림 필터 + 비브라토로 활로 켜는 현악기 소리를 흉내 냄
  function viola(freq, start, dur, vol) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + start;
    const out = c.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(vol || 0.22, t + 0.09);      // 활이 현을 잡는 느낌
    out.gain.setValueAtTime(vol || 0.22, t + dur - 0.05);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);     // 여운

    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.linearRampToValueAtTime(2600, t + 0.12);
    lp.Q.value = 0.7;
    const body1 = c.createBiquadFilter();
    body1.type = 'peaking'; body1.frequency.value = 450; body1.Q.value = 1.4; body1.gain.value = 7;
    const body2 = c.createBiquadFilter();
    body2.type = 'peaking'; body2.frequency.value = 1500; body2.Q.value = 1.2; body2.gain.value = 4;

    const vib = c.createOscillator();
    const vibAmt = c.createGain();
    vib.frequency.value = 5.6;
    vibAmt.gain.setValueAtTime(0, t);
    vibAmt.gain.linearRampToValueAtTime(freq * 0.006, t + 0.25);       // 소리가 자리 잡은 뒤 비브라토
    vib.connect(vibAmt);

    [0, 4].forEach(cents => {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(freq, t);
      o.detune.value = cents;
      vibAmt.connect(o.frequency);
      o.connect(lp);
      o.start(t); o.stop(t + dur + 0.4);
    });
    vib.start(t); vib.stop(t + dur + 0.4);
    lp.connect(body1); body1.connect(body2); body2.connect(out); out.connect(master);
  }

  // 할 일 하나 끝: 끝낸 개수만큼 한 음씩 올라가는 비올라 음
  function violaStep(n, scale) {
    viola(scale[Math.min(n, scale.length) - 1], 0, 0.55);
  }

  // 아침/저녁 다 끝: 짧은 비올라 선율
  function violaPhrase() {
    const p = [[NOTE.D4, 0.28], [NOTE['F#4'], 0.28], [NOTE.A4, 0.28], [NOTE.D5, 1.1]];
    let t = 0;
    p.forEach(([f, d]) => { viola(f, t, d, 0.2); t += d; });
    viola(NOTE.A4, 0.84, 1.1, 0.1);   // 마지막 음에 화음 하나
  }

  /* ---------- 조용한 휴대폰 알람 소리 (타이머용) ---------- */
  // 부드러운 사인파 종소리 (마림바 느낌), 작은 소리
  function chime(freq, start, vol) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + start;
    [[1, vol], [2, vol * 0.25], [4, vol * 0.06]].forEach(([mul, v]) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq * mul, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9 / mul + 0.3);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 1.3);
    });
  }

  // 띠-리-링 한 번 (미리 알림)
  function softAlarmOnce(vol) {
    const v = vol || 0.12;
    chime(NOTE.E5, 0, v); chime(NOTE.G5, 0.18, v); chime(NOTE.C6, 0.36, v);
  }

  // 띠-리-링을 쉬어 가며 여러 번 (알람). 갈수록 아주 조금씩 커짐
  function softAlarm(times) {
    const n = times || 4;
    for (let i = 0; i < n; i++) {
      setTimeout(() => softAlarmOnce(0.08 + i * 0.02), i * 1600);
    }
  }

  // 조용한 휴대폰 알림음: 체크 하나 = 띵-동 (짧고 작게)
  function softNotify() {
    chime(NOTE.G5, 0, 0.1); chime(NOTE.C6, 0.12, 0.08);
  }

  window.Sound = {
    NOTE,
    gameCoin, gameLevelUp, violaStep, violaPhrase, softAlarmOnce, softAlarm, softNotify
  };
})();
