(function () {
  const { days, gyms, classes, shortTitles } = window.GYM_DATA;
  const gymMap = Object.fromEntries(gyms.map((g) => [g.id, g]));
  const dayByJs = Object.fromEntries(days.map((d) => [d.jsDay, d]));
  const dayByKey = Object.fromEntries(days.map((d) => [d.key, d]));

  const indexedClasses = classes.map((c, idx) => ({
    ...c,
    uid: `${c.gym}_${c.day}_${c.time}_${c.title}_${idx}`,
    shortTitle: shortTitles[c.title] || c.title
  }));

  const allDisciplines = Array.from(new Set(indexedClasses.map((c) => c.discipline))).sort((a, b) =>
    a.localeCompare(b, "de")
  );

  // ===== Datums-Helfer (liest echtes heutiges Datum vom Gerät!) =====
  function getTodayMidnight() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function addDays(dateObj, offset) {
    const d = new Date(dateObj);
    d.setDate(d.getDate() + offset);
    return d;
  }

  function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function formatShortDate(dateObj) {
    return `${dateObj.getDate()}.${dateObj.getMonth() + 1}.`;
  }

  function formatFullDate(dateObj) {
    return dateObj.toLocaleDateString("de-AT", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
  }

  function formatDateCompact(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}${m}${d}`;
  }

  // Nächstes reales Datum für einen Wochentag (für .ics Export)
  function getNextDateForDayKey(dayKey) {
    const targetJsDay = dayByKey[dayKey].jsDay;
    const today = getTodayMidnight();
    const diff = (targetJsDay - today.getDay() + 7) % 7;
    return addDays(today, diff);
  }

  // Montag dieser Woche berechnen
  function getMondayOfCurrentWeek() {
    const today = getTodayMidnight();
    const day = today.getDay(); // 0=So, 1=Mo, ...
    const diffToMon = day === 0 ? -6 : 1 - day;
    return addDays(today, diffToMon);
  }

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

  function formatCompactTime(timeStr) {
    const [h, m] = timeStr.split(":");
    const hour = String(Number(h));
    return m === "00" ? hour : `${hour}:${m}`;
  }

  function formatTimeRange(startStr, endStr) {
    return `${formatCompactTime(startStr)}-${formatCompactTime(endStr)}`;
  }

  // ===== Gespeicherte Nutzer-Einstellungen =====
  const STORAGE_KEY = "mcfit_wien_v4_prefs";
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
          viewDays: state.viewDays,
          theme: state.theme
        })
      );
    } catch {
      // Privater Browsermodus
    }
  }

  const saved = loadPrefs();
  const isSmallScreen = window.innerWidth <= 720;

  const state = {
    selectedGyms: new Set(saved?.selectedGyms || gyms.map((g) => g.id)),
    selectedDisciplines: new Set(saved?.selectedDisciplines || allDisciplines),
    starredIds: new Set(saved?.starredIds || []),
    onlyStarred: Boolean(saved?.onlyStarred),
    timeFilter: saved?.timeFilter || "all",
    searchQuery: "",
    // Standard: 3 Tage auf dem Handy (super lesbar ab heute), Woche auf Desktop
    viewDays: saved?.viewDays || (isSmallScreen ? 3 : 7),
    dayOffset: 0, // 0 = heute (für 1-Tag & 3-Tage Ansicht)
    coursesDrawerOpen: false,
    theme: saved?.theme || "light",
    activeModalEvent: null
  };

  // DOM Elemente
  const todayLabelEl = document.getElementById("todayLabel");
  const view1Btn = document.getElementById("view1Btn");
  const view3Btn = document.getElementById("view3Btn");
  const view7Btn = document.getElementById("view7Btn");
  const dayNavBar = document.getElementById("dayNavBar");
  const prevDayBtn = document.getElementById("prevDayBtn");
  const todayJumpBtn = document.getElementById("todayJumpBtn");
  const nextDayBtn = document.getElementById("nextDayBtn");

  const calHeaderEl = document.getElementById("calHeader");
  const calGridEl = document.getElementById("calGrid");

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
    }, 2400);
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
        const hay = `${item.title} ${item.shortTitle} ${item.discipline} ${gym.name} ${gym.badge}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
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
    renderCalendar();
  }

  function updateControlBadges() {
    const discCount = state.selectedDisciplines.size;
    coursesCountBadge.textContent = discCount === allDisciplines.length ? "Alle" : `${discCount}/${allDisciplines.length}`;
    toggleCoursesBtn.classList.toggle(
      "active",
      discCount !== allDisciplines.length || state.timeFilter !== "all" || Boolean(state.searchQuery.trim())
    );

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
              Google Maps ↗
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
        renderDisciplineChips();
        renderCalendar();
        gymsModal.classList.add("hidden");
        showToast(`Zeige nur ${gymMap[id].shortName}`);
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
            <span>${gym.shortName}</span>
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
        renderDisciplineChips();
        renderCalendar();
      });

      btn.addEventListener("dblclick", () => {
        const id = btn.getAttribute("data-gym");
        state.selectedGyms = new Set([id]);
        savePrefs();
        renderGymChips();
        renderDisciplineChips();
        renderCalendar();
        showToast(`Nur ${gymMap[id].shortName} ausgewählt`);
      });
    });
  }

  function renderDisciplineChips() {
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
        renderCalendar();
      });
    });
  }

  function openEventModal(item) {
    const gym = gymMap[item.gym];
    const dayObj = dayByKey[item.day];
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

  // ===== Sichtbare Tage für 1 Tag / 3 Tage / Woche berechnen =====
  function getDisplayedDays() {
    const today = getTodayMidnight();
    const list = [];

    if (state.viewDays === 7) {
      const monday = getMondayOfCurrentWeek();
      for (let i = 0; i < 7; i++) {
        const d = addDays(monday, i);
        list.push({ date: d, dayMeta: dayByJs[d.getDay()], isToday: isSameDay(d, today) });
      }
    } else {
      const count = state.viewDays; // 1 oder 3
      for (let i = 0; i < count; i++) {
        const d = addDays(today, state.dayOffset + i);
        list.push({ date: d, dayMeta: dayByJs[d.getDay()], isToday: isSameDay(d, today) });
      }
    }
    return list;
  }

  // ===== Kalender rendern (gestapelte Kacheln ohne Zeitlineal) =====
  function renderCalendar() {
    const filtered = getFilteredClasses();
    visibleCountEl.textContent = String(filtered.length);
    exportVisibleSub.textContent = `${filtered.length} wöchentliche Kurse`;

    const byDay = Object.fromEntries(days.map((d) => [d.key, []]));
    for (const item of filtered) {
      if (byDay[item.day]) byDay[item.day].push(item);
    }
    for (const k of Object.keys(byDay)) {
      byDay[k].sort((a, b) => a.time.localeCompare(b.time) || a.gym.localeCompare(b.gym));
    }

    const displayed = getDisplayedDays();
    const cols = displayed.length;
    const isDark = state.theme === "dark";

    // Datums-Navigation nur bei 1 Tag & 3 Tage anzeigen
    dayNavBar.classList.toggle("hidden", state.viewDays === 7);
    if (state.viewDays !== 7) {
      todayJumpBtn.textContent = state.dayOffset === 0 ? "Heute" : "Zu Heute";
    }

    // Spaltenzahl setzen
    calHeaderEl.style.setProperty("--cols", String(cols));
    calGridEl.style.setProperty("--cols", String(cols));
    calGridEl.className = `cal-grid mode-${cols}`;

    // Kopfzeile mit Wochentag + echtem Datum
    calHeaderEl.innerHTML = displayed
      .map(({ date, dayMeta, isToday }) => {
        const count = byDay[dayMeta.key].length;
        const nameLabel = cols === 1 ? dayMeta.label : cols === 3 ? dayMeta.label : dayMeta.short;
        return `
          <button
            type="button"
            class="cal-day-head ${isToday ? "is-today" : ""}"
            data-head-date="${date.toISOString()}"
            title="${dayMeta.label}, ${formatShortDate(date)} öffnen"
          >
            <div class="dh-top">
              <span class="dh-weekday">${nameLabel}</span>
              <span class="dh-date">${formatShortDate(date)}</span>
            </div>
            <span class="dh-count">${count} ${count === 1 ? "Kurs" : "Kurse"}</span>
          </button>
        `;
      })
      .join("");

    // Klick auf Spaltenkopf in Woche/3-Tage springt direkt in 1-Tag für genau dieses Datum
    if (cols > 1) {
      calHeaderEl.querySelectorAll("[data-head-date]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const clicked = new Date(btn.getAttribute("data-head-date"));
          const today = getTodayMidnight();
          const diffDays = Math.round((clicked - today) / (1000 * 60 * 60 * 24));
          state.dayOffset = diffDays;
          setViewDays(1);
        });
      });
    }

    // ===== 1-Tag-Ansicht (Komfort-Karten mit Direkt-Aktionen) =====
    if (cols === 1) {
      const { dayMeta } = displayed[0];
      const items = byDay[dayMeta.key];
      if (items.length === 0) {
        calGridEl.innerHTML = `<div class="empty-col">Keine Kurse für ${dayMeta.label} mit den aktuellen Filtern.</div>`;
        return;
      }

      let html = `<div class="day1-wrap">`;
      let addedEveningSep = false;
      let hadMorning = false;

      items.forEach((item) => {
        const hr = Number(item.time.split(":")[0]);
        if (hr < 13) hadMorning = true;
        if (hr >= 16 && hadMorning && !addedEveningSep) {
          html += `<div class="session-divider">Abend</div>`;
          addedEveningSep = true;
        }

        const gym = gymMap[item.gym];
        const endTime = addMinutes(item.time, item.duration);
        const isStarred = state.starredIds.has(item.uid);

        html += `
          <article class="day1-card gym-${gym.id}" style="--ev-border: ${gym.borderColor}">
            <div class="d1-main" data-open-uid="${item.uid}">
              <div class="d1-time-col">
                <div class="d1-time">${item.time}–${endTime}</div>
                <div class="d1-dur">${item.duration} Min.</div>
              </div>
              <div class="d1-info">
                <div class="d1-title">${item.title}</div>
                <div class="d1-studio">
                  <span class="gym-badge" style="background: ${gym.color}; color: ${gym.textColor}">${gym.badge}</span>
                  <span>${gym.name}</span>
                </div>
              </div>
            </div>
            <div class="d1-actions">
              <button class="btn btn-star ${isStarred ? "starred" : ""}" type="button" data-quick-star="${item.uid}">
                ${isStarred ? "★" : "☆"}
              </button>
              <button class="btn btn-ghost" type="button" data-quick-ics="${item.uid}">+ .ics</button>
            </div>
          </article>
        `;
      });

      html += `</div>`;
      calGridEl.innerHTML = html;

      calGridEl.querySelectorAll("[data-open-uid]").forEach((el) => {
        el.addEventListener("click", () => {
          const item = indexedClasses.find((c) => c.uid === el.getAttribute("data-open-uid"));
          if (item) openEventModal(item);
        });
      });

      calGridEl.querySelectorAll("[data-quick-star]").forEach((btn) => {
        btn.addEventListener("click", () => toggleStar(btn.getAttribute("data-quick-star")));
      });

      calGridEl.querySelectorAll("[data-quick-ics]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = indexedClasses.find((c) => c.uid === btn.getAttribute("data-quick-ics"));
          if (item) exportSingleClass(item);
        });
      });
      return;
    }

    // ===== 3-Tage & 7-Tage Ansicht (sauber übereinander gestapelte Kacheln) =====
    const isWeek = cols === 7;

    calGridEl.innerHTML = displayed
      .map(({ dayMeta, isToday }) => {
        const items = byDay[dayMeta.key];
        if (items.length === 0) {
          return `<div class="cal-col ${isToday ? "is-today" : ""}"><div class="empty-col">—</div></div>`;
        }

        let colHtml = "";
        let hadMorning = false;
        let addedEveningDivider = false;

        items.forEach((item) => {
          const hr = Number(item.time.split(":")[0]);
          if (hr < 13) hadMorning = true;
          if (hr >= 16 && hadMorning && !addedEveningDivider) {
            colHtml += `<div class="session-divider">${isWeek ? "16+" : "Abend"}</div>`;
            addedEveningDivider = true;
          }

          const gym = gymMap[item.gym];
          const isStarred = state.starredIds.has(item.uid);
          const bgColor = isDark ? gym.darkBg : gym.lightBg;
          const txtColor = gym.id === "neu" ? "#111827" : isDark ? "#F8FAFC" : "#0F172A";
          const displayTitle = isWeek ? item.shortTitle : item.title;
          const endTime = addMinutes(item.time, item.duration);

          colHtml += `
            <button
              type="button"
              class="course-box gym-${gym.id} ${isStarred ? "is-starred" : ""}"
              style="--ev-bg: ${bgColor}; --ev-border: ${gym.borderColor}; --ev-text: ${txtColor};"
              data-open-uid="${item.uid}"
              title="${item.time}–${endTime} · ${item.title} (${gym.name})"
            >
              <div class="cb-top">
                <span class="cb-time">${isStarred ? "★" : ""}${formatTimeRange(item.time, endTime)}</span>
                <span class="cb-badge" style="background: ${gym.color}; color: ${gym.textColor}">${gym.badge}</span>
              </div>
              <div class="cb-title">${displayTitle}</div>
              ${!isWeek ? `<div class="cb-sub">${gym.shortName}</div>` : `<div class="cb-sub">${gym.shortName}</div>`}
            </button>
          `;
        });

        return `<div class="cal-col ${isToday ? "is-today" : ""}">${colHtml}</div>`;
      })
      .join("");

    calGridEl.querySelectorAll("[data-open-uid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = indexedClasses.find((c) => c.uid === btn.getAttribute("data-open-uid"));
        if (item) openEventModal(item);
      });
    });
  }

  function setViewDays(num) {
    state.viewDays = num;
    savePrefs();
    [view1Btn, view3Btn, view7Btn].forEach((b) => {
      const active = Number(b.getAttribute("data-view")) === num;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    renderCalendar();
  }

  // ===== .ics Export (startet automatisch ab dem nächsten realen Datum!) =====
  function exportSingleClass(item) {
    const gym = gymMap[item.gym];
    const dayObj = dayByKey[item.day];
    const safeTitle = item.title.replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, "_").replace(/^_|_$/g, "");
    const filename = `${gym.name.replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, "_")}_${dayObj.short}_${item.time.replace(":", "")}_${safeTitle}.ics`;
    downloadIcs([item], filename, `${item.title} (${gym.shortName})`);
    showToast(`${item.title} (${dayObj.short} ${item.time}) heruntergeladen`);
  }

  function downloadIcs(classList, filename, calName) {
    const nowStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//McFIT Wien Kursplan//DE",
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
      const nextDate = getNextDateForDayKey(item.day);
      const dateCompact = formatDateCompact(nextDate);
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
  view1Btn.addEventListener("click", () => {
    state.dayOffset = 0;
    setViewDays(1);
  });
  view3Btn.addEventListener("click", () => {
    state.dayOffset = 0;
    setViewDays(3);
  });
  view7Btn.addEventListener("click", () => setViewDays(7));

  prevDayBtn.addEventListener("click", () => {
    state.dayOffset -= state.viewDays === 3 ? 1 : 1;
    renderCalendar();
  });

  nextDayBtn.addEventListener("click", () => {
    state.dayOffset += state.viewDays === 3 ? 1 : 1;
    renderCalendar();
  });

  todayJumpBtn.addEventListener("click", () => {
    state.dayOffset = 0;
    renderCalendar();
  });

  toggleCoursesBtn.addEventListener("click", () => {
    state.coursesDrawerOpen = !state.coursesDrawerOpen;
    coursesDrawer.classList.toggle("hidden", !state.coursesDrawerOpen);
    toggleCoursesBtn.setAttribute("aria-expanded", String(state.coursesDrawerOpen));
  });

  starFilterBtn.addEventListener("click", () => {
    if (state.starredIds.size === 0 && !state.onlyStarred) {
      showToast("Tippe auf einen Kurs und wähle ☆ Merken.");
      return;
    }
    state.onlyStarred = !state.onlyStarred;
    savePrefs();
    updateControlBadges();
    renderCalendar();
  });

  document.getElementById("gymsAllBtn").addEventListener("click", () => {
    state.selectedGyms = new Set(gyms.map((g) => g.id));
    savePrefs();
    renderGymChips();
    renderDisciplineChips();
    renderCalendar();
  });

  document.getElementById("gymsNoneBtn").addEventListener("click", () => {
    state.selectedGyms.clear();
    savePrefs();
    renderGymChips();
    renderDisciplineChips();
    renderCalendar();
  });

  document.getElementById("classesAllBtn").addEventListener("click", () => {
    state.selectedDisciplines = new Set(allDisciplines);
    savePrefs();
    updateControlBadges();
    renderDisciplineChips();
    renderCalendar();
  });

  document.getElementById("classesNoneBtn").addEventListener("click", () => {
    state.selectedDisciplines.clear();
    savePrefs();
    updateControlBadges();
    renderDisciplineChips();
    renderCalendar();
  });

  document.querySelectorAll(".time-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.getAttribute("data-time") === state.timeFilter);
    pill.addEventListener("click", () => {
      document.querySelectorAll(".time-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.timeFilter = pill.getAttribute("data-time");
      savePrefs();
      updateControlBadges();
      renderCalendar();
    });
  });

  searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    updateControlBadges();
    renderCalendar();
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
      showToast("Noch keine Kurse gemerkt.");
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
    renderCalendar();
    showToast("Gemerkte Auswahl geleert");
  });

  // Modals
  toggleGymsBtn.addEventListener("click", () => gymsModal.classList.remove("hidden"));
  closeGymsModalBtn.addEventListener("click", () => gymsModal.classList.add("hidden"));
  gymsModal.addEventListener("click", (e) => {
    if (e.target === gymsModal) gymsModal.classList.add("hidden");
  });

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
    renderCalendar();
  });

  // Initialisierung
  todayLabelEl.textContent = formatFullDate(getTodayMidnight());
  applyTheme(state.theme);
  renderGymDirectory();
  renderGymChips();
  renderDisciplineChips();
  updateControlBadges();
  setViewDays(state.viewDays);
})();
