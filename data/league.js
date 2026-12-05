/* =====================================================================
   WINTER DERBY · Season 1 · league data (clubs, players, season)
   Edit this file when a squad or club detail changes.
   Results go in data/matches.js (use admin.html to edit them).
   ===================================================================== */
window.WD_LEAGUE = {
  season: {
    name: "Winter Derby",
    edition: "Season 1",
    organiser: "A.F.A · Almost Premier League",
    year: 2026,
    timezone: "IST (UTC+05:30)",
    points: { win: 3, draw: 1, loss: 0 },
    tiebreakers: ["Points", "Goal difference", "Goals scored", "Head-to-head points", "Club name"],
    matchdays: [
      { id: 1, date: "2026-12-10", label: "Matchday 1", day: "Thursday 10 December" },
      { id: 2, date: "2026-12-15", label: "Matchday 2", day: "Tuesday 15 December" },
      { id: 3, date: "2026-12-23", label: "Matchday 3", day: "Wednesday 23 December" }
    ]
  },

  /* Elements come from the APL flags shown beside each name on the squad posts */
  elements: {
    earth: { label: "Earth", color: "#3E9B4F" },
    water: { label: "Water", color: "#2D55C8" },
    fire:  { label: "Fire",  color: "#E0312B" },
    air:   { label: "Air",   color: "#8A8F96" },
    snow:  { label: "Snow",  color: "#50F279" }
  },

  positions: { G: "Goalkeeper", D: "Defender", M: "Midfielder", A: "Attacker" },

  clubs: [
    {
      id: "merry-mavricks",
      name: "Merry Mavricks",
      short: "MMV",
      crest: "assets/crests/merry-mavricks.svg",
      colors: { primary: "#730000", secondary: "#EAF6AD", deep: "#5A0000" },
      captain: "bhailu",
      emblem: "A hollow-body archtop guitar inside a double-ring roundel, with a four-arm snowflake below",
      crestStyle: "Winged shield with an arched swallowtail ribbon",
      lettering: "Exo 2 SemiBold",
      about: "Red and cream, built around a guitar. The Mavricks' shield carries the club name on an arched ribbon, a tilted archtop guitar in the centre roundel and a snowflake at the base."
    },
    {
      id: "grinchester-city",
      name: "Grinchester City",
      short: "GRC",
      crest: "assets/crests/grinchester-city.svg",
      colors: { primary: "#2B5910", secondary: "#AF1F0D", deep: "#1D3D0B" },
      captain: "ashish",
      emblem: "A nutcracker soldier juggling a football, under a holly sprig and three stars",
      crestStyle: "Roundel with a bulged shield and candy-cane base",
      lettering: "Alfa Slab One",
      about: "Green, red and white. City's roundel holds a shield with a nutcracker mascot keeping a football up, three stars on the chief, holly on top and candy-cane stripes in the point."
    },
    {
      id: "frost-united",
      name: "Frost United",
      short: "FRU",
      crest: "assets/crests/frost-united.svg",
      colors: { primary: "#00DBDB", secondary: "#000F91", deep: "#007A85" },
      captain: "dipanshu",
      emblem: "A sunburst over the FROST name band, a downward chevron and four snowflakes",
      crestStyle: "Pointed shield with sunburst panel",
      lettering: "Protest Strike",
      about: "Ice cyan and navy. United's pointed shield has a sunburst at the top, FROST across a wide band, a chevron with an arrow and snowflakes along its arms, with UNITED at the point."
    },
    {
      id: "north-pole-fc",
      name: "North Pole FC",
      short: "NPF",
      crest: "assets/crests/north-pole-fc.svg",
      colors: { primary: "#020F59", secondary: "#6AA0F7", deep: "#010833" },
      captain: "neel",
      emblem: "A sixteen-point compass rose, with ARCTIC at the base",
      crestStyle: "Heater shield",
      lettering: "Sans display",
      about: "Navy and ice blue. North Pole's shield carries a compass rose pointing the way north, with ARCTIC set along the base."
    }
  ],

  /* pos: G goalkeeper · D defender · M midfielder · A attacker */
  players: [
    { id: "vedant",     name: "Vedant",     club: "merry-mavricks",   pos: "A", element: "earth" },
    { id: "aaditya",    name: "Aaditya",    club: "merry-mavricks",   pos: "M", element: "water" },
    { id: "rohan",      name: "Rohan",      club: "merry-mavricks",   pos: "A", element: "snow"  },
    { id: "bhailu",     name: "Bhailu",     club: "merry-mavricks",   pos: "D", element: "earth" },
    { id: "horace",     name: "Horace",     club: "merry-mavricks",   pos: "G", element: "air"   },

    { id: "kartikey",   name: "Kartikey",   club: "grinchester-city", pos: "D", element: "air"   },
    { id: "pratyakssh", name: "Pratyakssh", club: "grinchester-city", pos: "A", element: "earth" },
    { id: "abhishek",   name: "Abhishek",   club: "grinchester-city", pos: "M", element: "fire"  },
    { id: "ashish",     name: "Ashish",     club: "grinchester-city", pos: "M", element: "water" },
    { id: "jay",        name: "Jay",        club: "grinchester-city", pos: "G", element: "snow"  },

    { id: "shubh",      name: "Shubh",      club: "frost-united",     pos: "A", element: "water" },
    { id: "dipanshu",   name: "Dipanshu",   club: "frost-united",     pos: "G", element: "earth" },
    { id: "anuraag",    name: "Anuraag",    club: "frost-united",     pos: "A", element: "air"   },
    { id: "harsh",      name: "Harsh",      club: "frost-united",     pos: "M", element: "fire"  },
    { id: "dhruv",      name: "Dhruv",      club: "frost-united",     pos: "M", element: "earth" },

    { id: "chaitanya",  name: "Chaitanya",  club: "north-pole-fc",    pos: "A", element: "fire"  },
    { id: "neel",       name: "Neel",       club: "north-pole-fc",    pos: "M", element: "air"   },
    { id: "shourya",    name: "Shourya",    club: "north-pole-fc",    pos: "A", element: "snow"  },
    { id: "sharvil",    name: "Sharvil",    club: "north-pole-fc",    pos: "M", element: "air"   },
    { id: "laksh",      name: "Laksh",      club: "north-pole-fc",    pos: "D", element: "fire"  }
  ]
};
