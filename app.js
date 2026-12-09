(function () {
  const { days, gyms, classes, startHour, endHour } = window.GYM_DATA;
  const gymMap = Object.fromEntries(gyms.map((g) => [g.id, g]));

  const START_MIN = startHour * 60; // 08:00 -> 480
  const END_MIN = endHour * 60;     // 21:00 -> 1260
  const TOTAL_MIN = END_MIN - START_MIN;

  const allDisciplines = Array.from(new Set(classes.map((c) => c.discipline))).sort((a, b) =>
    a.localeCompare(b, "de")
  );

  const STORAGE_KEY = "mcfit_wien_gcal_de_v1";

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
          timeFilter: state.timeFilter,
          theme: state.theme
        })
      );
    } catch {
      // Ignorieren im privaten Modus
    }
  }

  const jsDayToKey = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const todayKey = jsDayToKey[new Date().getDay()] || "MO";
  const isMobileInit = window.innerWidth <= 820;

  const saved = loadPrefs();
  const state = {
    selectedGyms: new Set(saved?.selectedGyms || gyms.map((g) => g.id)),
    selectedDisciplines: new Set(saved?.selectedDisciplines || allDisciplines),
    timeFilter: saved?.timeFilter || "all",
    searchQuery: "",
    filtersVisible: !isMobileInit,
    theme: saved?.theme || "light",
    activeModalEvent: null
  };

  // DOM-Elemente
  const filtersPanel = document.getElementById("filtersPanel");
  const toggleFiltersBtn = document.getElementById("toggleFiltersBtn");
  const gymDirectoryGrid = document.getElementById("gymDirectoryGrid");
  const gymsDrawer = document.getElementById("gymsDrawer");
  const toggleGymsBtn = document.getElementById("toggleGymsBtn");
  const closeGymsBtn = document.getElementById("closeGymsBtn");
  const gymFiltersEl = document.getElementById("gymFilters");
  const disciplineFiltersEl = document.getElementById("disciplineFilters");
  const gcalHeaderEl = document.getElementById("gcalHeader");
  const gcalBodyEl = document.getElementById("gcalBody");
  const visibleCountEl = document.getElementById("visibleCount");
  const downloadAllBtn = document.getElementById("downloadAllBtn");
  const searchInput = document.getElementById("searchInput");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeIcon = document.getElementById("themeIcon");
  const toastEl = document.getElementById("toast");

  // Kurs-Detail Modal Elemente
  const eventModal = document.getElementById("eventModal");
  const closeEventModalBtn = document.getElementById("closeEventModalBtn");
  const eventModalBadge = document.getElementById("eventModalBadge");
  const eventModalDayTime = document.getElementById("eventModalDayTime");
  const eventModalTitle = document.getElementById("eventModalTitle");
  const eventModalGym = document.getElementById("eventModalGym");
  const eventModalAddress = document.getElementById("eventModalAddress");
  const eventModalMaps = document.getElementById("eventModalMaps");
  const eventModalIcsBtn = document.getElementById("eventModalIcsBtn");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function applyFiltersVisibility() {
    filtersPanel.classList.toggle("collapsed", !state.filtersVisible);
    toggleFiltersBtn.setAttribute("aria-expanded", String(state.filtersVisible));
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2800);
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

  function matchesTimeFilter(timeStr, filter) {
    if (filter === "all") return true;
    const hour = Number(timeStr.split(":")[0]);
    if (filter === "morning") return hour < 12;
    if (filter === "afternoon") return hour >= 12 && hour < 17;
    if (filter === "evening") return hour >= 17;
    return true;
  }

  function getFilteredClasses() {
    const q = state.searchQuery.trim().toLowerCase();
    return classes.filter((item) => {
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

  // Überlappende Termine in Google-Kalender-Spalten anordnen
  function layoutDayEvents(dayItems) {
    const events = dayItems
      .map((item) => {
        const start = timeToMinutes(item.time);
        const end = start + item.duration;
        return { item, start, end, col: 0, totalCols: 1 };
      })
      .sort((a, b) => a.start - b.start || b.end - a.end || a.item.gym.localeCompare(b.item.gym));

    // Zusammenhängende Kollisions-Cluster bilden
    const clusters = [];
    let currentCluster = [];
    let clusterEnd = -1;

    for (const ev of events) {
      if (currentCluster.length === 0 || ev.start < clusterEnd) {
        currentCluster.push(ev);
        clusterEnd = Math.max(clusterEnd, ev.end);
      } else {
        clusters.push(currentCluster);
        currentCluster = [ev];
        clusterEnd = ev.end;
      }
    }
    if (currentCluster.length > 0) clusters.push(currentCluster);

    for (const cluster of clusters) {
      const colEnds = [];
      for (const ev of cluster) {
        let placedCol = -1;
        for (let c = 0; c < colEnds.length; c++) {
          if (colEnds[c] <= ev.start) {
            placedCol = c;
            colEnds[c] = ev.end;
            break;
          }
        }
        if (placedCol === -1) {
          placedCol = colEnds.length;
          colEnds.push(ev.end);
        }
        ev.col = placedCol;
      }
      const total = colEnds.length;
      for (const ev of cluster) {
        ev.totalCols = total;
      }
    }

    return events;
  }

  function renderGymDirectory() {
    gymDirectoryGrid.innerHTML = gyms
      .map(
        (gym) => `
        <article class="gym-dir-card" style="--gym-border: ${gym.borderColor}">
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
        const gymId = btn.getAttribute("data-solo-gym");
        state.selectedGyms = new Set([gymId]);
        savePrefs();
        renderGymChips();
        renderCalendar();
        gymsDrawer.classList.add("hidden");
        toggleGymsBtn.setAttribute("aria-expanded", "false");
        showToast(`Zeige nur ${gymMap[gymId].name}`);
      });
    });
  }

  function renderGymChips() {
    gymFiltersEl.innerHTML = gyms
      .map((gym) => {
        const active = state.selectedGyms.has(gym.id);
        return `
          <button
            type="button"
            class="chip gym-chip ${active ? "active" : ""}"
            style="--gym-color: ${gym.color}; --gym-border: ${gym.borderColor}"
            data-gym="${gym.id}"
            aria-pressed="${active}"
          >
            <span class="chip-dot"></span>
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
        renderCalendar();
      });
    });
  }

  function renderDisciplineChips() {
    disciplineFiltersEl.innerHTML = allDisciplines
      .map((disc) => {
        const active = state.selectedDisciplines.has(disc);
        return `
          <button
            type="button"
            class="chip ${active ? "active" : ""}"
            data-disc="${disc}"
            aria-pressed="${active}"
          >
            <span>${disc}</span>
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
        renderDisciplineChips();
        renderCalendar();
      });
    });
  }

  function openEventModal(item) {
    const gym = gymMap[item.gym];
    const dayObj = days.find((d) => d.key === item.day);
    const endTime = addMinutes(item.time, item.duration);

    state.activeModalEvent = item;
    eventModalBadge.textContent = gym.badge;
    eventModalBadge.style.background = gym.color;
    eventModalBadge.style.color = gym.textColor;
    eventModalDayTime.textContent = `${dayObj.label} · ${item.time}–${endTime} Uhr (${item.duration} Min.)`;
    eventModalTitle.textContent = item.title;
    eventModalGym.textContent = gym.name;
    eventModalAddress.textContent = gym.address;
    eventModalMaps.href = gym.mapsUrl;

    eventModal.classList.remove("hidden");
  }

  function renderCalendar() {
    const filtered = getFilteredClasses();
    visibleCountEl.textContent = filtered.length;

    const byDay = Object.fromEntries(days.map((d) => [d.key, []]));
    for (const item of filtered) {
      if (byDay[item.day]) byDay[item.day].push(item);
    }

    // Kopfzeile Mo–So
    gcalHeaderEl.innerHTML =
      `<div class="gcal-corner">Zeit</div>` +
      days
        .map((d) => {
          const isToday = d.key === todayKey;
          const count = byDay[d.key].length;
          return `
            <div class="gcal-day-head ${isToday ? "is-today" : ""}">
              <span class="day-name-full">${d.label}</span>
              <span class="day-name-short">${d.short}</span>
              <span class="day-head-count">${count}</span>
            </div>
          `;
        })
        .join("");

    // Stundenlinien-HTML vorbereiten
    const totalHours = endHour - startHour;
    let timeLabelsHtml = "";
    let gridLinesHtml = "";

    for (let h = startHour; h < endHour; h++) {
      const topPct = (((h - startHour) * 60) / TOTAL_MIN) * 100;
      const halfPct = (((h - startHour) * 60 + 30) / TOTAL_MIN) * 100;
      const firstClass = h === startHour ? "first-hour" : "";
      timeLabelsHtml += `<div class="time-slot-label ${firstClass}" style="top: ${topPct}%">${String(h).padStart(2, "0")}:00</div>`;
      gridLinesHtml += `<div class="hour-line" style="top: ${topPct}%"></div>`;
      gridLinesHtml += `<div class="half-hour-line" style="top: ${halfPct}%"></div>`;
    }

    // Aktuelle Uhrzeit-Linie (Wien)
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const showNowLine = nowMin >= START_MIN && nowMin <= END_MIN;
    const nowTopPct = ((nowMin - START_MIN) / TOTAL_MIN) * 100;

    // 7 Tagesspalten rendern
    const laidOutByDay = {};
    const dayColsHtml = days
      .map((d) => {
        const isToday = d.key === todayKey;
        const laidOut = layoutDayEvents(byDay[d.key]);
        laidOutByDay[d.key] = laidOut;

        const eventsHtml = laidOut
          .map((ev, idx) => {
            const { item, start, end, col, totalCols } = ev;
            const gym = gymMap[item.gym];
            const topPct = Math.max(0, ((start - START_MIN) / TOTAL_MIN) * 100);
            const heightPct = Math.min(100 - topPct, ((end - start) / TOTAL_MIN) * 100);
            const leftPct = (col / totalCols) * 100;
            const widthPct = (1 / totalCols) * 100;
            const endTime = addMinutes(item.time, item.duration);
            const bgStyle =
              gym.id === "neu"
                ? ""
                : `--ev-bg: color-mix(in srgb, ${gym.color} 19%, var(--surface)); --ev-border: ${gym.borderColor};`;

            return `
              <button
                type="button"
                class="gcal-event gym-${gym.id}"
                style="top: ${topPct}%; height: ${heightPct}%; left: calc(${leftPct}% + 1px); width: calc(${widthPct}% - 2px); ${bgStyle}"
                data-ev-day="${d.key}"
                data-ev-idx="${idx}"
                title="${item.time}–${endTime} · ${item.title} (${gym.name})"
              >
                <div class="ev-line1">
                  <span class="ev-pill" style="background: ${gym.color}; color: ${gym.textColor}">${gym.badge}</span>
                  <span class="ev-title">${item.title}</span>
                </div>
                <div class="ev-line2">${item.time} · ${gym.shortName}</div>
              </button>
            `;
          })
          .join("");

        const nowMarker = isToday && showNowLine ? `<div class="now-line" style="top: ${nowTopPct}%"></div>` : "";

        return `
          <div class="gcal-day-col ${isToday ? "is-today" : ""}">
            ${gridLinesHtml}
            ${nowMarker}
            ${eventsHtml}
          </div>
        `;
      })
      .join("");

    gcalBodyEl.innerHTML = `<div class="gcal-time-col">${timeLabelsHtml}</div>` + dayColsHtml;

    // Klick-Handler für jeden Termin
    gcalBodyEl.querySelectorAll(".gcal-event").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dayKey = btn.getAttribute("data-ev-day");
        const idx = Number(btn.getAttribute("data-ev-idx"));
        const ev = laidOutByDay[dayKey]?.[idx];
        if (ev) openEventModal(ev.item);
      });
    });
  }

  // RFC 5545 .ics Kalenderdatei erzeugen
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

  // Event-Listener
  toggleFiltersBtn.addEventListener("click", () => {
    state.filtersVisible = !state.filtersVisible;
    applyFiltersVisibility();
  });

  toggleGymsBtn.addEventListener("click", () => {
    const isHidden = gymsDrawer.classList.toggle("hidden");
    toggleGymsBtn.setAttribute("aria-expanded", String(!isHidden));
  });

  closeGymsBtn.addEventListener("click", () => {
    gymsDrawer.classList.add("hidden");
    toggleGymsBtn.setAttribute("aria-expanded", "false");
  });

  gymsDrawer.addEventListener("click", (e) => {
    if (e.target === gymsDrawer) {
      gymsDrawer.classList.add("hidden");
      toggleGymsBtn.setAttribute("aria-expanded", "false");
    }
  });

  closeEventModalBtn.addEventListener("click", () => {
    eventModal.classList.add("hidden");
  });

  eventModal.addEventListener("click", (e) => {
    if (e.target === eventModal) eventModal.classList.add("hidden");
  });

  eventModalIcsBtn.addEventListener("click", () => {
    const item = state.activeModalEvent;
    if (!item) return;
    const gym = gymMap[item.gym];
    const dayObj = days.find((d) => d.key === item.day);
    const safeTitle = item.title.replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, "_").replace(/^_|_$/g, "");
    const filename = `${gym.name.replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, "_")}_${dayObj.short}_${item.time.replace(":", "")}_${safeTitle}.ics`;
    downloadIcs([item], filename, `${item.title} (${gym.shortName})`);
    showToast(`${item.title} (${dayObj.short} ${item.time}) heruntergeladen`);
    eventModal.classList.add("hidden");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      gymsDrawer.classList.add("hidden");
      eventModal.classList.add("hidden");
    }
  });

  document.getElementById("gymsAllBtn").addEventListener("click", () => {
    state.selectedGyms = new Set(gyms.map((g) => g.id));
    savePrefs();
    renderGymChips();
    renderCalendar();
  });

  document.getElementById("gymsNoneBtn").addEventListener("click", () => {
    state.selectedGyms.clear();
    savePrefs();
    renderGymChips();
    renderCalendar();
  });

  document.getElementById("classesAllBtn").addEventListener("click", () => {
    state.selectedDisciplines = new Set(allDisciplines);
    savePrefs();
    renderDisciplineChips();
    renderCalendar();
  });

  document.getElementById("classesNoneBtn").addEventListener("click", () => {
    state.selectedDisciplines.clear();
    savePrefs();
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
      renderCalendar();
    });
  });

  searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderCalendar();
  });

  downloadAllBtn.addEventListener("click", () => {
    const filtered = getFilteredClasses();
    if (filtered.length === 0) {
      showToast("Keine Kurse zum Exportieren ausgewählt.");
      return;
    }
    downloadIcs(filtered, "McFIT_Wien_Wochenplan.ics", "McFIT Wien Kursplan");
    showToast(`${filtered.length} wöchentliche Kurse exportiert`);
  });

  themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme(state.theme);
    savePrefs();
  });

  // Initialisierung
  applyTheme(state.theme);
  applyFiltersVisibility();
  renderGymDirectory();
  renderGymChips();
  renderDisciplineChips();
  renderCalendar();
})();
