/* =========================================================
   FAIZAN'S 17th BIRTHDAY — script.js  (vanilla JavaScript)
   ========================================================= */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     Helpers
  --------------------------------------------------------- */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const rand = (a, b) => Math.random() * (b - a) + a;
  const randInt = n => Math.floor(Math.random() * n);
  const pick = arr => arr[randInt(arr.length)];
  const shuffle = arr => {
    for (let i = arr.length - 1; i > 0; i--) { const j = randInt(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  };
  const vibrate = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } };

  /* ---------------------------------------------------------
     Canvases: golden sparkles background + FX (confetti / fireworks)
  --------------------------------------------------------- */
  const bgCanvas = $('#bg');
  const fxCanvas = $('#fx');
  const bctx = bgCanvas.getContext('2d');
  const fctx = fxCanvas.getContext('2d');
  let VW = window.innerWidth, VH = window.innerHeight, DPR = 1;

  function makeSprite(size, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    return c;
  }
  const glowSprite = makeSprite(64, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(255,244,190,1)');
    gr.addColorStop(.25, 'rgba(255,208,80,.65)');
    gr.addColorStop(1, 'rgba(255,190,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  });
  const starSprite = makeSprite(64, (g, s) => {
    g.translate(s / 2, s / 2);
    g.shadowColor = '#ffd45a'; g.shadowBlur = 8;
    g.fillStyle = '#fff6cf';
    const outer = s / 2 - 9, inner = s / 12;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = i * Math.PI / 4 - Math.PI / 2;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fill();
  });

  const stars = [];
  function initStars() {
    stars.length = 0;
    const n = VW < 640 ? 55 : 110;
    for (let i = 0; i < n; i++) {
      const isStar = Math.random() < .35;
      stars.push({
        x: rand(0, VW), y: rand(0, VH), star: isStar,
        s: isStar ? rand(9, 22) : rand(5, 13),
        vy: rand(.08, .35), vx: rand(-.08, .08),
        ph: rand(0, 6.28), sp: rand(.01, .04)
      });
    }
  }
  function drawBg() {
    bctx.clearRect(0, 0, VW, VH);
    for (const p of stars) {
      p.ph += p.sp; p.y -= p.vy; p.x += p.vx;
      if (p.y < -20) { p.y = VH + 20; p.x = rand(0, VW); }
      if (p.x < -20) p.x = VW + 20;
      if (p.x > VW + 20) p.x = -20;
      const a = .15 + .85 * (.5 + .5 * Math.sin(p.ph));
      bctx.globalAlpha = a * (p.star ? 1 : .7);
      bctx.drawImage(p.star ? starSprite : glowSprite, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    bctx.globalAlpha = 1;
  }

  function resizeCanvases() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    VW = window.innerWidth; VH = window.innerHeight;
    [bgCanvas, fxCanvas].forEach(c => {
      c.width = Math.round(VW * DPR); c.height = Math.round(VH * DPR);
      c.style.width = VW + 'px'; c.style.height = VH + 'px';
    });
    bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    initStars();
  }
  window.addEventListener('resize', resizeCanvases);
  resizeCanvases();

  /* ---------- Confetti ---------- */
  const confetti = [];
  const CONF_COLORS = ['#ffd45a', '#f5c542', '#ffe9a6', '#e0a82e', '#fff3c4', '#ffffff', '#ffb347', '#c8932a'];
  let rainUntil = 0;

  function confettiBurst(x, y, n = 90, spread = Math.PI * 2, dir = -Math.PI / 2, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = dir + rand(-spread / 2, spread / 2);
      const sp = rand(4, 13) * power;
      confetti.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        w: rand(5, 10), h: rand(3, 6), rot: rand(0, 6.28), vr: rand(-.3, .3),
        c: pick(CONF_COLORS), life: 1, decay: rand(.004, .009), shape: randInt(3), tilt: rand(0, 6.28)
      });
    }
    if (confetti.length > 700) confetti.splice(0, confetti.length - 700);
  }
  function confettiRain(ms) { rainUntil = performance.now() + ms; }

  function updateConfetti(dt) {
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.vx *= .985; p.vy = p.vy * .985 + .22 * dt;
      p.tilt += .1 * dt;
      p.x += p.vx * dt + Math.sin(p.tilt) * .6;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0 || p.y > VH + 30) { confetti.splice(i, 1); continue; }
      fctx.save();
      fctx.globalAlpha = Math.min(1, p.life * 2);
      fctx.translate(p.x, p.y);
      fctx.rotate(p.rot);
      fctx.scale(1, Math.cos(p.tilt));
      fctx.fillStyle = p.c;
      if (p.shape === 1) { fctx.beginPath(); fctx.arc(0, 0, p.h, 0, 6.283); fctx.fill(); }
      else if (p.shape === 2) { fctx.beginPath(); fctx.moveTo(0, -p.w / 2); fctx.lineTo(p.w / 2, 0); fctx.lineTo(0, p.w / 2); fctx.lineTo(-p.w / 2, 0); fctx.fill(); }
      else { fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      fctx.restore();
    }
  }

  /* ---------- Sparks & fireworks ---------- */
  const sparks = [], rockets = [], flashes = [];
  let fireworksOn = false, nextRocket = 0;
  const PALETTES = [
    ['#fff3c4', '#ffd45a', '#f5c542'],
    ['#ffffff', '#ffe9a6', '#fff3c4'],
    ['#ffb347', '#ff8c1a', '#ffd45a'],
    ['#ffd45a', '#e0a82e', '#c8932a'],
    ['#ff4d79', '#ffd45a', '#fff3c4']
  ];

  function sparkBurst(x, y, n = 12) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, 6.283), sp = rand(1, 4);
      sparks.push({ x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: rand(.03, .05), color: pick(CONF_COLORS), size: rand(1, 2), g: .05, drag: .96 });
    }
  }

  function launchRocket(xPos) {
    const x = xPos !== undefined ? xPos : rand(VW * .1, VW * .9);
    const ty = rand(VH * .12, VH * .5);
    const g = .16;
    const vy = -Math.sqrt(2 * g * (VH - ty));
    rockets.push({ x, y: VH + 10, vx: rand(-.5, .5), vy, g, px: x, py: VH + 10 });
  }

  function explode(x, y) {
    const type = randInt(5);
    const palette = pick(PALETTES);
    flashes.push({ x, y, life: 1 });
    if (type === 4) {            // heart shape
      const n = 70;
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        sparks.push({ x, y, px: x, py: y, vx: hx * .26, vy: hy * .26, life: 1, decay: rand(.01, .014), color: pick(palette), size: 2, g: .02, drag: .985 });
      }
      return;
    }
    const n = type === 1 ? 60 : randInt(40) + 70;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + rand(-.05, .05);
      let sp;
      if (type === 1) sp = 5; else if (type === 2) sp = rand(2, 6.5); else sp = rand(1, 6.5);
      sparks.push({
        x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1,
        decay: type === 3 ? rand(.006, .011) : rand(.011, .02), color: pick(palette),
        size: rand(1.2, 2.4), g: type === 3 ? .06 : .035, drag: type === 2 ? .975 : .985
      });
    }
  }

  function updateFireworks(dt) {
    fctx.globalCompositeOperation = 'lighter';
    // rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.px = r.x; r.py = r.y;
      r.vy += r.g * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      fctx.strokeStyle = 'rgba(255,230,150,.9)'; fctx.lineWidth = 2.4; fctx.lineCap = 'round';
      fctx.beginPath(); fctx.moveTo(r.px, r.py); fctx.lineTo(r.x, r.y + 8); fctx.stroke();
      fctx.globalAlpha = .9; fctx.drawImage(glowSprite, r.x - 10, r.y - 10, 20, 20); fctx.globalAlpha = 1;
      if (r.vy >= -.5 || r.y < 30) { explode(r.x, r.y); rockets.splice(i, 1); }
    }
    // flashes
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.life -= .07 * dt;
      if (f.life <= 0) { flashes.splice(i, 1); continue; }
      const r = 30 + (1 - f.life) * 150;
      fctx.globalAlpha = f.life * .8;
      fctx.drawImage(glowSprite, f.x - r, f.y - r, r * 2, r * 2);
      fctx.globalAlpha = 1;
    }
    // sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.px = s.x; s.py = s.y;
      s.vx *= s.drag; s.vy = s.vy * s.drag + s.g * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.life -= s.decay * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      fctx.globalAlpha = Math.max(0, s.life);
      fctx.strokeStyle = s.color; fctx.lineWidth = s.size; fctx.lineCap = 'round';
      fctx.beginPath(); fctx.moveTo(s.px, s.py); fctx.lineTo(s.x, s.y); fctx.stroke();
      fctx.fillStyle = s.color; fctx.beginPath(); fctx.arc(s.x, s.y, s.size * .8, 0, 6.283); fctx.fill();
    }
    fctx.globalAlpha = 1;
    fctx.globalCompositeOperation = 'source-over';
    if (sparks.length > 900) sparks.splice(0, sparks.length - 900);
  }

  let lastFx = performance.now();
  function fxFrame(t) {
    const dt = Math.min(2.5, (t - lastFx) / 16.667);
    lastFx = t;
    drawBg();
    fctx.clearRect(0, 0, VW, VH);

    if (rainUntil > t) {
      for (let i = 0; i < 3; i++) {
        confetti.push({
          x: rand(0, VW), y: -12, vx: rand(-1.2, 1.2), vy: rand(1.5, 3.5),
          w: rand(5, 10), h: rand(3, 6), rot: rand(0, 6.28), vr: rand(-.2, .2),
          c: pick(CONF_COLORS), life: 1, decay: rand(.0025, .005), shape: randInt(3), tilt: rand(0, 6.28)
        });
      }
    }
    if (fireworksOn && t > nextRocket) { launchRocket(); nextRocket = t + rand(450, 1100); }

    updateConfetti(dt);
    updateFireworks(dt);
    requestAnimationFrame(fxFrame);
  }
  requestAnimationFrame(fxFrame);

  // tiny golden sparkle on every tap (except inside the game)
  document.addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('#game')) return;
    sparkBurst(e.clientX, e.clientY, 10);
  });

  /* ---------------------------------------------------------
     Navigation between pages
  --------------------------------------------------------- */
  const dots = $$('.dot');
  let current = 1;
  let locked = false;

  function updateStepper() {
    dots.forEach((d, i) => {
      d.classList.toggle('active', i + 1 === current);
      d.classList.toggle('done', i + 1 < current);
    });
  }

  function leave(n) {
    if (n === 2) stopWish();
    if (n === 4) Game.leave();
    if (n === 6) fireworksOn = false;
  }
  function enter(n) {
    if (n !== current) return;
    switch (n) {
      case 1: buildCalendar(); break;
      case 2: resetCake(); break;
      case 3: resetQuiz(); break;
      case 4: Game.enter(); break;
      case 5: resetLetter(); break;
      case 6: startFinale(); break;
    }
  }

  function goTo(n) {
    if (locked || n === current || n < 1 || n > 6) return;
    locked = true;
    setTimeout(() => { locked = false; }, 750);
    const prev = current;
    current = n;
    leave(prev);
    $('#page' + prev).classList.remove('active');
    const next = $('#page' + n);
    next.scrollTop = 0;
    next.classList.add('active');
    updateStepper();
    setTimeout(() => enter(n), 260);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-goto]');
    if (b) goTo(parseInt(b.dataset.goto, 10));
  });

  /* ---------------------------------------------------------
     PAGE 1 — Calendar (December 2009)
  --------------------------------------------------------- */
  function buildCalendar() {
    const grid = $('#calGrid');
    grid.innerHTML = '';
    const firstDow = new Date(2009, 11, 1).getDay();       // 0 = Sunday
    const total = new Date(2009, 12, 0).getDate();         // 31
    let idx = 0;
    for (let i = 0; i < firstDow; i++) {
      const e = document.createElement('div');
      e.className = 'day empty'; e.style.setProperty('--i', idx++);
      grid.appendChild(e);
    }
    for (let d = 1; d <= total; d++) {
      const cell = document.createElement('div');
      cell.className = 'day';
      cell.style.setProperty('--i', idx++);
      const dow = (firstDow + d - 1) % 7;
      if (dow === 0) cell.classList.add('sun');
      const num = document.createElement('span');
      num.textContent = d;
      cell.appendChild(num);
      if (d === 6) {
        cell.classList.add('special');
        cell.setAttribute('aria-label', '6 December - your birthday');
        const label = document.createElement('div');
        label.className = 'day-label';
        label.textContent = 'YOUR DAY ✨';
        cell.appendChild(label);
        cell.addEventListener('click', () => {
          const r = cell.getBoundingClientRect();
          confettiBurst(r.left + r.width / 2, r.top + r.height / 2, 60, Math.PI * 2, -Math.PI / 2, .8);
          vibrate(20);
        });
      }
      grid.appendChild(cell);
    }
  }

  /* ---------------------------------------------------------
     CAKE builder (used on page 2 and final page)
  --------------------------------------------------------- */
  function buildCake(root) {
    root.classList.remove('wind');
    root.innerHTML = `
      <div class="plate"></div>
      <div class="tier bottom"><i class="drips"></i><i class="pearls"></i><span>Faizan · 17</span></div>
      <div class="tier top"><i class="drips"></i><span>Happy Birthday</span></div>
      <div class="candles back"></div>
      <div class="candles front"></div>`;
    const front = $('.candles.front', root);
    const back = $('.candles.back', root);
    const list = [];
    const make = (row, i) => {
      const c = document.createElement('div');
      c.className = 'candle c' + (i % 3);
      c.setAttribute('aria-label', 'candle');
      c.innerHTML = '<i class="wick"></i><i class="flame"></i>';
      $('.flame', c).style.animationDelay = (-rand(0, .3)).toFixed(2) + 's';
      row.appendChild(c);
      list.push(c);
    };
    for (let i = 0; i < 9; i++) make(front, i);
    for (let i = 0; i < 8; i++) make(back, i + 1);
    return list;
  }

  /* ---------------------------------------------------------
     PAGE 2 — Blow the candles
  --------------------------------------------------------- */
  const cake1 = $('#cake1');
  const micBtn = $('#micBtn');
  const blowBtn = $('#blowBtn');
  const micNote = $('#micNote');
  const meter = $('#meter');
  const meterFill = $('#meterFill');
  const levelMsg = $('#levelMsg');
  const blowControls = $('#blowControls');
  const wishSub = $('#wishSub');

  let candles1 = [];
  let wishDone = false;
  let wishTimers = [];
  let micState = null;   // { stream, ctx, analyser, raf }

  const isLit = c => !c.classList.contains('out');
  const litCandles = () => candles1.filter(isLit);

  function resetCake() {
    stopWish();
    wishTimers.forEach(clearTimeout); wishTimers = [];
    candles1 = buildCake(cake1);
    wishDone = false;
    levelMsg.hidden = true;
    blowControls.hidden = false;
    meter.hidden = true;
    meterFill.style.width = '0%';
    micBtn.disabled = false;
    micBtn.textContent = '🎤 USE MY MIC';
    blowBtn.disabled = false;
    micNote.textContent = 'Tip: you can also tap any candle to blow it out.';
    wishSub.textContent = 'Close your eyes, take a deep breath and blow out all 17 candles ✨';
    candles1.forEach(c => c.addEventListener('click', () => blowCandle(c)));
  }

  function spawnSmoke(c) {
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('span');
      s.className = 'smoke';
      s.style.animationDelay = (i * .22) + 's';
      s.style.marginLeft = rand(-.4, .4) + 'em';
      c.appendChild(s);
      setTimeout(() => s.remove(), 3200);
    }
  }

  function blowCandle(c) {
    if (!isLit(c) || wishDone) return;
    c.classList.add('out');
    spawnSmoke(c);
    const r = c.getBoundingClientRect();
    sparkBurst(r.left + r.width / 2, r.top, 6);
    if (litCandles().length === 0) {
      wishDone = true;
      wishTimers.push(setTimeout(onWishComplete, 600));
    }
  }

  function blowSome(n) {
    shuffle(litCandles()).slice(0, n).forEach(blowCandle);
  }

  function blowAll() {
    if (wishDone) return;
    cake1.classList.add('wind');
    litCandles().forEach((c, i) => wishTimers.push(setTimeout(() => blowCandle(c), 120 + i * 75)));
    wishTimers.push(setTimeout(() => cake1.classList.remove('wind'), 1500));
    vibrate(40);
  }

  function onWishComplete() {
    if (current !== 2) return;
    stopMic();
    cake1.classList.remove('wind');
    blowControls.hidden = true;
    meter.hidden = true;
    micNote.textContent = '';
    wishSub.textContent = 'Your wish is on its way to the stars ✨';
    levelMsg.hidden = false;
    const r = cake1.getBoundingClientRect();
    confettiBurst(r.left + r.width / 2, r.top + r.height * .35, 150, Math.PI * 1.4, -Math.PI / 2, 1.15);
    confettiBurst(r.left + r.width * .1, r.top + r.height * .5, 70, Math.PI * .8, -Math.PI / 3, 1);
    confettiBurst(r.left + r.width * .9, r.top + r.height * .5, 70, Math.PI * .8, -Math.PI * 2 / 3, 1);
    confettiRain(3200);
    vibrate([60, 40, 60]);
  }

  /* ----- Microphone ----- */
  async function startMic() {
    if (wishDone || micState) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micNote.textContent = 'Microphone is not available here — tap the BLOW OUT button instead 💨';
      return;
    }
    micBtn.disabled = true;
    micNote.textContent = 'Allow microphone access, then blow into your phone or laptop…';
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      if (current !== 2 || wishDone) { stream.getTracks().forEach(t => t.stop()); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      if (ctx.state === 'suspended') await ctx.resume();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      micState = { stream, ctx, analyser, raf: 0 };
      meter.hidden = false;
      micBtn.textContent = '🎤 LISTENING… BLOW!';
      micNote.textContent = 'Blow steadily towards the microphone. 🌬️';
      runMic();
    } catch (err) {
      micBtn.disabled = false;
      micNote.textContent = 'Microphone permission was not given — no problem, tap BLOW OUT or tap the candles 💨';
    }
  }

  function runMic() {
    const st = micState;
    if (!st) return;
    const buf = new Uint8Array(st.analyser.fftSize);
    let base = 0, frames = 0, acc = 0;
    const tick = () => {
      if (micState !== st) return;
      st.analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) { const x = (buf[i] - 128) / 128; sum += x * x; }
      const rms = Math.sqrt(sum / buf.length);
      if (frames < 40) { base = (base * frames + rms) / (frames + 1); frames++; }
      const thr = Math.max(.07, base * 2.2 + .05);
      meterFill.style.width = Math.min(100, (rms / (thr * 1.7)) * 100) + '%';
      if (frames >= 40 && rms > thr) {
        acc += (rms - thr) * 0.9 + .03;
        cake1.classList.add('wind');
        while (acc >= 1) { blowSome(1); acc -= 1; }
      } else {
        acc = 0;
        cake1.classList.remove('wind');
      }
      st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);
  }

  function stopMic() {
    if (!micState) return;
    const st = micState;
    micState = null;
    cancelAnimationFrame(st.raf);
    try { st.stream.getTracks().forEach(t => t.stop()); } catch (e) { /* ignore */ }
    try { st.ctx.close(); } catch (e) { /* ignore */ }
  }

  function stopWish() {
    stopMic();
    wishTimers.forEach(clearTimeout); wishTimers = [];
  }

  micBtn.addEventListener('click', startMic);
  blowBtn.addEventListener('click', blowAll);

  /* ---------------------------------------------------------
     PAGE 3 — Funny questions
  --------------------------------------------------------- */
  const QUIZ = [
    {
      q: 'When are you treating your sister to pizza? 🍕',
      opts: ['10 December', '11 December', '12 December', '13 December'],
      replies: [
        '10 December?! So eager! Your sister has already circled the date and cleared her stomach. 🍕📅',
        '11 December? Perfect — the day after the party. Cheese-loving sister approves! 😋',
        '12 December? Okay, but the pizza size grows by one inch for every day of delay! 😂',
        '13 December? Bold move… but your sister\'s patience has an expiry date! Hurry up! ⏳🍕'
      ]
    },
    {
      q: 'Who is the biggest headache in your life? 🤕',
      opts: ['Your sister 😂', 'Your sister again 🤣', 'Obviously your sister!'],
      replies: [
        'Wow, you said it out loud! Brave… or just honest. 😂',
        'Same answer again — consistency is the key to success at Level 17! 🤣',
        'The wisdom of a 17-year-old! Nobody argues with facts. 😎'
      ]
    },
    {
      q: 'What gift does your sister deserve? 🎁',
      opts: ['Pizza 🍕', 'Shopping 🛍️', 'Unlimited treats 😂'],
      replies: [
        'Pizza! Great, because that is literally the plan. Extra cheese, no excuses! 🍕😋',
        'Shopping?! Your wallet just fainted. 🛍️😂 Let\'s start with pizza and negotiate later!',
        'Unlimited treats — THAT is how you honour a legend! Your sister approves this message. 😂🍫'
      ]
    }
  ];

  const quizCard = $('#quiz');
  const qBar = $('#quizBar');
  const qNext = $('#qNext');
  const qReply = $('#qReply');
  let qi = 0, answered = false;

  function resetQuiz() { qi = 0; renderQuestion(); }

  function renderQuestion() {
    const q = QUIZ[qi];
    answered = false;
    $('#qCount').textContent = `QUESTION ${qi + 1} / ${QUIZ.length}`;
    $('#qText').textContent = q.q;
    const box = $('#qOptions');
    box.innerHTML = '';
    q.opts.forEach((text, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.style.setProperty('--d', (i * 90 + 120) + 'ms');
      b.innerHTML = '<span class="key"></span><span class="txt"></span>';
      $('.key', b).textContent = 'ABCD'[i];
      $('.txt', b).textContent = text;
      b.addEventListener('click', () => chooseAnswer(i, b));
      box.appendChild(b);
    });
    qReply.classList.remove('show');
    qReply.textContent = '';
    qNext.disabled = true;
    qNext.textContent = qi === QUIZ.length - 1 ? "LET'S PLAY A GAME 🎮" : 'NEXT →';
    qBar.style.width = (qi / QUIZ.length * 100) + '%';
    quizCard.classList.remove('swap');
    void quizCard.offsetWidth;
    quizCard.classList.add('swap');
  }

  function chooseAnswer(i, btn) {
    if (answered) return;
    answered = true;
    $$('.opt', $('#qOptions')).forEach(o => o.classList.add('locked'));
    btn.classList.add('chosen');
    qReply.textContent = QUIZ[qi].replies[i];
    qReply.classList.remove('show');
    void qReply.offsetWidth;
    qReply.classList.add('show');
    qNext.disabled = false;
    qBar.style.width = ((qi + 1) / QUIZ.length * 100) + '%';
    const r = btn.getBoundingClientRect();
    confettiBurst(r.left + r.width / 2, r.top + r.height / 2, 40, Math.PI * 2, -Math.PI / 2, .7);
    vibrate(25);
  }

  qNext.addEventListener('click', () => {
    if (!answered) return;
    if (qi < QUIZ.length - 1) { qi++; renderQuestion(); }
    else goTo(4);
  });

  /* ---------------------------------------------------------
     PAGE 4 — Bubble shooter
  --------------------------------------------------------- */
  const Game = (() => {
    const canvas = $('#game');
    const ctx = canvas.getContext('2d');
    const GW = 360, GH = 520, R = 18, COLS = 10, ROWS = 15, LOSE_ROW = 13;
    const ROW_H = R * Math.sqrt(3);
    const SX = GW / 2, SY = GH - 46;
    const TARGET = 300, TIME = 60;
    const S = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = GW * S; canvas.height = GH * S;

    const COLORS = [
      { base: '#ffcf3f', light: '#fff2b0', dark: '#a8740a', glow: 'rgba(255,205,70,.85)' },                       // gold
      { base: '#1c1c1c', light: '#7a7a7a', dark: '#000000', glow: 'rgba(255,215,120,.55)', rim: '#e3b53a' },     // black
      { base: '#ff3d6e', light: '#ffc2d1', dark: '#8f0f35', glow: 'rgba(255,61,110,.75)' },                      // ruby
      { base: '#f4ead2', light: '#ffffff', dark: '#a69a7c', glow: 'rgba(255,248,225,.75)' },                     // pearl
      { base: '#35c6ff', light: '#d0f2ff', dark: '#0a6b94', glow: 'rgba(53,198,255,.75)' }                       // aqua
    ];
    const PAD = 12;
    const SPR = 2 * R + PAD * 2;
    const sprites = COLORS.map(col => {
      const c = document.createElement('canvas');
      c.width = c.height = Math.ceil(SPR * S);
      const g = c.getContext('2d');
      g.scale(S, S);
      const cx = SPR / 2, cy = SPR / 2;
      g.shadowColor = col.glow; g.shadowBlur = 9;
      const gr = g.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
      gr.addColorStop(0, col.light); gr.addColorStop(.35, col.base); gr.addColorStop(1, col.dark);
      g.fillStyle = gr;
      g.beginPath(); g.arc(cx, cy, R - 1.5, 0, Math.PI * 2); g.fill();
      g.shadowBlur = 0;
      g.lineWidth = 1.6; g.strokeStyle = col.rim || 'rgba(255,255,255,.35)'; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.55)';
      g.beginPath(); g.ellipse(cx - R * .35, cy - R * .4, R * .28, R * .16, -.6, 0, Math.PI * 2); g.fill();
      return c;
    });

    const scoreEl = $('#score'), timeEl = $('#time'), timeBox = $('#timeBox');
    const frame = $('#gameFrame'), ov = $('#gameOverlay');
    const ovTitle = $('#ovTitle'), ovText = $('#ovText'), ovIcon = $('#ovIcon');
    const startBtn = $('#startBtn'), againBtn = $('#againBtn'), nextBtn = $('#gameNext');
    $('#targetTxt').textContent = TARGET;

    let grid = [], shift = 0, state = 'idle', score = 0, tLeft = TIME;
    let cur = 0, nxt = 0, aim = -Math.PI / 2, proj = null, misses = 0, shake = 0;
    let pops = [], falls = [], floaters = [];
    let raf = 0, lastTs = 0;

    const isOdd = r => ((r + shift) & 1) === 1;
    const rowLen = r => (isOdd(r) ? COLS - 1 : COLS);
    const cellX = (r, c) => R + c * 2 * R + (isOdd(r) ? R : 0);
    const cellY = r => R + r * ROW_H;
    const valid = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < rowLen(r);

    function neighbors(r, c) {
      const d = isOdd(r)
        ? [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]]
        : [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]];
      const out = [];
      for (const [dr, dc] of d) if (valid(r + dr, c + dc)) out.push([r + dr, c + dc]);
      return out;
    }

    function colorsOnBoard() {
      const set = new Set();
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < rowLen(r); c++) if (grid[r][c] >= 0) set.add(grid[r][c]);
      return [...set];
    }
    function pickColor() {
      const list = colorsOnBoard();
      return list.length ? pick(list) : randInt(COLORS.length);
    }

    function newGame() {
      shift = 0;
      grid = Array.from({ length: ROWS }, () => Array(COLS).fill(-1));
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < rowLen(r); c++) {
          let col = randInt(COLORS.length);
          const left = c > 0 ? grid[r][c - 1] : -1;
          const up = r > 0 ? grid[r - 1][Math.min(c, rowLen(r - 1) - 1)] : -1;
          const x = Math.random();
          if (x < .4 && left >= 0) col = left;
          else if (x < .65 && up >= 0) col = up;
          grid[r][c] = col;
        }
      }
      score = 0; tLeft = TIME; misses = 0; proj = null; shake = 0;
      pops = []; falls = []; floaters = [];
      aim = -Math.PI / 2;
      cur = pickColor(); nxt = pickColor();
      updateHud();
    }

    function updateHud() {
      scoreEl.textContent = score;
      timeEl.textContent = Math.ceil(tLeft);
      timeBox.classList.toggle('danger', state === 'running' && tLeft <= 10);
    }

    function showOverlay(mode, title, text, icon) {
      ovTitle.textContent = title;
      ovText.textContent = text;
      ovIcon.textContent = icon;
      startBtn.hidden = mode !== 'start';
      againBtn.hidden = mode !== 'end';
      nextBtn.hidden = mode !== 'end';
      ov.classList.remove('hide');
    }

    function reset() {
      state = 'idle';
      frame.classList.remove('win');
      newGame();
      showOverlay('start', 'READY, FAIZAN?', `Aim and shoot to match 3 or more bubbles of the same colour. Reach ${TARGET} points in ${TIME} seconds!`, '🎯');
    }

    function start() {
      newGame();
      frame.classList.remove('win');
      state = 'running';
      ov.classList.add('hide');
      updateHud();
    }

    const WIN_MSGS = [
      'Bubble legend! You popped them faster than your sister finishes a pizza. 🍕😂',
      'Level 17 and already a pro gamer! Your sister demands a rematch (and pizza). 🎮🍕',
      'VICTORY! Now use that same energy to carry the pizza boxes. 😂'
    ];
    const LOSE_MSGS = [
      'Time\'s up! Even when you lose, the pizza debt to your sister remains. 🍕😂',
      'So close, champ! The bubbles won this round, but the pizza is still due. 🥲🍕',
      'Almost! Your sister says: practise more… and bring the pizza. 😂'
    ];

    function end(kind) {
      if (state !== 'running') return;
      state = 'over';
      proj = null;
      updateHud();
      if (kind === 'win') {
        frame.classList.add('win');
        showOverlay('end', 'YOU WIN! 🏆', `Score: ${score}. ${pick(WIN_MSGS)}`, '🏆');
        const r = frame.getBoundingClientRect();
        confettiBurst(r.left + r.width / 2, r.top + r.height / 2, 160, Math.PI * 2, -Math.PI / 2, 1.2);
        confettiRain(3500);
        vibrate([60, 40, 60, 40, 120]);
      } else if (kind === 'bottom') {
        showOverlay('end', 'OH NO! 😅', `The bubbles reached the bottom! Score: ${score}. Even they wanted a slice of pizza. 🍕`, '🫧');
      } else {
        showOverlay('end', "TIME'S UP! ⏰", `Score: ${score}. ${pick(LOSE_MSGS)}`, '⏰');
      }
    }

    /* ----- shooting ----- */
    function shoot() {
      if (state !== 'running' || proj) return;
      proj = { x: SX, y: SY, vx: Math.cos(aim), vy: Math.sin(aim), color: cur };
      cur = nxt;
      nxt = pickColor();
    }

    function hitsAt(x, y) {
      const lim = (2 * R * .88) * (2 * R * .88);
      for (let r = 0; r < ROWS; r++) {
        if (Math.abs(cellY(r) - y) > 2 * R) continue;
        for (let c = 0; c < rowLen(r); c++) {
          if (grid[r][c] < 0) continue;
          const dx = cellX(r, c) - x, dy = cellY(r) - y;
          if (dx * dx + dy * dy < lim) return true;
        }
      }
      return false;
    }

    function stepProj(dt) {
      let remaining = 13 * dt;
      while (remaining > 0 && proj) {
        const s = Math.min(5, remaining);
        remaining -= s;
        proj.x += proj.vx * s; proj.y += proj.vy * s;
        if (proj.x < R) { proj.x = R; proj.vx = Math.abs(proj.vx); }
        else if (proj.x > GW - R) { proj.x = GW - R; proj.vx = -Math.abs(proj.vx); }
        if (proj.y <= R || hitsAt(proj.x, proj.y)) { land(); break; }
      }
    }

    function land() {
      const p = proj;
      proj = null;
      let best = null, bd = Infinity;
      for (let r = 0; r < ROWS; r++) {
        if (Math.abs(cellY(r) - p.y) > 3 * R) continue;
        for (let c = 0; c < rowLen(r); c++) {
          if (grid[r][c] >= 0) continue;
          if (r !== 0 && !neighbors(r, c).some(([a, b]) => grid[a][b] >= 0)) continue;
          const dx = cellX(r, c) - p.x, dy = cellY(r) - p.y;
          const d = dx * dx + dy * dy;
          if (d < bd) { bd = d; best = [r, c]; }
        }
      }
      if (!best) return;
      const [r, c] = best;
      grid[r][c] = p.color;

      const group = flood(r, c);
      if (group.length >= 3) {
        group.forEach(([a, b]) => { spawnPop(cellX(a, b), cellY(a), grid[a][b]); grid[a][b] = -1; });
        let gain = group.length * 10;
        const loose = floating();
        loose.forEach(([a, b]) => {
          falls.push({ x: cellX(a, b), y: cellY(a), vx: rand(-1.5, 1.5), vy: rand(-2, 0), color: grid[a][b] });
          grid[a][b] = -1;
        });
        gain += loose.length * 20;
        score += gain;
        floaters.push({ x: cellX(r, c), y: cellY(r), text: '+' + gain, life: 1 });
        misses = 0;
        shake = 4;
        vibrate(15);
      } else {
        misses++;
        if (misses >= 6) { addRow(); misses = 0; }
      }
      if (!colorsOnBoard().includes(cur)) cur = pickColor();
      if (!colorsOnBoard().includes(nxt)) nxt = pickColor();
      updateHud();

      if (score >= TARGET || colorsOnBoard().length === 0) { end('win'); return; }
      for (let rr = LOSE_ROW; rr < ROWS; rr++) {
        for (let cc = 0; cc < rowLen(rr); cc++) if (grid[rr][cc] >= 0) { end('bottom'); return; }
      }
    }

    function flood(r, c) {
      const color = grid[r][c];
      const seen = new Set([r * COLS + c]);
      const out = [], stack = [[r, c]];
      while (stack.length) {
        const [a, b] = stack.pop();
        out.push([a, b]);
        for (const [na, nb] of neighbors(a, b)) {
          const key = na * COLS + nb;
          if (!seen.has(key) && grid[na][nb] === color) { seen.add(key); stack.push([na, nb]); }
        }
      }
      return out;
    }

    function floating() {
      const seen = new Set();
      const stack = [];
      for (let c = 0; c < rowLen(0); c++) if (grid[0][c] >= 0) { seen.add(c); stack.push([0, c]); }
      while (stack.length) {
        const [a, b] = stack.pop();
        for (const [na, nb] of neighbors(a, b)) {
          const key = na * COLS + nb;
          if (!seen.has(key) && grid[na][nb] >= 0) { seen.add(key); stack.push([na, nb]); }
        }
      }
      const out = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < rowLen(r); c++) {
        if (grid[r][c] >= 0 && !seen.has(r * COLS + c)) out.push([r, c]);
      }
      return out;
    }

    function addRow() {
      const palette = colorsOnBoard();
      shift = 1 - shift;
      const row = Array(COLS).fill(-1);
      for (let c = 0; c < rowLen(0); c++) row[c] = palette.length ? pick(palette) : randInt(COLORS.length);
      grid.unshift(row);
      grid.pop();
      shake = 8;
    }

    function spawnPop(x, y, color) {
      for (let i = 0; i < 7; i++) {
        const a = rand(0, 6.283), sp = rand(1.5, 5);
        pops.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 1, color });
      }
    }

    /* ----- drawing ----- */
    function drawBubble(x, y, i, alpha = 1, scale = 1) {
      const d = SPR * scale;
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprites[i], x - d / 2, y - d / 2, d, d);
      ctx.globalAlpha = 1;
    }

    function drawGuide() {
      if (state !== 'running' || proj) return;
      let x = SX, y = SY, vx = Math.cos(aim), vy = Math.sin(aim), travelled = 0, n = 0;
      ctx.fillStyle = 'rgba(255,224,130,.95)';
      while (travelled < 480) {
        x += vx * 7; y += vy * 7; travelled += 7;
        if (x < R) { x = R; vx = -vx; } else if (x > GW - R) { x = GW - R; vx = -vx; }
        if (y <= R || hitsAt(x, y)) break;
        if (++n % 2 === 0) {
          ctx.globalAlpha = Math.max(.15, 1 - travelled / 520);
          ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    function drawShooter() {
      // base
      const g = ctx.createRadialGradient(SX, SY + 14, 6, SX, SY + 14, 50);
      g.addColorStop(0, '#ffe9a6'); g.addColorStop(.55, '#c8932a'); g.addColorStop(1, '#4a3306');
      ctx.save();
      ctx.shadowColor = 'rgba(245,197,66,.7)'; ctx.shadowBlur = 16;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(SX, SY + 16, 42, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // barrel
      ctx.save();
      ctx.translate(SX, SY);
      ctx.rotate(aim + Math.PI / 2);
      const bg = ctx.createLinearGradient(-8, 0, 8, 0);
      bg.addColorStop(0, '#8a6411'); bg.addColorStop(.5, '#fff1b8'); bg.addColorStop(1, '#8a6411');
      ctx.fillStyle = bg;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-8, -46, 16, 40, 6); else ctx.rect(-8, -46, 16, 40);
      ctx.fill();
      ctx.restore();
      // current bubble
      if (!proj) drawBubble(SX, SY, cur);
      // next bubble
      drawBubble(GW - 42, GH - 34, nxt, 1, .72);
      ctx.fillStyle = 'rgba(255,228,154,.85)';
      ctx.font = '700 9px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillText('NEXT', GW - 42, GH - 8);
    }

    function render() {
      ctx.setTransform(S, 0, 0, S, 0, 0);
      ctx.clearRect(0, 0, GW, GH);
      ctx.save();
      if (shake > 0) ctx.translate(rand(-shake, shake) * .5, rand(-shake, shake) * .5);

      // lose line
      const ly = cellY(LOSE_ROW) - R;
      ctx.strokeStyle = 'rgba(245,197,66,.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(GW, ly); ctx.stroke(); ctx.setLineDash([]);

      for (let r = 0; r < ROWS; r++) for (let c = 0; c < rowLen(r); c++) {
        if (grid[r][c] >= 0) drawBubble(cellX(r, c), cellY(r), grid[r][c]);
      }
      falls.forEach(f => drawBubble(f.x, f.y, f.color, Math.max(0, 1 - f.y / (GH + 60)) + .2));
      pops.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = COLORS[p.color].light;
        ctx.shadowColor = COLORS[p.color].glow; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3 * p.life + .8, 0, 6.283); ctx.fill();
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      });
      floaters.forEach(f => {
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.fillStyle = '#ffe49a';
        ctx.font = '900 18px Cinzel, serif'; ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(245,197,66,.9)'; ctx.shadowBlur = 8;
        ctx.fillText(f.text, f.x, f.y);
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      });
      if (proj) drawBubble(proj.x, proj.y, proj.color);
      drawGuide();
      drawShooter();
      ctx.restore();
    }

    /* ----- loop ----- */
    function update(dt) {
      if (state === 'running') {
        tLeft -= (dt * 16.667) / 1000;
        if (tLeft <= 0) { tLeft = 0; updateHud(); end('time'); }
        else { updateHud(); if (proj) stepProj(dt); }
      }
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        p.vy += .15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= .035 * dt;
        if (p.life <= 0) pops.splice(i, 1);
      }
      for (let i = falls.length - 1; i >= 0; i--) {
        const f = falls[i];
        f.vy += .5 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
        if (f.y > GH + 40) falls.splice(i, 1);
      }
      for (let i = floaters.length - 1; i >= 0; i--) {
        const f = floaters[i];
        f.y -= .8 * dt; f.life -= .02 * dt;
        if (f.life <= 0) floaters.splice(i, 1);
      }
      if (shake > 0) shake = Math.max(0, shake - .5 * dt);
    }

    function loop(ts) {
      const dt = Math.min((ts - lastTs) / 16.667, 3);
      lastTs = ts;
      update(dt);
      render();
      raf = requestAnimationFrame(loop);
    }

    /* ----- input: mouse + touch via pointer events ----- */
    function toCanvas(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * GW / r.width, y: (e.clientY - r.top) * GH / r.height };
    }
    function setAim(e) {
      const p = toCanvas(e);
      const dx = p.x - SX, dy = p.y - SY;
      let a;
      if (dy > -8) a = dx < 0 ? -Math.PI + .16 : -.16;
      else a = Math.max(-Math.PI + .16, Math.min(-.16, Math.atan2(dy, dx)));
      aim = a;
    }
    canvas.addEventListener('pointerdown', e => { e.preventDefault(); setAim(e); try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } });
    canvas.addEventListener('pointermove', setAim);
    canvas.addEventListener('pointerup', e => { setAim(e); shoot(); });
    canvas.addEventListener('contextmenu', e => e.preventDefault());

    startBtn.addEventListener('click', start);
    againBtn.addEventListener('click', start);
    nextBtn.addEventListener('click', () => goTo(5));
    $('#skipGame').addEventListener('click', () => goTo(5));

    return {
      enter() {
        reset();
        cancelAnimationFrame(raf);
        lastTs = performance.now();
        raf = requestAnimationFrame(loop);
      },
      leave() {
        cancelAnimationFrame(raf);
        raf = 0;
        state = 'idle';
      }
    };
  })();

  /* ---------------------------------------------------------
     PAGE 5 — Secret letter
  --------------------------------------------------------- */
  const envStage = $('#envStage');
  const envelope = $('#envelope');
  const openBtn = $('#openBtn');
  const letter = $('#letter');
  const letterNext = $('#letterNext');
  let letterTimers = [];

  function resetLetter() {
    letterTimers.forEach(clearTimeout); letterTimers = [];
    envStage.classList.remove('gone');
    envelope.classList.remove('open');
    letter.hidden = true;
    letter.classList.remove('show');
    openBtn.hidden = false;
    openBtn.disabled = false;
    letterNext.hidden = true;
  }

  openBtn.addEventListener('click', () => {
    if (openBtn.disabled) return;
    openBtn.disabled = true;
    envelope.classList.add('open');
    const r = $('#seal').getBoundingClientRect();
    sparkBurst(r.left + r.width / 2, r.top + r.height / 2, 30);
    vibrate(30);

    const lines = $$('.l-line', letter);
    lines.forEach((l, i) => { l.style.animationDelay = (i * 0.8 + 0.4) + 's'; });

    letterTimers.push(setTimeout(() => {
      envStage.classList.add('gone');
      openBtn.hidden = true;
    }, 2300));
    letterTimers.push(setTimeout(() => {
      letter.hidden = false;
      letter.classList.remove('show');
      void letter.offsetWidth;
      letter.classList.add('show');
      $('#page5').scrollTo({ top: 0, behavior: 'smooth' });
      confettiBurst(VW / 2, VH * .4, 90, Math.PI * 2, -Math.PI / 2, .9);
    }, 3000));
    letterTimers.push(setTimeout(() => {
      letterNext.hidden = false;
      letterNext.style.animation = 'fadeUp .7s ease both';
    }, 3000 + lines.length * 800 + 900));
  });

  /* ---------------------------------------------------------
     FINAL PAGE — The grand surprise
  --------------------------------------------------------- */
  const cake2 = $('#cake2');
  let finaleBuilt = false;

  function buildDecor() {
    // bunting flags
    const bunting = $('#bunting');
    bunting.innerHTML = '';
    const flags = VW < 520 ? 12 : 22;
    for (let i = 0; i < flags; i++) {
      const f = document.createElement('i');
      f.className = 'flag';
      f.style.animationDelay = (-rand(0, 2.4)).toFixed(2) + 's';
      bunting.appendChild(f);
    }
    // floating balloons
    const wrap = $('#balloons');
    wrap.innerHTML = '';
    const kinds = ['g1', 'g2', 'g3', 'k', 'g1', 'k'];
    const count = VW < 520 ? 12 : 20;
    for (let i = 0; i < count; i++) {
      const b = document.createElement('div');
      b.className = 'balloon ' + pick(kinds);
      b.style.left = rand(1, 94) + '%';
      b.style.setProperty('--s', rand(42, 76).toFixed(0) + 'px');
      b.style.setProperty('--dur', rand(10, 19).toFixed(1) + 's');
      b.style.setProperty('--delay', (-rand(0, 18)).toFixed(1) + 's');
      b.style.setProperty('--sway', rand(-40, 40).toFixed(0) + 'px');
      wrap.appendChild(b);
    }
    finaleBuilt = true;
  }

  function startFinale() {
    buildCake(cake2);
    if (!finaleBuilt) buildDecor();
    fireworksOn = true;
    nextRocket = performance.now() + 300;
    celebrate(false);
  }

  function celebrate(again) {
    confettiRain(again ? 5000 : 4200);
    confettiBurst(VW * .2, VH * .75, 90, Math.PI * .9, -Math.PI * .4, 1.3);
    confettiBurst(VW * .8, VH * .75, 90, Math.PI * .9, -Math.PI * .6, 1.3);
    confettiBurst(VW * .5, VH * .55, 110, Math.PI * 2, -Math.PI / 2, 1.1);
    const volley = again ? 9 : 5;
    for (let i = 0; i < volley; i++) setTimeout(() => { if (current === 6) launchRocket(); }, i * 260);
    const mega = $('#mega'), crownWrap = $('.crown-wrap');
    mega.classList.remove('pulse'); crownWrap.classList.remove('pulse');
    void mega.offsetWidth;
    mega.classList.add('pulse'); crownWrap.classList.add('pulse');
    vibrate([50, 30, 50, 30, 90]);
  }

  $('#againCelebrate').addEventListener('click', () => celebrate(true));
  $('#restartAll').addEventListener('click', () => goTo(1));

  /* ---------------------------------------------------------
     Boot
  --------------------------------------------------------- */
  updateStepper();
  buildCalendar();
})();