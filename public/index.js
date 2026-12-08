/* =========================================================
   Study Timer — logic
   Pomodoro-style timer with focus/short break/long break modes,
   a circular progress ring, a session log, and a beep on finish.
   ========================================================= */

(() => {
  "use strict";

  /* ---------- Config / state ---------- */

  // Edit this to personalize the page — it shows up under the title.
  const STUDENT_NAME = "";

  const MODES = {
    focus: { label: "Focus session", minutesKey: "focus", accent: "--gold", accentDeep: "--gold-deep" },
    short: { label: "Short break", minutesKey: "short", accent: "--sage", accentDeep: "--sage-deep" },
    long: { label: "Long break", minutesKey: "long", accent: "--sage", accentDeep: "--sage-deep" },
  };

  const DEFAULT_DURATIONS = { focus: 25, short: 5, long: 15 };
  const STORAGE_KEY = "studyTimer.state.v1";

  let durations = { ...DEFAULT_DURATIONS };
  let sessionsBeforeLongBreak = 4;
  let autoStart = false;
  let soundOn = true;

  let currentMode = "focus";
  let secondsLeft = durations.focus * 60;
  let totalSeconds = durations.focus * 60;
  let isRunning = false;
  let tickHandle = null;
  let completedFocusCount = 0; // resets after each long break, drives the pips
  let log = []; // { type: 'focus'|'short'|'long', minutes, endedAt }

  // Progress dashboard state.
  let dailyLog = {}; // { 'YYYY-MM-DD': focusMinutes }
  let totalFocusMinutesAllTime = 0;
  let totalSessionsAllTime = 0;
  let chartRange = 14;

  const RANK_TIERS = [
    { name: "Apprentice", from: 1, to: 5 },
    { name: "Scholar", from: 6, to: 10 },
    { name: "Archivist", from: 11, to: 15 },
    { name: "Master Archivist", from: 16, to: 20 },
    { name: "Head Librarian", from: 21, to: Infinity },
  ];

  /* ---------- DOM refs ---------- */

  const timeDisplay = document.getElementById("timeDisplay");
  const modeLabel = document.getElementById("modeLabel");
  const startBtn = document.getElementById("startBtn");
  const resetBtn = document.getElementById("resetBtn");
  const skipBtn = document.getElementById("skipBtn");
  const pipsWrap = document.getElementById("pips");
  const ringProgress = document.querySelector(".ring-progress");
  const ringTicksGroup = document.querySelector(".ring-ticks");
  const modeTabs = Array.from(document.querySelectorAll(".mode-tab"));

  const settingsToggle = document.getElementById("settingsToggle");
  const settingsBody = document.getElementById("settingsBody");
  const focusInput = document.getElementById("focusInput");
  const shortInput = document.getElementById("shortInput");
  const longInput = document.getElementById("longInput");
  const cycleInput = document.getElementById("cycleInput");
  const autoStartToggle = document.getElementById("autoStartToggle");
  const soundToggle = document.getElementById("soundToggle");
  const applySettingsBtn = document.getElementById("applySettings");

  const logList = document.getElementById("logList");
  const logEmpty = document.getElementById("logEmpty");
  const clearLogBtn = document.getElementById("clearLog");
  const totalFocusTimeEl = document.getElementById("totalFocusTime");

  const RADIUS = 106;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  const statToday = document.getElementById("statToday");
  const statTodaySub = document.getElementById("statTodaySub");
  const statStreak = document.getElementById("statStreak");
  const statWeek = document.getElementById("statWeek");
  const statWeekSub = document.getElementById("statWeekSub");
  const statMonth = document.getElementById("statMonth");
  const statMonthSub = document.getElementById("statMonthSub");
  const statAllTime = document.getElementById("statAllTime");

  const rankRingProgress = document.querySelector(".rank-ring-progress");
  const rankLevelEl = document.getElementById("rankLevel");
  const rankTitleEl = document.getElementById("rankTitle");
  const rankSubEl = document.getElementById("rankSub");
  const rankPercentEl = document.getElementById("rankPercent");
  const rankBarFill = document.getElementById("rankBarFill");
  const rankRemainingEl = document.getElementById("rankRemaining");
  const rankTiersEl = document.getElementById("rankTiers");

  const chartSvg = document.getElementById("activityChart");
  const chartRangeTabs = document.getElementById("chartRangeTabs");

  const RANK_RING_CIRCUMFERENCE = 2 * Math.PI * 44;

  /* ---------- Init ---------- */

  function init() {
    if (ringProgress) ringProgress.style.strokeDasharray = `${CIRCUMFERENCE}`;
    drawTicks();
    applyStudentName();
    loadState();
    applyModeToDOM(currentMode, { resetTime: false });
    renderLog();
    updateRing();
    updateTimeDisplay();
    renderStats();
    renderRank();
    renderChart(chartRange);
    bindEvents();
  }

  function applyStudentName() {
    const tagline = document.querySelector(".tagline");
    if (tagline && STUDENT_NAME.trim()) {
      tagline.textContent = `${STUDENT_NAME}'s desk — one card per session. Fill the drawer.`;
    }
  }

  function drawTicks() {
    if (!ringTicksGroup) return;
    const cx = 120;
    const cy = 120;
    const outer = 96;
    const inner = 88;
    let svg = "";
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      const x1 = cx + outer * Math.cos(angle);
      const y1 = cy + outer * Math.sin(angle);
      const x2 = cx + inner * Math.cos(angle);
      const y2 = cy + inner * Math.sin(angle);
      svg += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"></line>`;
    }
    ringTicksGroup.innerHTML = svg;
  }

  /* ---------- Mode handling ---------- */

  function applyModeToDOM(mode, { resetTime = true } = {}) {
    currentMode = mode;
    const cfg = MODES[mode];

    modeTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (modeLabel) modeLabel.textContent = cfg.label;

    const root = document.documentElement;
    root.style.setProperty("--accent", `var(${cfg.accent})`);
    root.style.setProperty("--accent-deep", `var(${cfg.accentDeep})`);

    if (resetTime) {
      stopTicking();
      totalSeconds = durations[cfg.minutesKey] * 60;
      secondsLeft = totalSeconds;
      isRunning = false;
      updateStartButton();
      updateTimeDisplay();
      updateRing();
      updateTabTitle();
      saveState();
    }

    renderPips();
  }

  function switchMode(mode) {
    if (mode === currentMode && !isRunning) return;
    applyModeToDOM(mode, { resetTime: true });
  }

  /* ---------- Timer core ---------- */

  function startTimer() {
    if (isRunning) return;
    isRunning = true;
    updateStartButton();

    const endTarget = Date.now() + secondsLeft * 1000;

    tickHandle = setInterval(() => {
      const remainingMs = endTarget - Date.now();
      secondsLeft = Math.max(0, Math.round(remainingMs / 1000));
      updateTimeDisplay();
      updateRing();
      updateTabTitle();

      if (secondsLeft <= 0) {
        finishSession();
      }
    }, 250);
  }

  function pauseTimer() {
    isRunning = false;
    stopTicking();
    updateStartButton();
    updateTabTitle();
    saveState();
  }

  function stopTicking() {
    if (tickHandle) {
      clearInterval(tickHandle);
      tickHandle = null;
    }
  }

  function resetTimer() {
    stopTicking();
    isRunning = false;
    secondsLeft = totalSeconds;
    updateStartButton();
    updateTimeDisplay();
    updateRing();
    updateTabTitle();
    saveState();
  }

  function skipSession() {
    stopTicking();
    isRunning = false;
    advanceMode({ logCurrent: false });
  }

  function finishSession() {
    stopTicking();
    isRunning = false;
    playChime();
    logSession(currentMode, durations[MODES[currentMode].minutesKey]);
    advanceMode({ logCurrent: false });

    if (autoStart) {
      startTimer();
    } else {
      updateStartButton();
      updateTabTitle();
    }
  }

  function advanceMode({ logCurrent }) {
    if (logCurrent) {
      logSession(currentMode, durations[MODES[currentMode].minutesKey]);
    }

    let nextMode;
    if (currentMode === "focus") {
      completedFocusCount += 1;
      nextMode = completedFocusCount % sessionsBeforeLongBreak === 0 ? "long" : "short";
    } else {
      nextMode = "focus";
    }

    applyModeToDOM(nextMode, { resetTime: true });
  }

  /* ---------- Rendering ---------- */

  function updateTimeDisplay() {
    if (!timeDisplay) return;
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    timeDisplay.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateRing() {
    if (!ringProgress) return;
    const fraction = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
    const offset = CIRCUMFERENCE * (1 - fraction);
    ringProgress.style.strokeDashoffset = `${offset}`;
  }

  function updateStartButton() {
    if (!startBtn) return;
    startBtn.textContent = isRunning ? "Pause" : secondsLeft < totalSeconds ? "Resume" : "Start";
    startBtn.classList.toggle("is-running", isRunning);
  }

  function updateTabTitle() {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    const timeStr = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    if (isRunning) {
      const icon = currentMode === "focus" ? "📖" : "☕";
      document.title = `${icon} ${timeStr} — Study Timer`;
    } else {
      document.title = "Study Timer";
    }
  }

  function renderPips() {
    if (!pipsWrap) return;
    pipsWrap.innerHTML = "";
    const count = sessionsBeforeLongBreak;
    const doneCount = completedFocusCount % count;
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "pip" + (i < doneCount ? " is-done" : "");
      pipsWrap.appendChild(span);
    }
  }

  function renderLog() {
    if (!logList || !logEmpty || !totalFocusTimeEl) return;
    logList.innerHTML = "";

    if (log.length === 0) {
      logEmpty.hidden = false;
    } else {
      logEmpty.hidden = true;
      // newest first
      [...log].reverse().forEach((entry) => {
        const li = document.createElement("li");
        li.className = "log-card-item" + (entry.type !== "focus" ? " is-break" : "");

        const typeSpan = document.createElement("span");
        typeSpan.className = "log-type";
        typeSpan.textContent =
          entry.type === "focus" ? `Focus · ${entry.minutes}m` : entry.type === "short" ? `Short break · ${entry.minutes}m` : `Long break · ${entry.minutes}m`;

        const timeSpan = document.createElement("span");
        timeSpan.className = "log-time";
        timeSpan.textContent = entry.endedAt;

        li.appendChild(typeSpan);
        li.appendChild(timeSpan);
        logList.appendChild(li);
      });
    }

    const totalFocusMinutes = log
      .filter((e) => e.type === "focus")
      .reduce((sum, e) => sum + e.minutes, 0);
    totalFocusTimeEl.textContent = `${totalFocusMinutes}m`;
  }

  function logSession(type, minutes) {
    const now = new Date();
    const endedAt = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    log.push({ type, minutes, endedAt, _ts: now.getTime(), _date: dateKey(now) });

    if (type === "focus") {
      const key = dateKey(now);
      dailyLog[key] = (dailyLog[key] || 0) + minutes;
      totalFocusMinutesAllTime += minutes;
      totalSessionsAllTime += 1;
      pruneDailyLog();
    }

    renderLog();
    renderStats();
    renderRank();
    renderChart(chartRange);
    saveState();
  }

  /* ---------- Progress dashboard: stats ---------- */

  function dateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function pruneDailyLog() {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 120);
    const cutoffKey = dateKey(cutoff);
    Object.keys(dailyLog).forEach((key) => {
      if (key < cutoffKey) delete dailyLog[key];
    });
  }

  function minutesForDate(d) {
    return dailyLog[dateKey(d)] || 0;
  }

  function formatMinutes(mins) {
    if (mins <= 0) return "0m";
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  function computeStreak() {
    let streak = 0;
    const cursor = new Date();
    if (minutesForDate(cursor) === 0) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (minutesForDate(cursor) > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function renderStats() {
    if (!statToday || !statTodaySub || !statStreak || !statWeek || !statWeekSub || !statMonth || !statMonthSub || !statAllTime) return;
    const today = new Date();
    const todayMinutes = minutesForDate(today);

    statToday.textContent = formatMinutes(todayMinutes);
    statTodaySub.textContent =
      todayMinutes > 0 ? "Nice work — keep the streak going." : "No focus time yet today — a short session is a good way in.";

    statStreak.textContent = computeStreak();

    let weekMinutes = 0;
    let weekSessions = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      weekMinutes += minutesForDate(d);
    }
    weekSessions = log.filter((e) => {
      if (e.type !== "focus" || !e._ts) return false;
      const days = (Date.now() - e._ts) / 86400000;
      return days >= 0 && days < 7;
    }).length;
    statWeek.textContent = formatMinutes(weekMinutes);
    statWeekSub.textContent = `${weekSessions} session${weekSessions === 1 ? "" : "s"}`;

    let monthMinutes = 0;
    const y = today.getFullYear();
    const m = today.getMonth();
    for (let day = 1; day <= today.getDate(); day++) {
      monthMinutes += minutesForDate(new Date(y, m, day));
    }
    const monthSessions = log.filter((e) => {
      if (e.type !== "focus" || !e._ts) return false;
      const d = new Date(e._ts);
      return d.getFullYear() === y && d.getMonth() === m;
    }).length;
    statMonth.textContent = formatMinutes(monthMinutes);
    statMonthSub.textContent = `${monthSessions} session${monthSessions === 1 ? "" : "s"}`;

    statAllTime.textContent = `All time: ${formatMinutes(totalFocusMinutesAllTime)} across ${totalSessionsAllTime} session${
      totalSessionsAllTime === 1 ? "" : "s"
    }${totalSessionsAllTime > 0 ? ` · ${Math.round(totalFocusMinutesAllTime / totalSessionsAllTime)}m average` : ""}`;
  }

  /* ---------- Progress dashboard: rank ---------- */

  function cumulativeMinutesForLevel(n) {
    if (n <= 0) return 0;
    return Math.round(2 * Math.pow(n, 1.5) * 60);
  }

  function levelInfo(totalMinutes) {
    let level = 1;
    while (totalMinutes >= cumulativeMinutesForLevel(level)) {
      level += 1;
      if (level > 200) break;
    }
    const currentFloor = cumulativeMinutesForLevel(level - 1);
    const nextCeiling = cumulativeMinutesForLevel(level);
    const span = nextCeiling - currentFloor;
    const progressMinutes = totalMinutes - currentFloor;
    const fraction = span > 0 ? Math.min(1, progressMinutes / span) : 0;
    const tier = RANK_TIERS.find((t) => level >= t.from && level <= t.to) || RANK_TIERS[RANK_TIERS.length - 1];
    return {
      level,
      tierName: tier.name,
      fraction,
      minutesRemaining: Math.max(0, nextCeiling - totalMinutes),
    };
  }

  function renderRank() {
    if (!rankLevelEl || !rankTitleEl || !rankSubEl || !rankPercentEl || !rankBarFill || !rankRingProgress || !rankRemainingEl || !rankTiersEl) return;
    const info = levelInfo(totalFocusMinutesAllTime);

    rankLevelEl.textContent = info.level;
    rankTitleEl.textContent = info.tierName;
    rankSubEl.textContent = `Level ${info.level} · ${formatMinutes(totalFocusMinutesAllTime)} total study time`;
    rankPercentEl.textContent = `${Math.round(info.fraction * 100)}%`;
    rankBarFill.style.width = `${info.fraction * 100}%`;

    const offset = RANK_RING_CIRCUMFERENCE * (1 - info.fraction);
    rankRingProgress.style.strokeDashoffset = `${offset}`;

    if (info.minutesRemaining > 0) {
      rankRemainingEl.textContent = `${formatMinutes(info.minutesRemaining)} until level ${info.level + 1}`;
    } else {
      rankRemainingEl.textContent = "Max level reached — impressive.";
    }

    rankTiersEl.innerHTML = "";
    RANK_TIERS.forEach((tier) => {
      const pill = document.createElement("span");
      const isCurrent = info.level >= tier.from && info.level <= tier.to;
      const isReached = info.level > tier.to;
      pill.className = "rank-tier-pill" + (isCurrent ? " is-current" : isReached ? " is-reached" : "");
      const range = tier.to === Infinity ? `Lv.${tier.from}+` : `Lv.${tier.from}`;
      pill.textContent = `${tier.name} ${range}`;
      rankTiersEl.appendChild(pill);
    });
  }

  /* ---------- Progress dashboard: activity chart ---------- */

  function catmullRomPath(points) {
    if (points.length < 2) return "";
    let d = `M ${points[0].x} ${points[0].y} `;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} `;
    }
    return d;
  }

  function renderChart(days) {
    if (!chartSvg) return;
    chartRange = days;

    const width = 640;
    const height = 240;
    const padLeft = 40;
    const padRight = 12;
    const padTop = 16;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const series = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      series.push({ date: d, minutes: minutesForDate(d) });
    }

    const maxMinutes = Math.max(...series.map((s) => s.minutes), 30);
    const stepHours = maxMinutes / 60 <= 1 ? 0.5 : maxMinutes / 60 <= 3 ? 0.5 : 1;
    const ceilingHours = Math.ceil(maxMinutes / 60 / stepHours) * stepHours || stepHours;
    const ceilingMinutes = ceilingHours * 60;

    const points = series.map((s, i) => ({
      x: padLeft + (plotW * i) / Math.max(1, series.length - 1),
      y: padTop + plotH * (1 - s.minutes / ceilingMinutes),
      raw: s,
    }));

    const linePath = catmullRomPath(points);
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} L ${points[0].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} Z`;

    const gridCount = 5;
    let gridSvg = "";
    for (let g = 0; g < gridCount; g++) {
      const hoursAtLine = ceilingHours * (1 - g / (gridCount - 1));
      const y = padTop + (plotH * g) / (gridCount - 1);
      gridSvg += `<line class="chart-gridline" x1="${padLeft}" y1="${y.toFixed(2)}" x2="${width - padRight}" y2="${y.toFixed(2)}"></line>`;
      const label = hoursAtLine === 0 ? "0h" : Number.isInteger(hoursAtLine) ? `${hoursAtLine}h` : `${hoursAtLine.toFixed(1)}h`;
      gridSvg += `<text class="chart-axis-label" x="${padLeft - 8}" y="${(y + 3).toFixed(2)}" text-anchor="end">${label}</text>`;
    }

    const labelEvery = days <= 14 ? 1 : days <= 30 ? 5 : 15;
    let xLabelSvg = "";
    points.forEach((p, i) => {
      if (i % labelEvery !== 0 && i !== points.length - 1) return;
      const label = p.raw.date.toLocaleDateString([], { month: "short", day: "numeric" });
      xLabelSvg += `<text class="chart-axis-label" x="${p.x.toFixed(2)}" y="${height - 6}" text-anchor="middle">${label}</text>`;
    });

    const dotsSvg = points
      .map((p) => `<circle class="chart-dot" cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="${days <= 14 ? 3 : 0}"></circle>`)
      .join("");

    chartSvg.innerHTML = `
      <defs>
        <linearGradient id="chartAreaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--gold)" stop-opacity="0.35" />
          <stop offset="100%" stop-color="var(--gold)" stop-opacity="0" />
        </linearGradient>
      </defs>
      ${gridSvg}
      <path class="chart-area" d="${areaPath}"></path>
      <path class="chart-line" d="${linePath}"></path>
      ${dotsSvg}
      ${xLabelSvg}
    `;

    if (chartRangeTabs) {
      Array.from(chartRangeTabs.querySelectorAll(".range-tab")).forEach((tab) => {
        tab.classList.toggle("is-active", Number(tab.dataset.range) === days);
      });
    }
  }

  /* ---------- Sound ---------- */

  let audioCtx = null;

  function playChime() {
    if (!soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;

      const notes = [523.25, 659.25, 783.99, 659.25, 987.77];
      const noteSpacing = 0.42;
      const noteLength = 0.85;

      notes.forEach((freq, i) => {
        const start = now + i * noteSpacing;
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.03);
        gain.gain.linearRampToValueAtTime(0.1, start + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, start + noteLength);
        gain.connect(audioCtx.destination);

        [0, 6].forEach((detune) => {
          const osc = audioCtx.createOscillator();
          osc.type = "sine";
          osc.frequency.value = freq;
          osc.detune.value = detune;
          osc.connect(gain);
          osc.start(start);
          osc.stop(start + noteLength);
        });
      });
    } catch (err) {
      console.warn("Could not play chime:", err);
    }
  }

  /* ---------- Settings ---------- */

  function openSettingsPanel() {
    if (!settingsBody || !settingsToggle) return;
    const isOpen = !settingsBody.hidden;
    settingsBody.hidden = isOpen;
    settingsToggle.setAttribute("aria-expanded", String(!isOpen));
  }

  function applySettings() {
    if (!focusInput || !shortInput || !longInput || !cycleInput || !autoStartToggle || !soundToggle) return;
    const newFocus = clampInt(focusInput.value, 1, 180, durations.focus);
    const newShort = clampInt(shortInput.value, 1, 60, durations.short);
    const newLong = clampInt(longInput.value, 1, 90, durations.long);
    const newCycle = clampInt(cycleInput.value, 2, 8, sessionsBeforeLongBreak);

    durations = { focus: newFocus, short: newShort, long: newLong };
    sessionsBeforeLongBreak = newCycle;
    autoStart = autoStartToggle.checked;
    soundOn = soundToggle.checked;

    focusInput.value = newFocus;
    shortInput.value = newShort;
    longInput.value = newLong;
    cycleInput.value = newCycle;

    if (!isRunning) {
      applyModeToDOM(currentMode, { resetTime: true });
    } else {
      renderPips();
    }

    saveState();
  }

  function clampInt(value, min, max, fallback) {
    const n = parseInt(value, 10);
    if (Number.isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  /* ---------- Persistence ---------- */

  function saveState() {
    const state = {
      durations,
      sessionsBeforeLongBreak,
      autoStart,
      soundOn,
      completedFocusCount,
      log: log.slice(-50),
      dailyLog,
      totalFocusMinutesAllTime,
      totalSessionsAllTime,
      chartRange,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Could not save timer state:", err);
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw);

      durations = { ...DEFAULT_DURATIONS, ...(state.durations || {}) };
      sessionsBeforeLongBreak = state.sessionsBeforeLongBreak || 4;
      autoStart = Boolean(state.autoStart);
      soundOn = state.soundOn !== undefined ? Boolean(state.soundOn) : true;
      completedFocusCount = state.completedFocusCount || 0;
      log = Array.isArray(state.log) ? state.log : [];
      dailyLog = state.dailyLog && typeof state.dailyLog === "object" ? state.dailyLog : {};
      totalFocusMinutesAllTime = state.totalFocusMinutesAllTime || 0;
      totalSessionsAllTime = state.totalSessionsAllTime || 0;
      chartRange = state.chartRange || 14;

      if (focusInput) focusInput.value = durations.focus;
      if (shortInput) shortInput.value = durations.short;
      if (longInput) longInput.value = durations.long;
      if (cycleInput) cycleInput.value = sessionsBeforeLongBreak;
      if (autoStartToggle) autoStartToggle.checked = autoStart;
      if (soundToggle) soundToggle.checked = soundOn;

      totalSeconds = durations[MODES[currentMode].minutesKey] * 60;
      secondsLeft = totalSeconds;
    } catch (err) {
      console.warn("Could not load saved timer state:", err);
    }
  }

  function clearLog() {
    log = [];
    renderLog();
    saveState();
  }

  /* ---------- Events ---------- */

  function bindEvents() {
    modeTabs.forEach((tab) => {
      tab.addEventListener("click", () => switchMode(tab.dataset.mode));
    });

    if (startBtn) {
      startBtn.addEventListener("click", () => {
        if (isRunning) {
          pauseTimer();
        } else {
          startTimer();
        }
      });
    }

    if (resetBtn) resetBtn.addEventListener("click", resetTimer);
    if (skipBtn) skipBtn.addEventListener("click", skipSession);

    if (settingsToggle) settingsToggle.addEventListener("click", openSettingsPanel);
    if (applySettingsBtn) applySettingsBtn.addEventListener("click", applySettings);

    if (clearLogBtn) clearLogBtn.addEventListener("click", clearLog);

    if (chartRangeTabs) {
      chartRangeTabs.addEventListener("click", (e) => {
        const tab = e.target.closest(".range-tab");
        if (!tab) return;
        renderChart(Number(tab.dataset.range));
        saveState();
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && isRunning) {
        updateTimeDisplay();
        updateRing();
      }
    });

    window.addEventListener("beforeunload", saveState);

    document.addEventListener("keydown", (e) => {
      if (e.code === "Space" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        if (startBtn) startBtn.click();
      }
    });
  }

  /* ---------- Go ---------- */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
