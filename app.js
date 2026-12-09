(function () {
  const { days, gyms, classes } = window.GYM_DATA;
  const gymMap = Object.fromEntries(gyms.map((g) => [g.id, g]));

  // Unique sorted disciplines
  const allDisciplines = Array.from(new Set(classes.map((c) => c.discipline))).sort((a, b) =>
    a.localeCompare(b)
  );

  const STORAGE_KEY = "mcfit_wien_schedule_prefs_v1";

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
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
      // Ignore storage errors in private mode
    }
  }

  // Default mobile day to today's day of week
  const jsDayToKey = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const todayKey = jsDayToKey[new Date().getDay()] || "MO";

  const saved = loadPrefs();
  const state = {
    selectedGyms: new Set(saved?.selectedGyms || gyms.map((g) => g.id)),
    selectedDisciplines: new Set(saved?.selectedDisciplines || allDisciplines),
    timeFilter: saved?.timeFilter || "all",
    searchQuery: "",
    activeMobileDay: todayKey,
    theme: saved?.theme || "light"
  };

  // DOM Elements
  const gymDirectoryGrid = document.getElementById("gymDirectoryGrid");
  const gymsDrawer = document.getElementById("gymsDrawer");
  const toggleGymsBtn = document.getElementById("toggleGymsBtn");
  const closeGymsBtn = document.getElementById("closeGymsBtn");
  const gymFiltersEl = document.getElementById("gymFilters");
  const disciplineFiltersEl = document.getElementById("disciplineFilters");
  const mobileDayNavEl = document.getElementById("mobileDayNav");
  const scheduleBoardEl = document.getElementById("scheduleBoard");
  const visibleCountEl = document.getElementById("visibleCount");
  const downloadAllBtn = document.getElementById("downloadAllBtn");
  const searchInput = document.getElementById("searchInput");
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
    }, 2800);
  }

  function addMinutes(timeStr, minsToAdd) {
    const [h, m] = timeStr.split(":").map(Number);
    const total = h * 60 + m + minsToAdd;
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

  // Render Gym Directory Drawer
  function renderGymDirectory() {
    gymDirectoryGrid.innerHTML = gyms
      .map(
        (gym) => `
        <article class="gym-dir-card" style="--gym-color: ${gym.color}">
          <div>
            <div class="gym-dir-title">
              <span class="gym-badge" style="background: ${gym.color}">${gym.badge}</span>
              <span>${gym.name}</span>
            </div>
            <p class="gym-dir-meta">${gym.address} · ${gym.hours}</p>
          </div>
          <div class="gym-dir-actions">
            <a class="maps-link" href="${gym.mapsUrl}" target="_blank" rel="noopener noreferrer">
              Open in Google Maps ↗
            </a>
            <button class="solo-btn" type="button" data-solo-gym="${gym.id}">
              Only this studio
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
        renderSchedule();
        gymsDrawer.classList.add("hidden");
        toggleGymsBtn.setAttribute("aria-expanded", "false");
        showToast(`Showing only ${gymMap[gymId].name}`);
      });
    });
  }

  // Render Gym Filter Chips
  function renderGymChips() {
    gymFiltersEl.innerHTML = gyms
      .map((gym) => {
        const active = state.selectedGyms.has(gym.id);
        return `
          <button
            type="button"
            class="chip gym-chip ${active ? "active" : ""}"
            style="--gym-color: ${gym.color}"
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
        renderSchedule();
      });
    });
  }

  // Render Discipline Filter Chips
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
        renderSchedule();
      });
    });
  }

  // Render Weekly Board & Mobile Day Tabs
  function renderSchedule() {
    const filtered = getFilteredClasses();
    visibleCountEl.textContent = filtered.length;

    // Group by day and sort chronologically
    const byDay = Object.fromEntries(days.map((d) => [d.key, []]));
    for (const item of filtered) {
      if (byDay[item.day]) {
        byDay[item.day].push(item);
      }
    }
    for (const dayKey of Object.keys(byDay)) {
      byDay[dayKey].sort((a, b) => a.time.localeCompare(b.time) || a.gym.localeCompare(b.gym));
    }

    // Mobile day tabs
    mobileDayNavEl.innerHTML = days
      .map((d) => {
        const count = byDay[d.key].length;
        const active = state.activeMobileDay === d.key;
        return `
          <button
            type="button"
            class="day-tab ${active ? "active" : ""}"
            data-day-tab="${d.key}"
            aria-pressed="${active}"
          >
            <span>${d.short}</span>
            <span class="tab-count">${count}</span>
          </button>
        `;
      })
      .join("");

    mobileDayNavEl.querySelectorAll("[data-day-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeMobileDay = btn.getAttribute("data-day-tab");
        renderSchedule();
      });
    });

    // 7-day columns
    scheduleBoardEl.innerHTML = days
      .map((d) => {
        const list = byDay[d.key];
        const isMobileActive = state.activeMobileDay === d.key;
        const cardsHtml =
          list.length === 0
            ? `<div class="empty-day">No matching classes</div>`
            : list
                .map((item, idx) => {
                  const gym = gymMap[item.gym];
                  const endTime = addMinutes(item.time, item.duration);
                  const itemId = `${d.key}-${idx}`;
                  return `
                    <article class="class-card" style="--gym-color: ${gym.color}">
                      <div class="card-top">
                        <span class="card-time">${item.time}–${endTime} <span class="card-dur">(${item.duration}m)</span></span>
                        <span class="gym-badge" style="background: ${gym.color}">${gym.badge}</span>
                      </div>
                      <div class="card-title">${item.title}</div>
                      <div class="card-bottom">
                        <span class="card-gym-name" title="${gym.name}">${gym.shortName}</span>
                        <button class="card-ics-btn" type="button" data-single-day="${d.key}" data-single-idx="${idx}" title="Download .ics for this weekly class">
                          + .ics
                        </button>
                      </div>
                    </article>
                  `;
                })
                .join("");

        return `
          <section class="day-column ${isMobileActive ? "mobile-active" : ""}" aria-label="${d.label}">
            <header class="day-col-header">
              <h3>${d.label}</h3>
              <span class="day-count-badge">${list.length}</span>
            </header>
            <div class="day-cards">${cardsHtml}</div>
          </section>
        `;
      })
      .join("");

    // Bind single-card .ics buttons
    scheduleBoardEl.querySelectorAll("[data-single-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dayKey = btn.getAttribute("data-single-day");
        const idx = Number(btn.getAttribute("data-single-idx"));
        const item = byDay[dayKey][idx];
        if (!item) return;
        const gym = gymMap[item.gym];
        const safeTitle = item.title.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");
        const filename = `${gym.name.replace(/[^a-zA-Z0-9]+/g, "_")}_${dayKey}_${item.time.replace(":", "")}_${safeTitle}.ics`;
        downloadIcs([item], filename, `${item.title} (${gym.shortName})`);
        showToast(`Downloaded ${item.title} (${dayKey} ${item.time})`);
      });
    });
  }

  // Generate and download RFC 5545 .ics calendar file
  function downloadIcs(classList, filename, calName) {
    const dayDateMap = Object.fromEntries(days.map((d) => [d.key, d.sampleDate]));
    const nowStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//McFIT Wien Weekly Schedule//EN",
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
        `DESCRIPTION:Duration: ${item.duration} min at ${gym.name} (${gym.address})`,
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

  // Event Listeners
  toggleGymsBtn.addEventListener("click", () => {
    const isHidden = gymsDrawer.classList.toggle("hidden");
    toggleGymsBtn.setAttribute("aria-expanded", String(!isHidden));
  });

  closeGymsBtn.addEventListener("click", () => {
    gymsDrawer.classList.add("hidden");
    toggleGymsBtn.setAttribute("aria-expanded", "false");
  });

  document.getElementById("gymsAllBtn").addEventListener("click", () => {
    state.selectedGyms = new Set(gyms.map((g) => g.id));
    savePrefs();
    renderGymChips();
    renderSchedule();
  });

  document.getElementById("gymsNoneBtn").addEventListener("click", () => {
    state.selectedGyms.clear();
    savePrefs();
    renderGymChips();
    renderSchedule();
  });

  document.getElementById("classesAllBtn").addEventListener("click", () => {
    state.selectedDisciplines = new Set(allDisciplines);
    savePrefs();
    renderDisciplineChips();
    renderSchedule();
  });

  document.getElementById("classesNoneBtn").addEventListener("click", () => {
    state.selectedDisciplines.clear();
    savePrefs();
    renderDisciplineChips();
    renderSchedule();
  });

  document.querySelectorAll(".time-pill").forEach((pill) => {
    if (pill.getAttribute("data-time") === state.timeFilter) {
      pill.classList.add("active");
    } else {
      pill.classList.remove("active");
    }
    pill.addEventListener("click", () => {
      document.querySelectorAll(".time-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.timeFilter = pill.getAttribute("data-time");
      savePrefs();
      renderSchedule();
    });
  });

  searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderSchedule();
  });

  downloadAllBtn.addEventListener("click", () => {
    const filtered = getFilteredClasses();
    if (filtered.length === 0) {
      showToast("No classes selected to export.");
      return;
    }
    downloadIcs(filtered, "McFIT_Wien_Custom_Schedule.ics", "McFIT Wien Custom Schedule");
    showToast(`Exported ${filtered.length} weekly recurring class(es)`);
  });

  themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme(state.theme);
    savePrefs();
  });

  // Initial Render
  applyTheme(state.theme);
  renderGymDirectory();
  renderGymChips();
  renderDisciplineChips();
  renderSchedule();
})();
