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

  // --- Toast ---
  let toastTimer = null;
  function showToast(message, isError) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = message;
    t.className = "fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 rounded-full shadow-lg text-body-md " +
      (isError ? "bg-error text-on-error" : "bg-inverse-surface text-inverse-on-surface");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), 4000);
  }

  // --- Modal calendario ---
  let swapMode = false;
  let swapSelection = []; // fechas ISO seleccionadas (máx. 2). [0] = quien inicia.

  // Solo mostramos hoy y fechas futuras.
  function getVisibleSchedule() {
    const todayIso = toISODate(getEffectiveToday());
    return window.SCHEDULE.filter(e => e.date >= todayIso);
  }

  function openSchedule() {
    swapMode = false;
    swapSelection = [];
    renderScheduleList();
    updateSwapUI();
    document.getElementById("schedule-modal").classList.remove("hidden");
  }

  function renderScheduleList() {
    const list = document.getElementById("schedule-list");
    const todayIso = toISODate(getEffectiveToday());

    list.innerHTML = "";
    getVisibleSchedule().forEach(entry => {
      const d = parseISO(entry.date);
      const isToday = entry.date === todayIso;
      const selIdx = swapSelection.indexOf(entry.date);
      const selected = selIdx !== -1;

      const row = document.createElement("div");
      row.className = "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all" +
        (isToday ? " bg-primary-fixed" : "") +
        (swapMode ? " cursor-pointer hover:bg-surface-container-high" : "") +
        (selected ? " ring-2 ring-primary bg-primary-fixed" : "");

      let badge = "";
      if (selected) {
        badge = `<span class="px-3 py-1 bg-primary text-on-primary rounded-full text-label-md font-bold uppercase">${selIdx === 0 ? "Tú" : "Cambio"}</span>`;
      } else if (isToday) {
        badge = '<span class="px-3 py-1 bg-primary text-on-primary rounded-full text-label-md font-bold uppercase">Hoy</span>';
      }

      row.innerHTML = `
        <div class="w-12 h-12 rounded-full overflow-hidden flex-none"></div>
        <div class="flex-1">
          <p class="font-body-lg text-body-lg text-on-surface ${isToday ? 'font-bold' : ''}">${entry.name}</p>
          <p class="text-label-md text-on-surface-variant">${formatShortES(d)}</p>
        </div>
        ${badge}
      `;
      renderAvatar(row.firstElementChild, entry, "small");
      if (swapMode) {
        row.addEventListener("click", () => onSwapRowClick(entry.date));
      }
      list.appendChild(row);
    });
  }

  function toggleSwapMode() {
    swapMode = !swapMode;
    swapSelection = [];
    renderScheduleList();
    updateSwapUI();
  }

  function onSwapRowClick(date) {
    const idx = swapSelection.indexOf(date);
    if (idx !== -1) {
      swapSelection.splice(idx, 1);          // deseleccionar
    } else if (swapSelection.length < 2) {
      swapSelection.push(date);              // añadir
    } else {
      swapSelection[1] = date;               // reemplazar el segundo
    }
    renderScheduleList();
    updateSwapUI();
  }

  function updateSwapUI() {
    const banner = document.getElementById("swap-banner");
    const btn = document.getElementById("btn-swap");
    const info = document.getElementById("swap-info");
    const confirmBtn = document.getElementById("swap-confirm");
    const label = btn.querySelector(".swap-label");

    if (!swapMode) {
      banner.classList.add("hidden");
      btn.classList.remove("bg-primary", "text-on-primary");
      label.textContent = "Intercambiar";
      return;
    }

    banner.classList.remove("hidden");
    btn.classList.add("bg-primary", "text-on-primary");
    label.textContent = "Cancelar";

    if (swapSelection.length === 0) {
      info.textContent = "Selecciona tu turno (el que quieres cambiar).";
      confirmBtn.disabled = true;
    } else if (swapSelection.length === 1) {
      const a = findResponsibleByDate(swapSelection[0]);
      info.textContent = `${a.name}: elige con quién intercambias el turno.`;
      confirmBtn.disabled = true;
    } else {
      const a = findResponsibleByDate(swapSelection[0]);
      const b = findResponsibleByDate(swapSelection[1]);
      info.textContent = `${a.name} (${formatShortES(parseISO(a.date))}) ↔ ${b.name} (${formatShortES(parseISO(b.date))})`;
      confirmBtn.disabled = false;
    }
  }

  function confirmSwap() {
    if (swapSelection.length < 2) return;
    const [dateA, dateB] = swapSelection;
    const a = findResponsibleByDate(dateA);
    const b = findResponsibleByDate(dateB);
    if (!a || !b) return;

    const expectedPin = (a.pin && /^\d{4}$/.test(a.pin)) ? a.pin : (window.PIN || "0000");
    const subtitle = `${a.name}: introduce tu PIN para intercambiar tu turno con ${b.name}`;
    requestPin(subtitle, expectedPin, () => {
      applySwap(dateA, dateB);
      sendSwapToWebhook(dateA, dateB, a.name, b.name);
      swapMode = false;
      swapSelection = [];
      render();             // refresca la vista principal
      renderScheduleList();
      updateSwapUI();
    });
  }

  // Intercambia name/pin/photo entre dos huecos de fecha (las fechas son fijas).
  function applySwap(dateA, dateB) {
    const a = window.SCHEDULE.find(e => e.date === dateA);
    const b = window.SCHEDULE.find(e => e.date === dateB);
    if (!a || !b) return;
    const tmp = { name: a.name, pin: a.pin, photo: a.photo };
    a.name = b.name; a.pin = b.pin; a.photo = b.photo;
    b.name = tmp.name; b.pin = tmp.pin; b.photo = tmp.photo;
  }

  function sendSwapToWebhook(dateA, dateB, nameA, nameB) {
    const url = window.SWAP_WEBHOOK_URL;
    if (!url) {
      console.warn("SWAP_WEBHOOK_URL no configurado; el intercambio no se guarda en el repo.");
      showToast("Intercambio aplicado solo en la tablet (webhook sin configurar).", true);
      return;
    }
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ swap: { dateA, dateB }, requestedBy: nameA })
    }).then(r => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      showToast(`Intercambio guardado: ${nameA} ↔ ${nameB}.`);
    }).catch(err => {
      console.error("Error al enviar el intercambio:", err);
      showToast("No se pudo guardar el intercambio en el repo. Inténtalo de nuevo.", true);
    });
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
    document.getElementById("btn-schedule").addEventListener("click", openSchedule);
    document.getElementById("btn-swap").addEventListener("click", toggleSwapMode);
    document.getElementById("swap-confirm").addEventListener("click", confirmSwap);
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
