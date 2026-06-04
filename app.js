(function () {
  "use strict";

  const DAYS_ES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const MONTHS_ES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
                     "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

  // --- Utilidades de fecha ---
  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function parseISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function formatLongES(d) {
    return `${DAYS_ES[d.getDay()]}, ${d.getDate()} de ${MONTHS_ES[d.getMonth()]}`;
  }

  function formatShortES(d) {
    return `${DAYS_ES[d.getDay()]}, ${d.getDate()} de ${MONTHS_ES[d.getMonth()]}`;
  }

  function isWeekend(d) {
    const day = d.getDay();
    return day === 0 || day === 6;
  }

  function getInitials(name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function colorFromName(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    const hue = Math.abs(hash) % 360;
    return `linear-gradient(135deg, hsl(${hue}, 55%, 38%) 0%, hsl(${(hue + 30) % 360}, 60%, 52%) 100%)`;
  }

  // --- Datos ---
  function findResponsibleByDate(iso) {
    return window.SCHEDULE.find(e => e.date === iso) || null;
  }

  function findNextResponsibleAfter(iso) {
    return window.SCHEDULE.find(e => e.date > iso) || null;
  }

  function getEffectiveToday() {
    const override = new URLSearchParams(location.search).get("date");
    if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return parseISO(override);
    return new Date();
  }

  function findResponsibleForToday() {
    const today = getEffectiveToday();
    const iso = toISODate(today);
    const direct = findResponsibleByDate(iso);
    if (direct) return { entry: direct, date: today, isToday: true };
    // Si hoy no hay (fin de semana o fuera de rango), buscar el siguiente
    const next = findNextResponsibleAfter(iso);
    if (next) return { entry: next, date: parseISO(next.date), isToday: false };
    return null;
  }

  function findTomorrowResponsible(referenceDate) {
    const iso = toISODate(referenceDate);
    return findNextResponsibleAfter(iso);
  }

  // --- Persistencia de tareas completadas ---
  const STORAGE_KEY = "yutasks.completed.v1";

  function loadCompletions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveCompletions(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
    catch (e) { /* noop */ }
  }

  function getDayCompletions(iso) {
    const all = loadCompletions();
    return all[iso] || {};
  }

  function setTaskCompleted(iso, taskId, value) {
    const all = loadCompletions();
    if (!all[iso]) all[iso] = {};
    if (value) {
      all[iso][taskId] = { done: true, at: new Date().toISOString() };
    } else {
      delete all[iso][taskId];
    }
    saveCompletions(all);
  }

  function getCompletion(iso, taskId) {
    const day = getDayCompletions(iso);
    const v = day[taskId];
    if (!v) return null;
    // Compatibilidad con formato antiguo (boolean)
    if (v === true) return { done: true, at: null };
    return v;
  }

  function areAllTasksDone(iso) {
    const day = getDayCompletions(iso);
    return window.TASKS.length > 0 && window.TASKS.every(t => !!day[t.id]);
  }

  function fireConfetti() {
    if (typeof confetti !== "function") return;
    const defaults = { startVelocity: 35, spread: 360, ticks: 80, zIndex: 1000, gravity: 0.9 };
    const burst = (origin) => confetti({
      ...defaults,
      particleCount: 80,
      origin,
      colors: ["#005da7", "#2976c7", "#a4c9ff", "#83fba5", "#006d36", "#ffe07e"]
    });
    burst({ x: 0.2, y: 0.4 });
    burst({ x: 0.5, y: 0.3 });
    burst({ x: 0.8, y: 0.4 });
    setTimeout(() => burst({ x: 0.3, y: 0.5 }), 250);
    setTimeout(() => burst({ x: 0.7, y: 0.5 }), 400);
  }

  function formatTime(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  // --- Render ---
  function resolvePhotoUrl(photo) {
    if (!photo) return null;
    if (/^https?:\/\//i.test(photo)) return photo;
    // Asumimos que es un ID de Google Drive
    return `https://drive.google.com/thumbnail?id=${encodeURIComponent(photo)}&sz=w600`;
  }

  function renderAvatar(el, entry, size) {
    el.innerHTML = "";
    const name = entry.name;
    const url = resolvePhotoUrl(entry.photo);

    const fallback = () => {
      el.innerHTML = "";
      const div = document.createElement("div");
      div.className = `avatar-initials ${size}`;
      div.style.background = colorFromName(name);
      div.textContent = getInitials(name);
      el.appendChild(div);
    };

    if (!url) { fallback(); return; }

    const img = document.createElement("img");
    img.alt = name;
    img.className = "w-full h-full object-cover";
    img.referrerPolicy = "no-referrer";
    img.onerror = fallback;
    img.src = url;
    el.appendChild(img);
  }

  function renderTodayHeader(today) {
    document.getElementById("today-label").textContent = formatLongES(today);
  }

  function renderResponsibleToday(state) {
    const nameEl = document.getElementById("today-name");
    const avatarEl = document.getElementById("today-avatar");

    if (!state) {
      nameEl.textContent = "Sin asignar";
      avatarEl.innerHTML = '<div class="avatar-initials large">·</div>';
      return;
    }

    nameEl.textContent = state.entry.name;
    renderAvatar(avatarEl, state.entry, "large");
  }

  function renderTasks(iso) {
    const list = document.getElementById("task-list");
    list.innerHTML = "";

    window.TASKS.forEach(task => {
      const completion = getCompletion(iso, task.id);
      const done = !!completion;
      const timeStr = done ? formatTime(completion.at) : "";

      const card = document.createElement("div");
      card.className = "group cursor-pointer bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 flex items-center gap-3 transition-all hover:border-primary/50 relative overflow-hidden active:scale-[0.98] shadow-sm";
      if (done) card.classList.add("completed");

      card.innerHTML = `
        <div class="absolute left-0 top-0 bottom-0 w-1.5 bg-${task.accent}"></div>
        <div class="flex-none w-10 h-10 flex items-center justify-center border-2 rounded-full transition-all
          ${done ? 'bg-secondary border-secondary' : 'border-outline-variant'}">
          <span class="material-symbols-outlined transition-all ${done ? 'text-white scale-110' : 'text-outline'}">check</span>
        </div>
        <div class="flex-1 min-w-0">
          <p class="font-body-md text-body-md font-medium text-on-surface transition-all ${done ? 'line-through text-on-surface-variant' : ''}">${task.title}</p>
          <div class="flex items-center gap-2 mt-1 flex-wrap">
            <span class="px-2 py-0.5 ${task.badgeClass} rounded text-[10px] font-bold uppercase">${task.category}</span>
            ${done && timeStr ? `
              <span class="text-label-md font-bold text-secondary flex items-center gap-1">
                <span class="material-symbols-outlined text-[14px]">schedule</span> ${timeStr}
              </span>` : ''}
          </div>
        </div>
      `;

      card.addEventListener("click", () => {
        const wasAllDone = areAllTasksDone(iso);
        const newValue = !card.classList.contains("completed");
        const responsibleEntry = findResponsibleByDate(iso);
        const expectedPin = (responsibleEntry && responsibleEntry.pin) || window.PIN || "0000";
        const who = responsibleEntry ? responsibleEntry.name : "responsable";
        const subtitle = newValue
          ? `${who}: introduce tu PIN para marcar "${task.title}"`
          : `${who}: introduce tu PIN para desmarcar "${task.title}"`;
        requestPin(subtitle, expectedPin, () => {
          setTaskCompleted(iso, task.id, newValue);
          renderTasks(iso);
          renderProgress(iso);
          if (newValue && !wasAllDone && areAllTasksDone(iso)) {
            fireConfetti();
          }
          pushSnapshot();
        });
      });

      list.appendChild(card);
    });

    document.getElementById("task-count-label").textContent =
      `${window.TASKS.length} ${window.TASKS.length === 1 ? "tarea" : "tareas"}`;
  }

  function renderProgress(iso) {
    const completions = getDayCompletions(iso);
    const total = window.TASKS.length;
    const done = window.TASKS.filter(t => completions[t.id]).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);

    document.getElementById("progress-pill").textContent = `${pct}%`;
    document.getElementById("progress-bar").style.width = `${pct}%`;
  }

  function renderTomorrow(referenceDate) {
    const next = findTomorrowResponsible(referenceDate);
    const avatarEl = document.getElementById("tomorrow-avatar");
    const nameEl = document.getElementById("tomorrow-name");
    const dateEl = document.getElementById("tomorrow-date");

    if (!next) {
      nameEl.textContent = "Sin asignar";
      dateEl.textContent = "—";
      avatarEl.innerHTML = '<div class="avatar-initials small">·</div>';
      return;
    }

    nameEl.textContent = next.name;
    dateEl.textContent = formatShortES(parseISO(next.date));
    renderAvatar(avatarEl, next, "small");
  }

  // --- Sincronización con n8n ---
  function buildSnapshot() {
    const today = getEffectiveToday();
    const todayIso = toISODate(today);
    const state = findResponsibleForToday();
    const taskIso = state ? toISODate(state.date) : todayIso;
    const completions = getDayCompletions(taskIso);
    const tasks = window.TASKS.map(t => ({
      id: t.id,
      title: t.title,
      done: !!completions[t.id],
      doneAt: completions[t.id] && completions[t.id].at ? completions[t.id].at : null
    }));
    return {
      date: todayIso,
      taskDate: taskIso,
      responsible: state ? state.entry.name : null,
      responsibleIsToday: state ? state.isToday : false,
      tasks,
      total: tasks.length,
      completed: tasks.filter(t => t.done).length,
      pending: tasks.filter(t => !t.done).map(t => t.title),
      sentAt: new Date().toISOString()
    };
  }

  function pushSnapshot() {
    const url = (window.WEBHOOK_URL || "").trim();
    if (!url) return;
    try {
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildSnapshot()),
        keepalive: true
      }).catch(() => {});
    } catch (e) { /* noop */ }
  }

  // --- Modal PIN ---
  let pinBuffer = "";
  let pinCallback = null;
  let pinExpected = "0000";
  let pinKeypadBuilt = false;

  function buildKeypad() {
    if (pinKeypadBuilt) return;
    const keypad = document.getElementById("pin-keypad");
    const keys = ["1","2","3","4","5","6","7","8","9","clear","0","back"];
    keys.forEach(k => {
      const btn = document.createElement("button");
      btn.className = "keypad-btn" + ((k === "clear" || k === "back") ? " action" : "");
      if (k === "clear") btn.innerHTML = '<span class="material-symbols-outlined">refresh</span>';
      else if (k === "back") btn.innerHTML = '<span class="material-symbols-outlined">backspace</span>';
      else btn.textContent = k;
      btn.addEventListener("click", () => onKeypadPress(k));
      keypad.appendChild(btn);
    });
    pinKeypadBuilt = true;
  }

  function updatePinDots(error) {
    const dots = document.querySelectorAll("#pin-dots .pin-dot");
    dots.forEach((d, i) => {
      d.classList.toggle("filled", i < pinBuffer.length && !error);
      d.classList.toggle("error", error);
    });
  }

  function onKeypadPress(key) {
    if (key === "clear") {
      pinBuffer = "";
      updatePinDots(false);
      return;
    }
    if (key === "back") {
      pinBuffer = pinBuffer.slice(0, -1);
      updatePinDots(false);
      return;
    }
    if (pinBuffer.length >= 4) return;
    pinBuffer += key;
    updatePinDots(false);
    if (pinBuffer.length === 4) {
      verifyPin();
    }
  }

  function verifyPin() {
    if (pinBuffer === pinExpected) {
      const cb = pinCallback;
      closePin();
      if (typeof cb === "function") cb();
    } else {
      const card = document.getElementById("pin-card");
      updatePinDots(true);
      card.classList.add("pin-shake");
      setTimeout(() => {
        card.classList.remove("pin-shake");
        pinBuffer = "";
        updatePinDots(false);
      }, 450);
    }
  }

  function requestPin(subtitle, expectedPin, callback) {
    buildKeypad();
    pinBuffer = "";
    pinExpected = (expectedPin && /^\d{4}$/.test(expectedPin)) ? expectedPin : (window.PIN || "0000");
    pinCallback = callback;
    document.getElementById("pin-subtitle").textContent = subtitle || "Confirma con tu PIN";
    updatePinDots(false);
    document.getElementById("pin-modal").classList.remove("hidden");
  }

  function closePin() {
    pinBuffer = "";
    pinCallback = null;
    document.getElementById("pin-modal").classList.add("hidden");
  }

  window.closePin = closePin;

  // --- Modal calendario ---
  function openSchedule() {
    const modal = document.getElementById("schedule-modal");
    const list = document.getElementById("schedule-list");
    const todayIso = toISODate(new Date());

    list.innerHTML = "";
    window.SCHEDULE.forEach(entry => {
      const d = parseISO(entry.date);
      const isPast = entry.date < todayIso;
      const isToday = entry.date === todayIso;

      const row = document.createElement("div");
      row.className = `flex items-center gap-4 px-4 py-3 rounded-2xl ${isToday ? 'bg-primary-fixed' : ''} ${isPast ? 'opacity-50' : ''}`;
      row.innerHTML = `
        <div class="w-12 h-12 rounded-full overflow-hidden flex-none"></div>
        <div class="flex-1">
          <p class="font-body-lg text-body-lg text-on-surface ${isToday ? 'font-bold' : ''}">${entry.name}</p>
          <p class="text-label-md text-on-surface-variant">${formatShortES(d)}</p>
        </div>
        ${isToday ? '<span class="px-3 py-1 bg-primary text-on-primary rounded-full text-label-md font-bold uppercase">Hoy</span>' : ''}
      `;
      renderAvatar(row.firstElementChild, entry, "small");
      list.appendChild(row);
    });

    modal.classList.remove("hidden");
  }

  function closeSchedule() {
    document.getElementById("schedule-modal").classList.add("hidden");
  }

  window.closeSchedule = closeSchedule;

  // --- Bootstrap ---
  let lastRenderedIso = null;

  function render() {
    const today = getEffectiveToday();
    const todayIso = toISODate(today);
    lastRenderedIso = todayIso;

    renderTodayHeader(today);

    const state = findResponsibleForToday();
    renderResponsibleToday(state);

    // El ISO sobre el que actuan las tareas: el día del responsable mostrado
    const taskIso = state ? toISODate(state.date) : todayIso;

    renderTasks(taskIso);
    renderProgress(taskIso);

    // El "siguiente" se calcula desde la fecha del responsable mostrado
    renderTomorrow(state ? state.date : today);
  }

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function updateFullscreenIcon() {
    const icon = document.getElementById("btn-fullscreen-icon");
    if (!icon) return;
    icon.textContent = isFullscreen() ? "fullscreen_exit" : "fullscreen";
  }

  function toggleFullscreen() {
    const docEl = document.documentElement;
    if (!isFullscreen()) {
      const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
      if (req) req.call(docEl).catch(() => {});
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) exit.call(document).catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    render();
    pushSnapshot();
    document.getElementById("btn-schedule").addEventListener("click", openSchedule);
    document.getElementById("btn-fullscreen").addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", updateFullscreenIcon);
    document.addEventListener("webkitfullscreenchange", updateFullscreenIcon);
    updateFullscreenIcon();

    // Auto-refresco al cambiar de día.
    // Usamos polling corto + eventos de despertar porque los setTimeout largos
    // se pausan en Samsung Internet cuando la tablet duerme y la medianoche
    // puede pasarse sin disparar.
    function checkDateChanged() {
      const currentIso = toISODate(getEffectiveToday());
      if (currentIso !== lastRenderedIso) {
        render();
        pushSnapshot();
      }
    }
    // Comprobación cada 30 s mientras el navegador esté despierto.
    setInterval(checkDateChanged, 30000);
    // Al despertar la tablet o volver al foco, comprobar inmediatamente.
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkDateChanged();
    });
    window.addEventListener("focus", checkDateChanged);
    window.addEventListener("pageshow", checkDateChanged);
    window.addEventListener("online", checkDateChanged);
  });
})();
