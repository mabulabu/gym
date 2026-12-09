// McFIT Wien — Wöchentlicher Kursplan & Studio-Verzeichnis (v4)
// Diese Datei kann jederzeit bearbeitet werden, um Kurse oder Studios zu aktualisieren.

window.GYM_DATA = {
  version: 4,
  timezone: "Europe/Vienna",
  days: [
    { key: "MO", jsDay: 1, short: "Mo", label: "Montag" },
    { key: "TU", jsDay: 2, short: "Di", label: "Dienstag" },
    { key: "WE", jsDay: 3, short: "Mi", label: "Mittwoch" },
    { key: "TH", jsDay: 4, short: "Do", label: "Donnerstag" },
    { key: "FR", jsDay: 5, short: "Fr", label: "Freitag" },
    { key: "SA", jsDay: 6, short: "Sa", label: "Samstag" },
    { key: "SU", jsDay: 0, short: "So", label: "Sonntag" }
  ],
  // Kurznamen für kompakte Kacheln (Klick zeigt immer den vollen Namen)
  shortTitles: {
    "Bauch Beine Po": "BBP",
    "Bauch Beine Po Express": "BBP Exp",
    "Total Body Workout": "TBW",
    "Hyrox Workout": "Hyrox",
    "Mobility Express": "Mob. Exp",
    "STRONG Nation®": "STRONG",
    "McFIT: Step": "Step",
    "Back (50min)": "Back 50",
    "Zumba®": "Zumba"
  },
  gyms: [
    {
      id: "neu",
      badge: "NEU",
      name: "McFIT Wien-Neubau",
      shortName: "Neubau",
      address: "Mariahilfer Str. 96, 1070 Wien",
      hours: "24 Stunden geöffnet",
      color: "#FACC15",
      borderColor: "#CA8A04",
      textColor: "#111827",
      lightBg: "#FEF08A",
      darkBg: "#EAB308",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=McFIT+Wien+Neubau+Mariahilfer+Str.+96+1070+Wien"
    },
    {
      id: "vio",
      badge: "VIO",
      name: "McFIT Wien Vio Plaza",
      shortName: "Vio Plaza",
      address: "Schönbrunner Str. 230, 1120 Wien",
      hours: "24 Stunden geöffnet",
      color: "#E11D48",
      borderColor: "#BE123C",
      textColor: "#FFFFFF",
      lightBg: "#FFE4E6",
      darkBg: "#4C0519",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=McFIT+WIEN+VIO+PLAZA+Sch%C3%B6nbrunner+Str.+230+1120+Wien"
    },
    {
      id: "lug",
      badge: "LUG",
      name: "McFIT Wien-Lugnercity",
      shortName: "Lugnercity",
      address: "Gablenzg. 5/13, 1150 Wien",
      hours: "24 Stunden geöffnet",
      color: "#2563EB",
      borderColor: "#1D4ED8",
      textColor: "#FFFFFF",
      lightBg: "#DBEAFE",
      darkBg: "#172554",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=McFIT+Wien+Lugnercity+Gablenzgasse+5+1150+Wien"
    },
    {
      id: "wie",
      badge: "WIE",
      name: "McFIT Wien-Wienerberg",
      shortName: "Wienerberg",
      address: "Triester Str. 64, 1100 Wien",
      hours: "24 Stunden geöffnet",
      color: "#EA580C",
      borderColor: "#C2410C",
      textColor: "#FFFFFF",
      lightBg: "#FFEDD5",
      darkBg: "#431407",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=McFIT+Wien+Wienerberg+Triester+Str.+64+1100+Wien"
    },
    {
      id: "jag",
      badge: "JÄG",
      name: "McFIT Wien Jägerstraße",
      shortName: "Jägerstr.",
      address: "Jägerstraße 66, 1200 Wien",
      hours: "24 Stunden geöffnet",
      color: "#7C3AED",
      borderColor: "#6D28D9",
      textColor: "#FFFFFF",
      lightBg: "#EDE9FE",
      darkBg: "#2E1065",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=McFIT+Wien+J%C3%A4gerstra%C3%9Fe+66+1200+Wien"
    },
    {
      id: "flo",
      badge: "FLO",
      name: "McFIT Wien-Floridsdorf",
      shortName: "Floridsdorf",
      address: "Brünner Str. 73a, 1210 Wien",
      hours: "24 Stunden geöffnet",
      color: "#0D9488",
      borderColor: "#0F766E",
      textColor: "#FFFFFF",
      lightBg: "#CCFBF1",
      darkBg: "#042F2E",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=McFIT+Wien+Floridsdorf+Br%C3%BCnner+Str.+73a+1210+Wien"
    }
  ],
  classes: [
    // --- McFIT Wien Vio Plaza ---
    { gym: "vio", day: "MO", time: "10:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "vio", day: "MO", time: "11:00", duration: 50, title: "Yoga", discipline: "Yoga" },
    { gym: "vio", day: "MO", time: "17:30", duration: 50, title: "Zumba®", discipline: "Zumba®" },
    { gym: "vio", day: "MO", time: "18:30", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "vio", day: "MO", time: "19:30", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "vio", day: "MO", time: "20:00", duration: 50, title: "Mobility", discipline: "Mobility" },

    { gym: "vio", day: "TU", time: "10:30", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "vio", day: "TU", time: "11:30", duration: 20, title: "Bauch Beine Po Express", discipline: "Bauch Beine Po" },
    { gym: "vio", day: "TU", time: "12:30", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "vio", day: "TU", time: "17:30", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "vio", day: "TU", time: "18:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "vio", day: "TU", time: "19:00", duration: 50, title: "Yoga", discipline: "Yoga" },

    { gym: "vio", day: "WE", time: "10:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "vio", day: "WE", time: "11:00", duration: 50, title: "Zumba®", discipline: "Zumba®" },
    { gym: "vio", day: "WE", time: "16:00", duration: 60, title: "Hyrox Workout", discipline: "Hyrox Workout" },
    { gym: "vio", day: "WE", time: "17:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "vio", day: "WE", time: "18:00", duration: 50, title: "Bauch Beine Po", discipline: "Bauch Beine Po" },
    { gym: "vio", day: "WE", time: "19:00", duration: 50, title: "Yoga", discipline: "Yoga" },

    { gym: "vio", day: "TH", time: "16:00", duration: 60, title: "Hyrox Workout", discipline: "Hyrox Workout" },
    { gym: "vio", day: "TH", time: "17:00", duration: 50, title: "Zumba®", discipline: "Zumba®" },
    { gym: "vio", day: "TH", time: "18:00", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "vio", day: "TH", time: "19:00", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "vio", day: "TH", time: "19:30", duration: 50, title: "Bauch Beine Po", discipline: "Bauch Beine Po" },

    { gym: "vio", day: "FR", time: "10:00", duration: 50, title: "Zumba®", discipline: "Zumba®" },
    { gym: "vio", day: "FR", time: "11:00", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "vio", day: "FR", time: "11:30", duration: 20, title: "Back", discipline: "Back" },
    { gym: "vio", day: "FR", time: "16:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "vio", day: "FR", time: "17:00", duration: 50, title: "Yoga", discipline: "Yoga" },
    { gym: "vio", day: "FR", time: "18:00", duration: 50, title: "Dance", discipline: "Dance" },

    { gym: "vio", day: "SU", time: "09:30", duration: 50, title: "Yoga", discipline: "Yoga" },
    { gym: "vio", day: "SU", time: "10:30", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "vio", day: "SU", time: "11:30", duration: 50, title: "Yoga", discipline: "Yoga" },

    // --- McFIT Wien-Lugnercity ---
    { gym: "lug", day: "MO", time: "17:30", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "lug", day: "MO", time: "18:30", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "lug", day: "MO", time: "19:30", duration: 50, title: "Bauch Beine Po", discipline: "Bauch Beine Po" },
    { gym: "lug", day: "MO", time: "20:30", duration: 20, title: "Mobility Express", discipline: "Mobility" },

    { gym: "lug", day: "TU", time: "09:00", duration: 50, title: "Bauch Beine Po", discipline: "Bauch Beine Po" },
    { gym: "lug", day: "TU", time: "10:00", duration: 50, title: "Mobility", discipline: "Mobility" },
    { gym: "lug", day: "TU", time: "17:30", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "lug", day: "TU", time: "18:00", duration: 50, title: "McFIT: Step", discipline: "Step" },
    { gym: "lug", day: "TU", time: "19:00", duration: 50, title: "Yoga", discipline: "Yoga" },

    { gym: "lug", day: "WE", time: "18:00", duration: 50, title: "Back (50min)", discipline: "Back" },
    { gym: "lug", day: "WE", time: "19:00", duration: 50, title: "Dance", discipline: "Dance" },
    { gym: "lug", day: "WE", time: "20:00", duration: 50, title: "Yoga", discipline: "Yoga" },

    { gym: "lug", day: "TH", time: "10:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "lug", day: "TH", time: "11:00", duration: 20, title: "Mobility Express", discipline: "Mobility" },
    { gym: "lug", day: "TH", time: "17:30", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "lug", day: "TH", time: "18:30", duration: 60, title: "Shape", discipline: "Shape" },
    { gym: "lug", day: "TH", time: "19:30", duration: 50, title: "Zumba®", discipline: "Zumba®" },

    { gym: "lug", day: "FR", time: "09:00", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "lug", day: "FR", time: "10:00", duration: 50, title: "Mobility", discipline: "Mobility" },
    { gym: "lug", day: "FR", time: "17:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "lug", day: "FR", time: "18:00", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "lug", day: "FR", time: "18:30", duration: 20, title: "Back", discipline: "Back" },

    { gym: "lug", day: "SU", time: "10:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "lug", day: "SU", time: "11:00", duration: 60, title: "Yoga", discipline: "Yoga" },

    // --- McFIT Wien-Neubau ---
    { gym: "neu", day: "MO", time: "09:00", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "neu", day: "MO", time: "10:00", duration: 50, title: "Mobility", discipline: "Mobility" },
    { gym: "neu", day: "MO", time: "17:00", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "neu", day: "MO", time: "17:30", duration: 20, title: "Back", discipline: "Back" },
    { gym: "neu", day: "MO", time: "18:00", duration: 50, title: "Dance", discipline: "Dance" },
    { gym: "neu", day: "MO", time: "19:00", duration: 50, title: "Pump", discipline: "Pump" },

    { gym: "neu", day: "TU", time: "17:00", duration: 50, title: "Dance", discipline: "Dance" },
    { gym: "neu", day: "TU", time: "18:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "neu", day: "TU", time: "19:00", duration: 50, title: "Mobility", discipline: "Mobility" },

    { gym: "neu", day: "WE", time: "09:00", duration: 50, title: "Yoga", discipline: "Yoga" },
    { gym: "neu", day: "WE", time: "10:00", duration: 50, title: "Dance", discipline: "Dance" },
    { gym: "neu", day: "WE", time: "17:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "neu", day: "WE", time: "18:00", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "neu", day: "WE", time: "19:00", duration: 50, title: "Mobility", discipline: "Mobility" },

    { gym: "neu", day: "TH", time: "09:30", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "neu", day: "TH", time: "10:30", duration: 50, title: "Yoga", discipline: "Yoga" },
    { gym: "neu", day: "TH", time: "17:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "neu", day: "TH", time: "18:00", duration: 50, title: "Pilates", discipline: "Pilates" },

    { gym: "neu", day: "FR", time: "10:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "neu", day: "FR", time: "11:00", duration: 20, title: "HIIT", discipline: "HIIT" },
    { gym: "neu", day: "FR", time: "11:30", duration: 20, title: "Back", discipline: "Back" },

    { gym: "neu", day: "SA", time: "10:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "neu", day: "SA", time: "11:00", duration: 50, title: "Yoga", discipline: "Yoga" },

    // --- McFIT Wien-Wienerberg ---
    { gym: "wie", day: "MO", time: "11:00", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "wie", day: "MO", time: "12:00", duration: 50, title: "Mobility", discipline: "Mobility" },
    { gym: "wie", day: "MO", time: "18:00", duration: 60, title: "Capoeira", discipline: "Capoeira" },
    { gym: "wie", day: "MO", time: "19:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "wie", day: "MO", time: "20:00", duration: 50, title: "Mobility", discipline: "Mobility" },

    { gym: "wie", day: "TU", time: "16:00", duration: 50, title: "Bauch Beine Po", discipline: "Bauch Beine Po" },
    { gym: "wie", day: "TU", time: "17:00", duration: 50, title: "Mobility", discipline: "Mobility" },
    { gym: "wie", day: "TU", time: "18:00", duration: 50, title: "Zumba®", discipline: "Zumba®" },
    { gym: "wie", day: "TU", time: "19:00", duration: 50, title: "STRONG Nation®", discipline: "STRONG Nation®" },

    { gym: "wie", day: "WE", time: "18:00", duration: 50, title: "STRONG Nation®", discipline: "STRONG Nation®" },
    { gym: "wie", day: "WE", time: "19:00", duration: 50, title: "Zumba®", discipline: "Zumba®" },

    { gym: "wie", day: "TH", time: "10:00", duration: 60, title: "Capoeira", discipline: "Capoeira" },
    { gym: "wie", day: "TH", time: "11:00", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "wie", day: "TH", time: "18:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "wie", day: "TH", time: "19:00", duration: 60, title: "Capoeira", discipline: "Capoeira" },
    { gym: "wie", day: "TH", time: "20:00", duration: 50, title: "Yoga", discipline: "Yoga" },

    { gym: "wie", day: "FR", time: "10:00", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "wie", day: "FR", time: "11:00", duration: 20, title: "Mobility Express", discipline: "Mobility" },
    { gym: "wie", day: "FR", time: "17:00", duration: 50, title: "Zumba®", discipline: "Zumba®" },
    { gym: "wie", day: "FR", time: "18:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "wie", day: "FR", time: "19:00", duration: 50, title: "Mobility", discipline: "Mobility" },

    { gym: "wie", day: "SA", time: "10:00", duration: 50, title: "Yoga", discipline: "Yoga" },
    { gym: "wie", day: "SA", time: "18:00", duration: 50, title: "Yoga", discipline: "Yoga" },

    { gym: "wie", day: "SU", time: "09:30", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "wie", day: "SU", time: "10:00", duration: 50, title: "Bauch Beine Po", discipline: "Bauch Beine Po" },
    { gym: "wie", day: "SU", time: "11:00", duration: 50, title: "Mobility", discipline: "Mobility" },

    // --- McFIT Wien Jägerstraße ---
    { gym: "jag", day: "MO", time: "09:00", duration: 50, title: "Cycle", discipline: "Cycle" },
    { gym: "jag", day: "MO", time: "09:00", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "jag", day: "MO", time: "10:00", duration: 50, title: "Mobility", discipline: "Mobility" },
    { gym: "jag", day: "MO", time: "17:30", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "jag", day: "MO", time: "18:00", duration: 50, title: "Cycle", discipline: "Cycle" },
    { gym: "jag", day: "MO", time: "18:30", duration: 50, title: "Yoga", discipline: "Yoga" },

    { gym: "jag", day: "TU", time: "08:00", duration: 50, title: "Cycle", discipline: "Cycle" },
    { gym: "jag", day: "TU", time: "18:00", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "jag", day: "TU", time: "19:00", duration: 50, title: "Bauch Beine Po", discipline: "Bauch Beine Po" },
    { gym: "jag", day: "TU", time: "20:00", duration: 50, title: "Mobility", discipline: "Mobility" },

    { gym: "jag", day: "WE", time: "18:00", duration: 50, title: "Mobility", discipline: "Mobility" },
    { gym: "jag", day: "WE", time: "19:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },

    { gym: "jag", day: "TH", time: "09:00", duration: 50, title: "Cycle", discipline: "Cycle" },
    { gym: "jag", day: "TH", time: "18:00", duration: 50, title: "Cycle", discipline: "Cycle" },
    { gym: "jag", day: "TH", time: "18:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "jag", day: "TH", time: "19:00", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "jag", day: "TH", time: "19:30", duration: 20, title: "Back", discipline: "Back" },

    { gym: "jag", day: "FR", time: "09:00", duration: 50, title: "Cycle", discipline: "Cycle" },
    { gym: "jag", day: "FR", time: "10:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "jag", day: "FR", time: "18:30", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "jag", day: "FR", time: "19:30", duration: 50, title: "Yoga", discipline: "Yoga" },

    // --- McFIT Wien-Floridsdorf ---
    { gym: "flo", day: "MO", time: "18:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "flo", day: "MO", time: "19:00", duration: 50, title: "Zumba®", discipline: "Zumba®" },
    { gym: "flo", day: "MO", time: "20:00", duration: 50, title: "Mobility", discipline: "Mobility" },

    { gym: "flo", day: "TU", time: "09:30", duration: 50, title: "Bauch Beine Po", discipline: "Bauch Beine Po" },
    { gym: "flo", day: "TU", time: "10:00", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "flo", day: "TU", time: "10:30", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "flo", day: "TU", time: "17:30", duration: 20, title: "Back", discipline: "Back" },
    { gym: "flo", day: "TU", time: "18:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "flo", day: "TU", time: "19:00", duration: 60, title: "Box", discipline: "Box" },
    { gym: "flo", day: "TU", time: "19:00", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "flo", day: "TU", time: "19:30", duration: 50, title: "Pilates", discipline: "Pilates" },

    { gym: "flo", day: "WE", time: "17:30", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "flo", day: "WE", time: "18:00", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "flo", day: "WE", time: "19:00", duration: 60, title: "Box", discipline: "Box" },
    { gym: "flo", day: "WE", time: "19:00", duration: 50, title: "Zumba®", discipline: "Zumba®" },
    { gym: "flo", day: "WE", time: "20:00", duration: 50, title: "Mobility", discipline: "Mobility" },

    { gym: "flo", day: "TH", time: "09:30", duration: 50, title: "Pump", discipline: "Pump" },
    { gym: "flo", day: "TH", time: "10:30", duration: 50, title: "Pilates", discipline: "Pilates" },
    { gym: "flo", day: "TH", time: "18:00", duration: 50, title: "Dance", discipline: "Dance" },
    { gym: "flo", day: "TH", time: "19:00", duration: 60, title: "Box", discipline: "Box" },
    { gym: "flo", day: "TH", time: "19:00", duration: 50, title: "Yoga", discipline: "Yoga" },

    { gym: "flo", day: "FR", time: "09:30", duration: 50, title: "Yoga", discipline: "Yoga" },
    { gym: "flo", day: "FR", time: "10:30", duration: 20, title: "Back", discipline: "Back" },
    { gym: "flo", day: "FR", time: "18:00", duration: 60, title: "Box", discipline: "Box" },
    { gym: "flo", day: "FR", time: "18:00", duration: 50, title: "Total Body Workout", discipline: "Total Body Workout" },
    { gym: "flo", day: "FR", time: "19:00", duration: 20, title: "Sixpack", discipline: "Sixpack" },
    { gym: "flo", day: "FR", time: "19:30", duration: 50, title: "Mobility", discipline: "Mobility" }
  ]
};
