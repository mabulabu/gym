(function () {
  const { days, gyms, classes } = window.GYM_DATA;
  const gymMap = Object.fromEntries(gyms.map((g) => [g.id, g]));

  // Eindeutige ID für jeden Kurs (für Merken / Favoriten)
  const indexedClasses = classes.map((c, idx) => ({
    ...c,
    uid: `${c.gym}_${c.day}_${c.time}_${c.title}_${idx}`
  }));

  const allDisciplines = Array.from(new Set(indexedClasses.map((c) => c.discipline))).sort((a, b) =>
    a.localeCompare(b, "de")
  );

  // Prüfen, ob Kurse zwischen 13:00 und 16:00 liegen (sonst Mittagspause komprimieren!)
  function timeToMinutes(timeStr) {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  }

  function addMinutes(timeStr, minsToAdd) {
    const total = timeToMinutes(timeStr) + minsToAdd;
    const endH = Math.floor(total / 60) % 24;
    const endM = total % 60;
    return `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
  }

  const hasMiddayClasses = indexedClasses.some((c) => {
    const s = timeToMinutes(c.time);
    const e = s + c.duration;
    return !(e <= 13 * 60 || s >= 16 * 60);
  });

  // Komprimierte Zeitachse: 08:00–13:00 (300m) + 22m visueller Pausenstreifen + 16:00–21:00 (300m)
  const COMPRESS_MIDDAY = !hasMiddayClasses;
  const START_MIN = 8 * 60;   // 08:00
  const BREAK_START = 13 * 60; // 13:00
  const BREAK_END = 16 * 60;   // 16:00
  const END_MIN = 21 * 60;     // 21:00
  const BREAK_VISUAL_MIN = 24;
  const TOTAL_VISUAL_MIN = COMPRESS_MIDDAY
    ? (BREAK_START - START_MIN) + BREAK_VISUAL_MIN + (END_MIN - BREAK_END)
    : END_MIN - START_MIN;

  function minuteToPercent(min) {
    const clamped = Math.max(START_MIN, Math.min(END_MIN, min));
    if (!COMPRESS_MIDDAY) {
      return ((clamped - START_MIN) / TOTAL_VISUAL_MIN) * 100;
    }
    if (clamped <= BREAK_START) {
      return ((clamped - START_MIN) / TOTAL_VISUAL_MIN) * 100;
    }
    if (clamped < BREAK_END) {
      const ratio = (clamped - BREAK_START) / (BREAK_END - BREAK_START);
      return (((BREAK_START - START_MIN) + ratio * BREAK_VISUAL_MIN) / TOTAL_VISUAL_MIN) * 100;
    }
    const visual = (BREAK_START - START_MIN) + BREAK_VISUAL_MIN + (clamped - BREAK_END);
    return (visual / TOTAL_VISUAL_MIN) * 100;
  }

  // Persistente Einstellungen
  const STORAGE_KEY = "mcfit_wien_v3_prefs";
  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          selectedGyms: Array.from(state.selectedGyms),
          selectedDisciplines: Array.from(state.selectedDisciplines),
          starredIds: Array.from(state.starredIds),
          onlyStarred: state.onlyStarred,
          timeFilter: state.timeFilter,
          viewMode: state.viewMode,
          theme: state.theme
        })
      );
    } catch {
      // Privater Browsermodus
    }
  }

  const jsDayToKey = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const todayKey = jsDayToKey[new Date().getDay()] || "MO";
  const saved = loadPrefs();

  const state = {
    selectedGyms: new Set(saved?.selectedGyms || gyms.map((g) => g.id)),
    selectedDisciplines: new Set(saved?.selectedDisciplines || allDisciplines),
    starredIds: new Set(saved?.starredIds || []),
    onlyStarred: Boolean(saved?.onlyStarred),
    timeFilter: saved?.timeFilter || "all",
    searchQuery: "",
    viewMode: saved?.viewMode || "week",
    activeListDay: todayKey,
    coursesDrawerOpen: false,
    theme: saved?.theme || "light",
    activeModalEvent: null
  };

  // DOM Referenzen
  const viewWeekBtn = document.getElementById("viewWeekBtn");
  const viewListBtn = document.getElementById("viewListBtn");
  const weekViewEl = document.getElementById("weekView");
  const listViewEl = document.getElementById("listView");
  const gcalHeaderEl = document.getElementById("gcalHeader");
  const gcalBodyEl = document.getElementById("gcalBody");
  const listDayTabsEl = document.getElementById("listDayTabs");
  const listCardsContainerEl = document.getElementById("listCardsContainer");

  const gymFiltersEl = document.getElementById("gymFilters");
  const disciplineFiltersEl = document.getElementById("disciplineFilters");
  const toggleCoursesBtn = document.getElementById("toggleCoursesBtn");
  const coursesDrawer = document.getElementById("coursesDrawer");
  const coursesCountBadge = document.getElementById("coursesCountBadge");
  const starFilterBtn = document.getElementById("starFilterBtn");
  const starredCountBadge = document.getElementById("starredCountBadge");
  const searchInput = document.getElementById("searchInput");

  const visibleCountEl = document.getElementById("visibleCount");
  const exportMenuBtn = document.getElementById("exportMenuBtn");
  const exportMenu = document.getElementById("exportMenu");
  const exportVisibleBtn = document.getElementById("exportVisibleBtn");
  const exportVisibleSub = document.getElementById("exportVisibleSub");
  const exportStarredBtn = document.getElementById("exportStarredBtn");
  const exportStarredSub = document.getElementById("exportStarredSub");
  const clearStarredBtn = document.getElementById("clearStarredBtn");

  const toggleGymsBtn = document.getElementById("toggleGymsBtn");
  const gymsModal = document.getElementById("gymsModal");
  const closeGymsModalBtn = document.getElementById("closeGymsModalBtn");
  const gymDirectoryGrid = document.getElementById("gymDirectoryGrid");

  const eventModal = document.getElementById("eventModal");
  const closeEventModalBtn = document.getElementById("closeEventModalBtn");
  const eventModalBadge = document.getElementById("eventModalBadge");
  const eventModalDayTime = document.getElementById("eventModalDayTime");
  const eventModalTitle = document.getElementById("eventModalTitle");
  const eventModalGym = document.getElementById("eventModalGym");
  const eventModalAddress = document.getElementById("eventModalAddress");
  const eventModalMaps = document.getElementById("eventModalMaps");
  const eventModalStarBtn = document.getElementById("eventModalStarBtn");
  const eventModalIcsBtn = document.getElementById("eventModalIcsBtn");

  const hoverCardEl = document.getElementById("hoverCard");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeIcon = document.getElementById("themeIcon");
  const toastEl = document.getElementById("toast");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  function matchesTimeFilter(timeStr, filter) {
    if (filter === "all") return true;
    const hour = Number(timeStr.split(":")[0]);
    if (filter === "morning") return hour < 13;
    if (filter === "evening") return hour >= 16;
    return true;
  }

  function getFilteredClasses() {
    const q = state.searchQuery.trim().toLowerCase();
    return indexedClasses.filter((item) => {
      if (state.onlyStarred && !state.starredIds.has(item.uid)) return false;
      if (!state.selectedGyms.has(item.gym)) return false;
      if (!state.selectedDisciplines.has(item.discipline)) return false;
      if (!matchesTimeFilter(item.time, state.timeFilter)) return false;
      if (q) {
        const gym = gymMap[item.gym];
        const hay = `${item.title} ${item.discipline} ${gym.name} ${gym.badge}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  // Überlappende Kurse eines Tages sauber in Spalten aufteilen
  function layoutDayEvents(dayItems) {
    const events = dayItems
      .map((item) => {
        const start = timeToMinutes(item.time);
        const end = start + item.duration;
        return { item, start, end, col: 0, totalCols: 1 };
      })
      .sort((a, b) => a.start - b.start || b.end - a.end || a.item.gym.localeCompare(b.item.gym));

    const clusters = [];
    let current = [];
    let clusterEnd = -1;

    for (const ev of events) {
      if (current.length === 0 || ev.start < clusterEnd) {
        current.push(ev);
        clusterEnd = Math.max(clusterEnd, ev.end);
      } else {
        clusters.push(current);
        current = [ev];
        clusterEnd = ev.end;
      }
    }
    if (current.length > 0) clusters.push(current);

    for (const cluster of clusters) {
      const colEnds = [];
      for (const ev of cluster) {
        let placed = -1;
        for (let c = 0; c < colEnds.length; c++) {
          if (colEnds[c] <= ev.start) {
            placed = c;
            colEnds[c] = ev.end;
            break;
          }
        }
        if (placed === -1) {
          placed = colEnds.length;
          colEnds.push(ev.end);
        }
        ev.col = placed;
      }
      for (const ev of cluster) {
        ev.totalCols = colEnds.length;
      }
    }
    return events;
  }

  function toggleStar(uid) {
    if (state.starredIds.has(uid)) {
      state.starredIds.delete(uid);
      if (state.starredIds.size === 0 && state.onlyStarred) {
        state.onlyStarred = false;
      }
    } else {
      state.starredIds.add(uid);
    }
    savePrefs();
    updateControlBadges();
    renderAllViews();
  }

  function updateControlBadges() {
    const discCount = state.selectedDisciplines.size;
    coursesCountBadge.textContent = discCount === allDisciplines.length ? "Alle" : `${discCount}/${allDisciplines.length}`;
    toggleCoursesBtn.classList.toggle("active", discCount !== allDisciplines.length || state.timeFilter !== "all" || Boolean(state.searchQuery.trim()));

    const starCount = state.starredIds.size;
    starredCountBadge.textContent = String(starCount);
    starFilterBtn.classList.toggle("star-active", state.onlyStarred);
    starFilterBtn.setAttribute("aria-pressed", String(state.onlyStarred));

    exportStarredSub.textContent = starCount === 1 ? "1 Kurs gemerkt" : `${starCount} Kurse gemerkt`;
  }

  function renderGymDirectory() {
    gymDirectoryGrid.innerHTML = gyms
      .map(
        (gym) => `
        <article class="gym-dir-card" style="--gd-border: ${gym.borderColor}">
          <div>
            <div class="gym-dir-title">
              <span class="gym-badge" style="background: ${gym.color}; color: ${gym.textColor}">${gym.badge}</span>
              <span>${gym.name}</span>
            </div>
            <p class="gym-dir-meta">${gym.address} · ${gym.hours}</p>
          </div>
          <div class="gym-dir-actions">
            <a class="maps-link" href="${gym.mapsUrl}" target="_blank" rel="noopener noreferrer">
              In Google Maps öffnen ↗
            </a>
            <button class="solo-btn" type="button" data-solo-gym="${gym.id}">
              Nur dieses Studio
            </button>
          </div>
        </article>
      `
      )
      .join("");

    gymDirectoryGrid.querySelectorAll("[data-solo-gym]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-solo-gym");
        state.selectedGyms = new Set([id]);
        savePrefs();
        renderGymChips();
        renderAllViews();
        gymsModal.classList.add("hidden");
        showToast(`Zeige nur ${gymMap[id].name}`);
      });
    });
  }

  function renderGymChips() {
    gymFiltersEl.innerHTML = gyms
      .map((gym) => {
        const active = state.selectedGyms.has(gym.id);
        const darkText = gym.id === "neu" ? "#111827" : "#F8FAFC";
        return `
          <button
            type="button"
            class="studio-chip ${active ? "active" : ""}"
            style="--chip-dot: ${gym.color}; --chip-border: ${gym.borderColor}; --chip-bg: ${gym.lightBg}; --chip-text: #0f172a; --chip-dark-bg: ${gym.darkBg}; --chip-dark-text: ${darkText};"
            data-gym="${gym.id}"
            aria-pressed="${active}"
            title="Klick: Ein/Aus · Doppelklick: Nur ${gym.name}"
          >
            <span class="studio-dot"></span>
            <span>${gym.badge} · ${gym.shortName}</span>
          </button>
        `;
      })
      .join("");

    gymFiltersEl.querySelectorAll("[data-gym]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-gym");
        if (state.selectedGyms.has(id)) {
          state.selectedGyms.delete(id);
        } else {
          state.selectedGyms.add(id);
        }
        savePrefs();
        renderGymChips();
        renderAllViews();
      });

      btn.addEventListener("dblclick", () => {
        const id = btn.getAttribute("data-gym");
        state.selectedGyms = new Set([id]);
        savePrefs();
        renderGymChips();
        renderAllViews();
        showToast(`Nur ${gymMap[id].shortName} ausgewählt`);
      });
    });
  }

  function renderDisciplineChips() {
    // Anzahl pro Kursart (in aktuell gewählten Studios)
    const counts = {};
    for (const c of indexedClasses) {
      if (state.selectedGyms.has(c.gym)) {
        counts[c.discipline] = (counts[c.discipline] || 0) + 1;
      }
    }

    disciplineFiltersEl.innerHTML = allDisciplines
      .map((disc) => {
        const active = state.selectedDisciplines.has(disc);
        const cnt = counts[disc] || 0;
        return `
          <button
            type="button"
            class="disc-chip ${active ? "active" : ""}"
            data-disc="${disc}"
            aria-pressed="${active}"
          >
            <span>${disc}</span>
            <span class="disc-count">${cnt}</span>
          </button>
        `;
      })
      .join("");

    disciplineFiltersEl.querySelectorAll("[data-disc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const disc = btn.getAttribute("data-disc");
        if (state.selectedDisciplines.has(disc)) {
          state.selectedDisciplines.delete(disc);
        } else {
          state.selectedDisciplines.add(disc);
        }
        savePrefs();
        updateControlBadges();
        renderDisciplineChips();
        renderAllViews();
      });
    });
  }

  function showHoverCard(item, e) {
    if (window.innerWidth <= 820) return;
    const gym = gymMap[item.gym];
    const dayObj = days.find((d) => d.key === item.day);
    const endTime = addMinutes(item.time, item.duration);
    const starred = state.starredIds.has(item.uid);

    hoverCardEl.style.setProperty("--hc-border", gym.borderColor);
    hoverCardEl.innerHTML = `
      <div class="hc-top">
        <span class="gym-badge" style="background: ${gym.color}; color: ${gym.textColor}">${gym.badge}</span>
        <span class="hc-time">${dayObj.short} · ${item.time}–${endTime} (${item.duration}m)</span>
      </div>
      <div class="hc-title">${starred ? "★ " : ""}${item.title}</div>
      <div class="hc-gym">${gym.name}</div>
      <div class="hc-hint">Klick für Details, Merken &amp; .ics</div>
    `;
    hoverCardEl.classList.remove("hidden");
    positionHoverCard(e);
  }

  function positionHoverCard(e) {
    const pad = 14;
    const w = 240;
    const h = 115;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - pad;
    if (y + h > window.innerHeight - 8) y = e.clientY - h - pad;
    hoverCardEl.style.left = `${Math.max(8, x)}px`;
    hoverCardEl.style.top = `${Math.max(8, y)}px`;
  }

  function hideHoverCard() {
    hoverCardEl.classList.add("hidden");
  }

  function openEventModal(item) {
    hideHoverCard();
    const gym = gymMap[item.gym];
    const dayObj = days.find((d) => d.key === item.day);
    const endTime = addMinutes(item.time, item.duration);
    const isStarred = state.starredIds.has(item.uid);

    state.activeModalEvent = item;
    eventModalBadge.textContent = gym.badge;
    eventModalBadge.style.background = gym.color;
    eventModalBadge.style.color = gym.textColor;
    eventModalDayTime.textContent = `${dayObj.label} · ${item.time}–${endTime} Uhr (${item.duration} Min.)`;
    eventModalTitle.textContent = item.title;
    eventModalGym.textContent = gym.name;
    eventModalAddress.textContent = gym.address;
    eventModalMaps.href = gym.mapsUrl;

    eventModalStarBtn.textContent = isStarred ? "★ Gemerkt" : "☆ Merken";
    eventModalStarBtn.classList.toggle("starred", isStarred);

    eventModal.classList.remove("hidden");
  }

  // ===== Render: Google-Kalender Wochenansicht =====
  function renderWeekView(byDay) {
    gcalHeaderEl.innerHTML =
      `<div class="gcal-corner">Zeit</div>` +
      days
        .map((d) => {
          const isToday = d.key === todayKey;
          const count = byDay[d.key].length;
          return `
            <button type="button" class="gcal-day-head ${isToday ? "is-today" : ""}" data-jump-day="${d.key}" title="${d.label} in der Tagesliste öffnen">
              <span class="day-label-full">${d.label}</span>
              <span class="day-label-short">${d.short}</span>
              <span class="day-pill-count">${count}</span>
            </button>
          `;
        })
        .join("");

    gcalHeaderEl.querySelectorAll("[data-jump-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeListDay = btn.getAttribute("data-jump-day");
        setViewMode("list");
      });
    });

    // Zeitmarkierungen & Rasterlinien
    const hoursToShow = COMPRESS_MIDDAY
      ? [8, 9, 10, 11, 12, 16, 17, 18, 19, 20]
      : [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

    let timeLabelsHtml = "";
    let gridLinesHtml = "";

    hoursToShow.forEach((h) => {
      const topPct = minuteToPercent(h * 60);
      const halfPct = minuteToPercent(h * 60 + 30);
      const firstCls = h === 8 ? "first-slot" : "";
      timeLabelsHtml += `<div class="time-label ${firstCls}" style="top: ${topPct}%">${String(h).padStart(2, "0")}:00</div>`;
      gridLinesHtml += `<div class="grid-hour" style="top: ${topPct}%"></div>`;
      gridLinesHtml += `<div class="grid-half" style="top: ${halfPct}%"></div>`;
    });

    if (COMPRESS_MIDDAY) {
      const breakTop = minuteToPercent(BREAK_START);
      const breakBottom = minuteToPercent(BREAK_END);
      const breakMid = (breakTop + breakBottom) / 2;
      const breakHeight = breakBottom - breakTop;
      timeLabelsHtml += `<div class="time-break-label" style="top: ${breakMid}%">13–16</div>`;
      gridLinesHtml += `<div class="midday-band" style="top: ${breakTop}%; height: ${breakHeight}%;"></div>`;
    }

    // Aktuelle Uhrzeit-Linie
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const showNow = nowMin >= START_MIN && nowMin <= END_MIN;
    const nowTop = minuteToPercent(nowMin);

    const isDark = state.theme === "dark";
    const laidOutByDay = {};

    const colsHtml = days
      .map((d) => {
        const isToday = d.key === todayKey;
        const laidOut = layoutDayEvents(byDay[d.key]);
        laidOutByDay[d.key] = laidOut;

        const eventsHtml = laidOut
          .map((ev, idx) => {
            const { item, start, end, col, totalCols } = ev;
            const gym = gymMap[item.gym];
            const topPct = minuteToPercent(start);
            const bottomPct = minuteToPercent(end);
            const heightPct = Math.max(2.6, bottomPct - topPct);
            const leftPct = (col / totalCols) * 100;
            const widthPct = (1 / totalCols) * 100;
            const isStarred = state.starredIds.has(item.uid);

            const bgColor = isDark ? gym.darkBg : gym.lightBg;
            const txtColor = gym.id === "neu" ? "#111827" : isDark ? "#F8FAFC" : "#0F172A";

            return `
              <button
                type="button"
                class="gcal-event gym-${gym.id} ${isStarred ? "is-starred" : ""}"
                style="top: ${topPct}%; height: ${heightPct}%; left: calc(${leftPct}% + 1.5px); width: calc(${widthPct}% - 3px); --ev-bg: ${bgColor}; --ev-border: ${gym.borderColor}; --ev-text: ${txtColor};"
                data-ev-day="${d.key}"
                data-ev-idx="${idx}"
              >
                <div class="ev-row1">
                  ${isStarred ? `<span class="ev-star">★</span>` : ""}
                  <span class="ev-badge" style="background: ${gym.color}; color: ${gym.textColor}">${gym.badge}</span>
                  <span class="ev-title">${item.title}</span>
                </div>
                <div class="ev-row2">${item.time} · ${gym.shortName}</div>
              </button>
            `;
          })
          .join("");

        const nowEl = isToday && showNow ? `<div class="now-line" style="top: ${nowTop}%"></div>` : "";
        return `
          <div class="gcal-day-col ${isToday ? "is-today" : ""}">
            ${gridLinesHtml}
            ${nowEl}
            ${eventsHtml}
          </div>
        `;
      })
      .join("");

    gcalBodyEl.innerHTML = `<div class="gcal-time-col">${timeLabelsHtml}</div>` + colsHtml;

    gcalBodyEl.querySelectorAll(".gcal-event").forEach((btn) => {
      const dayKey = btn.getAttribute("data-ev-day");
      const idx = Number(btn.getAttribute("data-ev-idx"));
      const ev = laidOutByDay[dayKey]?.[idx];
      if (!ev) return;

      btn.addEventListener("click", () => openEventModal(ev.item));
      btn.addEventListener("mouseenter", (e) => showHoverCard(ev.item, e));
      btn.addEventListener("mousemove", positionHoverCard);
      btn.addEventListener("mouseleave", hideHoverCard);
    });
  }

  // ===== Render: Tageslisten-Ansicht =====
  function renderListView(byDay) {
    listDayTabsEl.innerHTML = days
      .map((d) => {
        const active = state.activeListDay === d.key;
        const count = byDay[d.key].length;
        return `
          <button type="button" class="list-day-tab ${active ? "active" : ""}" data-list-day="${d.key}">
            <span>${d.short}</span>
            <span class="mini-badge">${count}</span>
          </button>
        `;
      })
      .join("");

    listDayTabsEl.querySelectorAll("[data-list-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeListDay = btn.getAttribute("data-list-day");
        renderListView(byDay);
      });
    });

    const list = [...byDay[state.activeListDay]].sort(
      (a, b) => a.time.localeCompare(b.time) || a.gym.localeCompare(b.gym)
    );

    if (list.length === 0) {
      listCardsContainerEl.innerHTML = `<div class="empty-state">Keine Kurse für diesen Tag mit den aktuellen Filtern.</div>`;
      return;
    }

    listCardsContainerEl.innerHTML = list
      .map((item) => {
        const gym = gymMap[item.gym];
        const endTime = addMinutes(item.time, item.duration);
        const isStarred = state.starredIds.has(item.uid);
        return `
          <article class="list-card gym-${gym.id}" style="--lc-border: ${gym.borderColor}">
            <div class="lc-left">
              <div class="lc-time-box">
                <div class="lc-time">${item.time}–${endTime}</div>
                <div class="lc-dur">${item.duration} Min.</div>
              </div>
              <div class="lc-info">
                <div class="lc-title">${item.title}</div>
                <div class="lc-studio">
                  <span class="gym-badge" style="background: ${gym.color}; color: ${gym.textColor}">${gym.badge}</span>
                  <span>${gym.name}</span>
                </div>
              </div>
            </div>
            <div class="lc-actions">
              <button class="btn btn-star ${isStarred ? "starred" : ""}" type="button" data-list-star="${item.uid}">
                ${isStarred ? "★ Gemerkt" : "☆ Merken"}
              </button>
              <button class="btn btn-ghost" type="button" data-list-ics="${item.uid}">+ .ics</button>
            </div>
          </article>
        `;
      })
      .join("");

    listCardsContainerEl.querySelectorAll("[data-list-star]").forEach((btn) => {
      btn.addEventListener("click", () => toggleStar(btn.getAttribute("data-list-star")));
    });

    listCardsContainerEl.querySelectorAll("[data-list-ics]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-list-ics");
        const item = indexedClasses.find((c) => c.uid === uid);
        if (!item) return;
        exportSingleClass(item);
      });
    });
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    savePrefs();
    const isWeek = mode === "week";
    weekViewEl.classList.toggle("hidden", !isWeek);
    listViewEl.classList.toggle("hidden", isWeek);
    viewWeekBtn.classList.toggle("active", isWeek);
    viewListBtn.classList.toggle("active", !isWeek);
    viewWeekBtn.setAttribute("aria-selected", String(isWeek));
    viewListBtn.setAttribute("aria-selected", String(!isWeek));
    renderAllViews();
  }

  function renderAllViews() {
    const filtered = getFilteredClasses();
    visibleCountEl.textContent = String(filtered.length);
    exportVisibleSub.textContent = `${filtered.length} aktuell sichtbare Kurse`;

    const byDay = Object.fromEntries(days.map((d) => [d.key, []]));
    for (const item of filtered) {
      if (byDay[item.day]) byDay[item.day].push(item);
    }

    if (state.viewMode === "week") {
      renderWeekView(byDay);
    } else {
      renderListView(byDay);
    }
  }

  // ===== .ics Export (Google Calendar / Apple Calendar / Outlook) =====
  function exportSingleClass(item) {
    const gym = gymMap[item.gym];
    const dayObj = days.find((d) => d.key === item.day);
    const safeTitle = item.title.replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, "_").replace(/^_|_$/g, "");
    const filename = `${gym.name.replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, "_")}_${dayObj.short}_${item.time.replace(":", "")}_${safeTitle}.ics`;
    downloadIcs([item], filename, `${item.title} (${gym.shortName})`);
    showToast(`${item.title} (${dayObj.short} ${item.time}) heruntergeladen`);
  }

  function downloadIcs(classList, filename, calName) {
    const dayDateMap = Object.fromEntries(days.map((d) => [d.key, d.sampleDate]));
    const nowStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//McFIT Wien Wochenkursplan//DE",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${calName}`,
      "X-WR-TIMEZONE:Europe/Vienna",
      "BEGIN:VTIMEZONE",
      "TZID:Europe/Vienna",
      "X-LIC-LOCATION:Europe/Vienna",
      "BEGIN:DAYLIGHT",
      "TZOFFSETFROM:+0100",
      "TZOFFSETTO:+0200",
      "TZNAME:CEST",
      "DTSTART:19700329T020000",
      "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
      "END:DAYLIGHT",
      "BEGIN:STANDARD",
      "TZOFFSETFROM:+0200",
      "TZOFFSETTO:+0100",
      "TZNAME:CET",
      "DTSTART:19701025T030000",
      "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
      "END:STANDARD",
      "END:VTIMEZONE"
    ];

    classList.forEach((item, idx) => {
      const gym = gymMap[item.gym];
      const dateCompact = dayDateMap[item.day].replace(/-/g, "");
      const startCompact = item.time.replace(":", "") + "00";
      const endCompact = addMinutes(item.time, item.duration).replace(":", "") + "00";
      const uid = `mcfit-${item.gym}-${item.day}-${item.time.replace(":", "")}-${idx}-${Date.now()}@mcfit-wien`;

      lines.push(
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART;TZID=Europe/Vienna:${dateCompact}T${startCompact}`,
        `DTEND;TZID=Europe/Vienna:${dateCompact}T${endCompact}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${item.day}`,
        `SUMMARY:${item.title} (${gym.name})`,
        `DESCRIPTION:Dauer: ${item.duration} Min. · ${gym.name}, ${gym.address}`,
        `LOCATION:${gym.name}, ${gym.address}`,
        "END:VEVENT"
      );
    });

    lines.push("END:VCALENDAR");

    const blob = new Blob([lines.join("\r\n") + "\r\n"], {
      type: "text/calendar;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ===== Event-Listener =====
  viewWeekBtn.addEventListener("click", () => setViewMode("week"));
  viewListBtn.addEventListener("click", () => setViewMode("list"));

  toggleCoursesBtn.addEventListener("click", () => {
    state.coursesDrawerOpen = !state.coursesDrawerOpen;
    coursesDrawer.classList.toggle("hidden", !state.coursesDrawerOpen);
    toggleCoursesBtn.setAttribute("aria-expanded", String(state.coursesDrawerOpen));
  });

  starFilterBtn.addEventListener("click", () => {
    if (state.starredIds.size === 0 && !state.onlyStarred) {
      showToast("Klicke auf einen Kurs im Kalender und tippe auf ☆ Merken.");
      return;
    }
    state.onlyStarred = !state.onlyStarred;
    savePrefs();
    updateControlBadges();
    renderAllViews();
  });

  document.getElementById("gymsAllBtn").addEventListener("click", () => {
    state.selectedGyms = new Set(gyms.map((g) => g.id));
    savePrefs();
    renderGymChips();
    renderDisciplineChips();
    renderAllViews();
  });

  document.getElementById("gymsNoneBtn").addEventListener("click", () => {
    state.selectedGyms.clear();
    savePrefs();
    renderGymChips();
    renderDisciplineChips();
    renderAllViews();
  });

  document.getElementById("classesAllBtn").addEventListener("click", () => {
    state.selectedDisciplines = new Set(allDisciplines);
    savePrefs();
    updateControlBadges();
    renderDisciplineChips();
    renderAllViews();
  });

  document.getElementById("classesNoneBtn").addEventListener("click", () => {
    state.selectedDisciplines.clear();
    savePrefs();
    updateControlBadges();
    renderDisciplineChips();
    renderAllViews();
  });

  document.querySelectorAll(".time-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.getAttribute("data-time") === state.timeFilter);
    pill.addEventListener("click", () => {
      document.querySelectorAll(".time-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.timeFilter = pill.getAttribute("data-time");
      savePrefs();
      updateControlBadges();
      renderAllViews();
    });
  });

  searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    updateControlBadges();
    renderAllViews();
  });

  // Export Dropdown
  exportMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = exportMenu.classList.toggle("hidden");
    exportMenuBtn.setAttribute("aria-expanded", String(!isHidden));
  });

  document.addEventListener("click", (e) => {
    if (!exportMenu.contains(e.target) && e.target !== exportMenuBtn) {
      exportMenu.classList.add("hidden");
      exportMenuBtn.setAttribute("aria-expanded", "false");
    }
  });

  exportVisibleBtn.addEventListener("click", () => {
    exportMenu.classList.add("hidden");
    const filtered = getFilteredClasses();
    if (filtered.length === 0) {
      showToast("Keine sichtbaren Kurse zum Exportieren.");
      return;
    }
    downloadIcs(filtered, "McFIT_Wien_Wochenplan.ics", "McFIT Wien Kursplan");
    showToast(`${filtered.length} wöchentliche Kurse exportiert`);
  });

  exportStarredBtn.addEventListener("click", () => {
    exportMenu.classList.add("hidden");
    const starred = indexedClasses.filter((c) => state.starredIds.has(c.uid));
    if (starred.length === 0) {
      showToast("Noch keine Kurse gemerkt. Klicke im Kalender auf Kurse zum Merken.");
      return;
    }
    downloadIcs(starred, "McFIT_Wien_Meine_Auswahl.ics", "McFIT Wien Meine Kurse");
    showToast(`${starred.length} gemerkte Kurse exportiert`);
  });

  clearStarredBtn.addEventListener("click", () => {
    exportMenu.classList.add("hidden");
    state.starredIds.clear();
    state.onlyStarred = false;
    savePrefs();
    updateControlBadges();
    renderAllViews();
    showToast("Gemerkte Auswahl geleert");
  });

  // Studios Modal
  toggleGymsBtn.addEventListener("click", () => gymsModal.classList.remove("hidden"));
  closeGymsModalBtn.addEventListener("click", () => gymsModal.classList.add("hidden"));
  gymsModal.addEventListener("click", (e) => {
    if (e.target === gymsModal) gymsModal.classList.add("hidden");
  });

  // Kurs-Detail Modal
  closeEventModalBtn.addEventListener("click", () => eventModal.classList.add("hidden"));
  eventModal.addEventListener("click", (e) => {
    if (e.target === eventModal) eventModal.classList.add("hidden");
  });

  eventModalStarBtn.addEventListener("click", () => {
    const item = state.activeModalEvent;
    if (!item) return;
    toggleStar(item.uid);
    const isStarred = state.starredIds.has(item.uid);
    eventModalStarBtn.textContent = isStarred ? "★ Gemerkt" : "☆ Merken";
    eventModalStarBtn.classList.toggle("starred", isStarred);
    showToast(isStarred ? `${item.title} gemerkt` : `${item.title} entfernt`);
  });

  eventModalIcsBtn.addEventListener("click", () => {
    const item = state.activeModalEvent;
    if (!item) return;
    exportSingleClass(item);
    eventModal.classList.add("hidden");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      gymsModal.classList.add("hidden");
      eventModal.classList.add("hidden");
      exportMenu.classList.add("hidden");
    }
  });

  themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme(state.theme);
    savePrefs();
    renderAllViews();
  });

  // Initialisierung
  applyTheme(state.theme);
  renderGymDirectory();
  renderGymChips();
  renderDisciplineChips();
  updateControlBadges();
  setViewMode(state.viewMode);
})();
