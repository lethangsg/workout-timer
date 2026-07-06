(function () {
  'use strict';

  // ==========================================
  // I18N
  // ==========================================
  const LANG = {
    en: {
      exercise: 'Exercise', rest: 'Rest', rounds: 'Rounds', warmup: 'Warm-up',
      start: 'START WORKOUT', getReady: 'GET READY', done: 'DONE',
      workoutComplete: 'Workout Complete!', greatJob: 'Great job! You crushed it.',
      estCal: 'Est. Cal', time: 'Time', restart: 'RESTART WORKOUT',
      backHome: 'Back to Home', settings: 'Settings', sound: 'Sound Effects',
      vibration: 'Vibration', countdown: 'Countdown Beep (3-2-1)',
      voice: 'Voice Countdown', language: 'Language', install: 'Install on phone',
      installHint: 'Open browser > Menu > Add to Home Screen',
      addExercise: '+ Add Exercise', exerciseName: 'Exercise',
      voiceGo: 'Go!', voiceRest: 'Rest', voiceReady: 'Get ready',
      voiceRound: 'Round', voiceOf: 'of', voiceDone: 'Workout complete!',
      voiceNext: 'Next', voiceCountdown: 'Voice from',
      voiceExName: 'Read exercise name',
      countDown: 'Countdown', countUp: 'Count up', countDir: 'Count direction',
    },
    vi: {
      exercise: 'Tap', rest: 'Nghi', rounds: 'Vong', warmup: 'Khoi dong',
      start: 'BAT DAU TAP', getReady: 'CHUAN BI', done: 'HOAN THANH',
      workoutComplete: 'Hoan thanh!', greatJob: 'Tuyet voi! Ban da lam rat tot.',
      estCal: 'Calo', time: 'Thoi gian', restart: 'TAP LAI',
      backHome: 'Ve trang chinh', settings: 'Cài đặt', sound: 'Âm thanh',
      vibration: 'Rung', countdown: 'Đếm ngược (3-2-1)',
      voice: 'Đếm bằng giọng nói', language: 'Ngon ngu', install: 'Cài lên phone',
      installHint: 'Mở trình duyệt > Menu > Thêm vào màn hình chính',
      addExercise: '+ Thêm bài tập', exerciseName: 'Bai tap',
      voiceGo: 'Bat dau!', voiceRest: 'Nghi', voiceReady: 'Chuan bi',
      voiceRound: 'Vong', voiceOf: 'tren', voiceDone: 'Hoan thanh!',
      voiceNext: 'Tiep theo', voiceCountdown: 'Đếm từ',
      voiceExName: 'Đọc tên bài tập',
      countDown: 'Đếm ngược', countUp: 'Đếm tới', countDir: 'Chiều đếm',
    }
  };

  function t(key) { return LANG[state.language]?.[key] || LANG.en[key] || key; }

  // ==========================================
  // PRESETS
  // ==========================================
  const PRESETS = {
    hiit: { name:'HIIT', exercises:[{name:'Exercise',duration:30}], restTime:10, warmup:10, repeat:8 },
    tabata: { name:'Tabata', exercises:[{name:'Exercise',duration:20}], restTime:10, warmup:10, repeat:8 },
    emom: { name:'EMOM', exercises:[{name:'Exercise',duration:60}], restTime:0, warmup:5, repeat:10 },
    custom: { name:'Custom', exercises:[{name:'Exercise',duration:45}], restTime:15, warmup:10, repeat:1 },
  };

  // ==========================================
  // STATE
  // ==========================================
  const state = {
    language: 'en',
    exercises: [{name:'Exercise', duration:30}],
    restTime: 10,
    warmup: 10,
    currentPreset: 'hiit',
    // Timer
    currentExIndex: 0,
    repeatIndex: 0,
    repeatCount: 8,
    currentPhase: 'warmup',
    timeRemaining: 0,
    totalPhaseTime: 0,
    isRunning: false,
    isPaused: false,
    timerId: null,
    startTimestamp: null,
    lastSpokenSec: -1,
    // Settings
    soundEnabled: true,
    vibrationEnabled: true,
    countdownBeep: true,
    voiceEnabled: true,
    voiceExNameEnabled: true,
    voiceCountdownStart: 10,
    countUpEnabled: false,
    audioCtx: null,
  };

  // ==========================================
  // DOM
  // ==========================================
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  let DOM = {};

  function cacheDom() {
    DOM = {
      screens: { home:$('#screen-home'), timer:$('#screen-timer'), complete:$('#screen-complete'), settings:$('#screen-settings') },
      presetCards: $$('.preset-card'),
      configRest: $('#config-rest'), configWarmup: $('#config-warmup'),
      startBtn: $('#btn-start'), settingsBtn: $('#btn-settings'),
      langBtn: $('#btn-lang'),
      exerciseList: $('#exercise-list'), addExBtn: $('#btn-add-exercise'),
      timerWorkoutName: $('#timer-workout-name'), timerExName: $('#timer-ex-name'),
      phaseLabel: $('#phase-label'),
      timerRingProgress: $('#timer-ring-progress'),
      timerCountdown: $('#timer-countdown'), timerTotal: $('#timer-total'),
      roundCounter: $('#round-counter'),
      btnPlayPause: $('#btn-play-pause'), btnReset: $('#btn-reset'),
      btnSkip: $('#btn-skip'), btnBack: $('#btn-back'),
      statRounds: $('#stat-rounds'), statTime: $('#stat-time'), statCalories: $('#stat-calories'),
      btnRestart: $('#btn-restart'), btnHome: $('#btn-home'),
      toggleSound: $('#toggle-sound'), toggleVibration: $('#toggle-vibration'),
      toggleCountdown: $('#toggle-countdown'), toggleVoice: $('#toggle-voice'),
      toggleVoiceExName: $('#toggle-voice-exname'),
      countDirBtn: $('#btn-count-dir'),
      countDirLabel: $('#count-dir-label'),
      voiceCountdownVal: $('#voice-countdown-val'),
      settingsBack: $('#settings-back'),
    };
  }

  const RING_RADIUS = 125;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  // ==========================================
  // INIT
  // ==========================================
  function init() {
    cacheDom();
    loadSettings();
    setupRing();
    bindEvents();
    applyPreset('hiit');
    showScreen('home');
    updateLangUI();
  }

  // ==========================================
  // LANGUAGE
  // ==========================================
  function toggleLanguage() {
    state.language = state.language === 'en' ? 'vi' : 'en';
    updateLangUI();
    saveSettings();
  }

  function updateLangUI() {
    DOM.langBtn.textContent = state.language === 'en' ? 'EN' : 'VI';
    // Update static text elements
    $$('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      el.textContent = t(key);
    });
  }

  // ==========================================
  // SCREENS
  // ==========================================
  function showScreen(name) {
    Object.values(DOM.screens).forEach(s => s.classList.remove('active'));
    DOM.screens[name].classList.add('active');
    if (name === 'timer') requestWakeLock(); else releaseWakeLock();
  }

  let wakeLock = null;
  async function requestWakeLock() {
    try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch(e) {}
  }
  function releaseWakeLock() { if (wakeLock) { wakeLock.release(); wakeLock = null; } }

  // ==========================================
  // PRESETS & CONFIG
  // ==========================================
  function applyPreset(key) {
    const p = PRESETS[key];
    state.currentPreset = key;
    state.restTime = p.restTime;
    state.warmup = p.warmup;
    state.repeatCount = p.repeat;
    if (key !== 'custom') {
      state.exercises = p.exercises.map(e => ({...e}));
    }
    renderExerciseList();
    updateConfigDisplay();
    highlightPreset(key);
  }

  function highlightPreset(key) {
    DOM.presetCards.forEach(c => {
      const active = c.dataset.preset === key;
      c.style.borderColor = active ? 'var(--border-active)' : 'var(--border-subtle)';
      c.style.background = active ? 'var(--bg-card-hover)' : 'var(--bg-card)';
    });
  }

  function updateConfigDisplay() {
    DOM.configRest.textContent = fmtShort(state.restTime);
    DOM.configWarmup.textContent = fmtShort(state.warmup);
  }

  function adjustConfig(field, delta) {
    const lim = { restTime:{min:0,max:120,step:1}, warmup:{min:0,max:60,step:1} };
    const l = lim[field]; if (!l) return;
    state[field] = Math.max(l.min, Math.min(l.max, state[field] + delta * l.step));
    state.currentPreset = 'custom';
    highlightPreset('custom');
    updateConfigDisplay();
  }

  // ==========================================
  // EXERCISE LIST BUILDER
  // ==========================================
  function renderExerciseList() {
    const list = DOM.exerciseList;
    list.innerHTML = '';
    state.exercises.forEach((ex, i) => {
      const row = document.createElement('div');
      row.className = 'ex-row';
      row.innerHTML = `
        <span class="ex-row__num">${i+1}</span>
        <input class="ex-row__name" type="text" value="${ex.name}" data-idx="${i}" maxlength="20">
        <div class="ex-row__dur">
          <button class="config-btn ex-dur-btn" data-idx="${i}" data-delta="-1">-</button>
          <span class="ex-row__time">${fmtShort(ex.duration)}</span>
          <button class="config-btn ex-dur-btn" data-idx="${i}" data-delta="1">+</button>
        </div>
        <button class="ex-row__del" data-idx="${i}">&times;</button>`;
      list.appendChild(row);
    });
    bindExerciseEvents();
  }

  function bindExerciseEvents() {
    $$('.ex-row__name').forEach(inp => {
      inp.addEventListener('input', e => {
        state.exercises[+e.target.dataset.idx].name = e.target.value;
        state.currentPreset = 'custom'; highlightPreset('custom');
      });
    });
    $$('.ex-dur-btn').forEach(btn => {
      const handler = () => {
        const i = +btn.dataset.idx, d = +btn.dataset.delta;
        state.exercises[i].duration = Math.max(1, Math.min(600, state.exercises[i].duration + d));
        btn.closest('.ex-row__dur').querySelector('.ex-row__time').textContent = fmtShort(state.exercises[i].duration);
        state.currentPreset = 'custom'; highlightPreset('custom');
      };
      // Long press support
      let holdTimer = null, holdInterval = null;
      const start = () => { handler(); holdTimer = setTimeout(() => { holdInterval = setInterval(handler, 80); }, 400); };
      const stop = () => { clearTimeout(holdTimer); clearInterval(holdInterval); };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
    });
    $$('.ex-row__del').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.exercises.length <= 1) return;
        state.exercises.splice(+btn.dataset.idx, 1);
        state.currentPreset = 'custom'; highlightPreset('custom');
        renderExerciseList();
      });
    });
  }

  function addExercise() {
    state.exercises.push({ name: t('exerciseName') + ' ' + (state.exercises.length+1), duration: 30 });
    state.currentPreset = 'custom'; highlightPreset('custom');
    renderExerciseList();
  }

  // ==========================================
  // TIMER ENGINE
  // ==========================================
  function getTotalRounds() {
    return state.exercises.length * (state.currentPreset !== 'custom' ? state.repeatCount : 1);
  }

  function getExForRound(roundIdx) {
    return state.exercises[roundIdx % state.exercises.length];
  }

  function startWorkout() {
    state.currentExIndex = 0;
    state.repeatIndex = 0;
    state.isRunning = true;
    state.isPaused = false;
    state.lastSpokenSec = -1;

    showScreen('timer');
    const name = PRESETS[state.currentPreset]?.name || 'Custom';
    DOM.timerWorkoutName.textContent = name.toUpperCase();
    updateRoundDots();

    if (state.warmup > 0) {
      startPhase('warmup', state.warmup);
    } else {
      startExercisePhase();
    }
  }

  function startExercisePhase() {
    const ex = getCurrentExercise();
    startPhase('exercise', ex.duration);
  }

  function getCurrentExercise() {
    return state.exercises[state.currentExIndex % state.exercises.length];
  }

  function getCurrentRoundNum() {
    if (state.currentPreset !== 'custom') {
      return state.repeatIndex * state.exercises.length + state.currentExIndex + 1;
    }
    return state.currentExIndex + 1;
  }

  function startPhase(phase, duration) {
    state.currentPhase = phase;
    state.timeRemaining = duration;
    state.totalPhaseTime = duration;
    state.startTimestamp = Date.now();
    state.lastSpokenSec = -1;

    updatePhaseUI();
    updateTimerDisplay();
    updateRingProgress();

    // Voice announce phase
    if (phase === 'warmup') speak(t('voiceReady'));
    else if (phase === 'exercise') {
      const ex = getCurrentExercise();
      const rnd = getCurrentRoundNum();
      const total = getTotalRounds();
      let msg = `${t('voiceRound')} ${rnd} ${t('voiceOf')} ${total}.`;
      if (state.voiceExNameEnabled) msg += ` ${ex.name}.`;
      msg += ` ${t('voiceGo')}`;
      speak(msg);
    }
    else if (phase === 'rest') speak(t('voiceRest'));

    if (!state.isPaused) {
      clearInterval(state.timerId);
      state.timerId = setInterval(tick, 100);
    }
  }

  function tick() {
    if (state.isPaused || !state.isRunning) return;
    const elapsed = (Date.now() - state.startTimestamp) / 1000;
    state.timeRemaining = Math.max(0, state.totalPhaseTime - elapsed);

    updateTimerDisplay();
    updateRingProgress();

    const vcs = state.voiceCountdownStart;
    if (state.countUpEnabled) {
      // Count-up voice: speak elapsed seconds 1, 2, 3... up to vcs
      const elapsedSec = Math.floor(elapsed);
      if (elapsedSec !== state.lastSpokenSec && elapsedSec >= 1 && elapsedSec <= vcs && elapsed > 0.5) {
        state.lastSpokenSec = elapsedSec;
        speak(String(elapsedSec));
        if (state.countdownBeep && elapsedSec >= vcs - 2) { playBeep(800, 100); vibrate(50); }
      }
    } else {
      // Count-down voice: speak remaining seconds vcs, vcs-1, ... 1
      const sec = Math.ceil(state.timeRemaining);
      if (sec !== state.lastSpokenSec && sec <= vcs && sec > 0 && state.timeRemaining < state.totalPhaseTime - 0.5) {
        state.lastSpokenSec = sec;
        speak(String(sec));
        if (state.countdownBeep && sec <= 3) { playBeep(800, 100); vibrate(50); }
      }
    }

    if (state.timeRemaining <= 3) DOM.timerCountdown.classList.add('warning');
    else DOM.timerCountdown.classList.remove('warning');

    if (state.timeRemaining <= 0) onPhaseComplete();
  }

  function onPhaseComplete() {
    clearInterval(state.timerId);
    DOM.timerCountdown.classList.remove('warning');
    playBeep(1200, 300);
    vibrate([100, 50, 100]);

    if (state.currentPhase === 'warmup') {
      startExercisePhase();
    } else if (state.currentPhase === 'exercise') {
      if (state.restTime > 0 && !isLastRound()) {
        startPhase('rest', state.restTime);
      } else {
        advanceRound();
      }
    } else if (state.currentPhase === 'rest') {
      advanceRound();
    }
  }

  function isLastRound() {
    if (state.currentPreset !== 'custom') {
      return state.currentExIndex >= state.exercises.length - 1 &&
             state.repeatIndex >= state.repeatCount - 1;
    }
    return state.currentExIndex >= state.exercises.length - 1;
  }

  function advanceRound() {
    if (state.currentPreset !== 'custom') {
      state.currentExIndex++;
      if (state.currentExIndex >= state.exercises.length) {
        state.currentExIndex = 0;
        state.repeatIndex++;
        if (state.repeatIndex >= state.repeatCount) { workoutComplete(); return; }
      }
    } else {
      state.currentExIndex++;
      if (state.currentExIndex >= state.exercises.length) { workoutComplete(); return; }
    }
    updateRoundDots();
    startExercisePhase();
  }

  function workoutComplete() {
    state.isRunning = false;
    clearInterval(state.timerId);
    playBeep(1500, 500);
    vibrate([200, 100, 200, 100, 200]);
    speak(t('voiceDone'));

    let totalTime = state.warmup, exTime = 0;
    const rounds = getTotalRounds();
    for (let i = 0; i < rounds; i++) {
      const d = state.exercises[i % state.exercises.length].duration;
      totalTime += d + (i < rounds - 1 ? state.restTime : 0);
      exTime += d;
    }

    DOM.statRounds.textContent = rounds;
    DOM.statTime.textContent = fmtLong(totalTime);
    DOM.statCalories.textContent = '~' + Math.round(exTime * 0.15);
    showScreen('complete');
  }

  function togglePause() {
    if (!state.isRunning) return;
    if (state.isPaused) {
      state.isPaused = false;
      state.startTimestamp = Date.now() - (state.totalPhaseTime - state.timeRemaining) * 1000;
      state.timerId = setInterval(tick, 100);
      DOM.btnPlayPause.innerHTML = '&#9208;';
      DOM.btnPlayPause.classList.remove('paused');
    } else {
      state.isPaused = true;
      clearInterval(state.timerId);
      DOM.btnPlayPause.innerHTML = '&#9654;';
      DOM.btnPlayPause.classList.add('paused');
    }
  }

  function resetWorkout() {
    state.isRunning = false; state.isPaused = false;
    clearInterval(state.timerId);
    window.speechSynthesis?.cancel();
    DOM.timerCountdown.classList.remove('warning');
    showScreen('home');
  }

  function skipPhase() {
    if (!state.isRunning) return;
    clearInterval(state.timerId);
    window.speechSynthesis?.cancel();
    DOM.timerCountdown.classList.remove('warning');
    onPhaseComplete();
  }

  // ==========================================
  // UI UPDATES
  // ==========================================
  function updatePhaseUI() {
    const label = DOM.phaseLabel;
    label.className = 'phase-label';
    const ring = DOM.timerRingProgress;
    ring.classList.remove('timer-ring-progress--exercise','timer-ring-progress--rest','timer-ring-progress--warmup');

    if (state.currentPhase === 'warmup') {
      label.textContent = t('getReady');
      label.classList.add('phase-label--warmup');
      ring.classList.add('timer-ring-progress--warmup');
      if (DOM.timerExName) DOM.timerExName.textContent = '';
    } else if (state.currentPhase === 'exercise') {
      label.textContent = t('exercise').toUpperCase();
      label.classList.add('phase-label--exercise');
      ring.classList.add('timer-ring-progress--exercise');
      if (DOM.timerExName) DOM.timerExName.textContent = getCurrentExercise().name;
    } else {
      label.textContent = t('rest').toUpperCase();
      label.classList.add('phase-label--rest');
      ring.classList.add('timer-ring-progress--rest');
      if (DOM.timerExName) {
        const nextIdx = state.currentExIndex + 1;
        if (nextIdx < (state.currentPreset !== 'custom' ? state.exercises.length * state.repeatCount : state.exercises.length)) {
          DOM.timerExName.textContent = t('voiceNext') + ': ' + state.exercises[nextIdx % state.exercises.length].name;
        } else {
          DOM.timerExName.textContent = '';
        }
      }
    }
  }

  function updateTimerDisplay() {
    let secs;
    if (state.countUpEnabled) {
      secs = Math.floor(state.totalPhaseTime - state.timeRemaining);
    } else {
      secs = Math.ceil(state.timeRemaining);
    }
    const mins = Math.floor(secs / 60), s = secs % 60;
    DOM.timerCountdown.textContent = mins > 0 ? `${mins}:${s.toString().padStart(2,'0')}` : `${s}`;
    DOM.timerTotal.textContent = `/ ${fmtShort(state.totalPhaseTime)}`;
  }

  function setupRing() {
    DOM.timerRingProgress.setAttribute('r', RING_RADIUS);
    DOM.timerRingProgress.setAttribute('cx', 140);
    DOM.timerRingProgress.setAttribute('cy', 140);
    DOM.timerRingProgress.style.strokeDasharray = RING_CIRCUMFERENCE;
    DOM.timerRingProgress.style.strokeDashoffset = 0;
    const bg = document.querySelector('.timer-ring-bg');
    bg.setAttribute('r', RING_RADIUS); bg.setAttribute('cx', 140); bg.setAttribute('cy', 140);
  }

  function updateRingProgress() {
    let p = state.timeRemaining / state.totalPhaseTime;
    if (state.countUpEnabled) p = 1 - p;
    DOM.timerRingProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - p);
  }

  function updateRoundDots() {
    const c = DOM.roundCounter, total = getTotalRounds(), cur = getCurrentRoundNum();
    c.innerHTML = '';
    if (total <= 12) {
      for (let i = 1; i <= total; i++) {
        const d = document.createElement('div');
        d.className = 'round-dot';
        if (i < cur) d.classList.add('completed');
        if (i === cur) d.classList.add('current');
        c.appendChild(d);
      }
    } else {
      const tx = document.createElement('div');
      tx.className = 'round-text';
      tx.innerHTML = `${t('voiceRound')} <span>${cur}</span> / <span>${total}</span>`;
      c.appendChild(tx);
    }
  }

  // ==========================================
  // VOICE (TTS) — Hybrid: native + Google TTS fallback
  // ==========================================
  let cachedVoices = [];
  let gTtsAudio = null;

  function loadVoices() {
    if (!window.speechSynthesis) return;
    cachedVoices = window.speechSynthesis.getVoices();
  }

  if (window.speechSynthesis) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function hasNativeVoice(langCode) {
    if (!cachedVoices.length) loadVoices();
    const lang2 = langCode.slice(0, 2);
    return cachedVoices.some(v =>
      v.lang === langCode ||
      v.lang.replace('_', '-') === langCode ||
      v.lang.startsWith(lang2)
    );
  }

  function findVoice(langCode) {
    if (!cachedVoices.length) loadVoices();
    const lang2 = langCode.slice(0, 2);
    return cachedVoices.find(v => v.lang === langCode) ||
           cachedVoices.find(v => v.lang.replace('_', '-') === langCode) ||
           cachedVoices.find(v => v.lang.startsWith(lang2)) ||
           null;
  }

  function speak(text) {
    if (!state.voiceEnabled) return;
    const langCode = state.language === 'vi' ? 'vi-VN' : 'en-US';
    const lang2 = state.language;

    // Try native voice first
    if (window.speechSynthesis && hasNativeVoice(langCode)) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = langCode;
      const voice = findVoice(langCode);
      if (voice) u.voice = voice;
      u.rate = lang2 === 'vi' ? 1.0 : 1.1;
      u.volume = 0.9;
      window.speechSynthesis.speak(u);
      return;
    }

    // Fallback: Google Translate TTS (works for Vietnamese)
    speakGoogleTTS(text, lang2);
  }

  function speakGoogleTTS(text, lang) {
    try {
      if (gTtsAudio) { gTtsAudio.pause(); gTtsAudio = null; }
      const encoded = encodeURIComponent(text.slice(0, 200));
      const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${lang}&q=${encoded}`;
      gTtsAudio = new Audio(url);
      gTtsAudio.volume = 0.9;
      gTtsAudio.play().catch(() => {
        // Last resort: native voice even if wrong language
        if (window.speechSynthesis) {
          const u = new SpeechSynthesisUtterance(text);
          u.lang = lang === 'vi' ? 'vi-VN' : 'en-US';
          window.speechSynthesis.speak(u);
        }
      });
    } catch(e) {}
  }

  // ==========================================
  // AUDIO
  // ==========================================
  function getAudioContext() {
    if (!state.audioCtx) state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return state.audioCtx;
  }

  function playBeep(freq, dur) {
    if (!state.soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur/1000);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + dur/1000);
    } catch(e) {}
  }

  function vibrate(p) {
    if (!state.vibrationEnabled) return;
    try { navigator.vibrate?.(p); } catch(e) {}
  }

  // ==========================================
  // FORMAT
  // ==========================================
  function fmtShort(s) {
    if (s < 60) return s + 's';
    const m = Math.floor(s/60), r = s%60;
    return r > 0 ? m + ':' + String(r).padStart(2,'0') : m + 'm';
  }
  function fmtLong(s) {
    const m = Math.floor(s/60), r = s%60;
    if (m === 0) return r + 's';
    return r > 0 ? m + 'm ' + r + 's' : m + 'm';
  }

  // ==========================================
  // PERSISTENCE
  // ==========================================
  function loadSettings() {
    try {
      const s = JSON.parse(localStorage.getItem('workoutTimerSettings') || '{}');
      state.soundEnabled = s.soundEnabled ?? true;
      state.vibrationEnabled = s.vibrationEnabled ?? true;
      state.countdownBeep = s.countdownBeep ?? true;
      state.voiceEnabled = s.voiceEnabled ?? true;
      state.voiceExNameEnabled = s.voiceExNameEnabled ?? true;
      state.voiceCountdownStart = s.voiceCountdownStart ?? 10;
      state.countUpEnabled = s.countUpEnabled ?? false;
      state.language = s.language ?? 'en';
    } catch(e) {}
  }

  function saveSettings() {
    try {
      localStorage.setItem('workoutTimerSettings', JSON.stringify({
        soundEnabled: state.soundEnabled, vibrationEnabled: state.vibrationEnabled,
        countdownBeep: state.countdownBeep, voiceEnabled: state.voiceEnabled, voiceExNameEnabled: state.voiceExNameEnabled,
        voiceCountdownStart: state.voiceCountdownStart, countUpEnabled: state.countUpEnabled, language: state.language,
      }));
    } catch(e) {}
  }

  // ==========================================
  // EVENTS
  // ==========================================
  function bindEvents() {
    DOM.presetCards.forEach(c => c.addEventListener('click', () => applyPreset(c.dataset.preset)));

    // Long-press for config buttons
    $$('[data-config-adjust]').forEach(btn => {
      const handler = () => {
        adjustConfig(btn.dataset.field, +btn.dataset.configAdjust);
      };
      let ht, hi;
      const start = () => { handler(); ht = setTimeout(() => { hi = setInterval(handler, 80); }, 400); };
      const stop = () => { clearTimeout(ht); clearInterval(hi); };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
    });

    DOM.startBtn.addEventListener('click', () => { getAudioContext(); startWorkout(); });
    DOM.addExBtn.addEventListener('click', addExercise);
    DOM.langBtn.addEventListener('click', toggleLanguage);

    DOM.btnPlayPause.addEventListener('click', togglePause);
    DOM.btnReset.addEventListener('click', resetWorkout);
    DOM.btnSkip.addEventListener('click', skipPhase);
    DOM.btnBack.addEventListener('click', resetWorkout);

    DOM.btnRestart.addEventListener('click', startWorkout);
    DOM.btnHome.addEventListener('click', () => showScreen('home'));

    DOM.settingsBtn.addEventListener('click', () => showScreen('settings'));
    DOM.settingsBack.addEventListener('click', () => showScreen('home'));

    [['toggleSound','soundEnabled'],['toggleVibration','vibrationEnabled'],
     ['toggleCountdown','countdownBeep'],['toggleVoice','voiceEnabled'],
     ['toggleVoiceExName','voiceExNameEnabled']].forEach(([id,key]) => {
      DOM[id].checked = state[key];
      DOM[id].addEventListener('change', e => { state[key] = e.target.checked; saveSettings(); });
    });

    // Count direction selector
    function updateCountDirUI() {
      DOM.countDirLabel.textContent = state.countUpEnabled ? t('countUp') : t('countDown');
      DOM.countDirBtn.textContent = state.countUpEnabled ? '↑' : '↓';
    }
    updateCountDirUI();
    DOM.countDirBtn.addEventListener('click', () => {
      state.countUpEnabled = !state.countUpEnabled;
      updateCountDirUI();
      saveSettings();
    });

    // Voice countdown start adjuster
    DOM.voiceCountdownVal.textContent = state.voiceCountdownStart + 's';
    $$('[data-countdown-adjust]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = +btn.dataset.countdownAdjust;
        state.voiceCountdownStart = Math.max(3, Math.min(30, state.voiceCountdownStart + d));
        DOM.voiceCountdownVal.textContent = state.voiceCountdownStart + 's';
        saveSettings();
      });
    });
  }

  // ==========================================
  // BOOT
  // ==========================================
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
