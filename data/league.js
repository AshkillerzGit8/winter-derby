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
      captain: "neel",
      about: "Merry Mavricks bring the noise. They play loud, play together and never miss a beat.",
      quote: "You can’t win together if you don’t work together.",
      quoteBy: "Nick Saban"
    },
    {
      id: "grinchester-city",
      name: "Grinchester City",
      short: "GRC",
      crest: "assets/crests/grinchester-city.svg",
      colors: { primary: "#2B5910", secondary: "#AF1F0D", deep: "#1D3D0B" },
      captain: "ashish",
      about: "Grinchester City steal the ball and the show. Every point they get, they earn.",
      quote: "The man on top of the mountain didn’t fall there.",
      quoteBy: "Vince Lombardi"
    },
    {
      id: "frost-united",
      name: "Frost United",
      short: "FRU",
      crest: "assets/crests/frost-united.svg",
      colors: { primary: "#00DBDB", secondary: "#000F91", deep: "#007A85" },
      captain: "dipanshu",
      about: "Frost United stay cool under pressure: calm on the ball, ice cold in front of goal.",
      quote: "It doesn’t matter what people say about me. I weather the storm.",
      quoteBy: "Terrell Owens"
    },
    {
      id: "north-pole-fc",
      name: "North Pole FC",
      short: "NPF",
      crest: "assets/crests/north-pole-fc.svg",
      colors: { primary: "#020F59", secondary: "#6AA0F7", deep: "#010833" },
      captain: "aaditya",
      about: "North Pole FC always know which way they’re heading: straight to the top.",
      quote: "Set your goals high, and don’t stop till you get there.",
      quoteBy: "Bo Jackson"
    }
  ],

  /* pos: G goalkeeper · D defender · M midfielder · A attacker */
  players: [
    { id: "vedant",     name: "Vedant",     club: "merry-mavricks",   pos: "A", element: "earth" },
    { id: "aaditya",    name: "Aaditya",    club: "north-pole-fc",    pos: "M", element: "water" },
    { id: "rohan",      name: "Rohan",      club: "merry-mavricks",   pos: "A", element: "snow"  },
    { id: "bhailu",     name: "Bhailu",     club: "merry-mavricks",   pos: "D", element: "earth" },
    { id: "horace",     name: "Horace",     club: "merry-mavricks",   pos: "G", element: "air"   },
    { id: "nihar",      name: "Nihar",      club: "merry-mavricks",   pos: "D", element: "water" },

    { id: "kartikey",   name: "Kartikey",   club: "grinchester-city", pos: "D", element: "air"   },
    { id: "pratyakssh", name: "Pratyakssh", club: "grinchester-city", pos: "A", element: "earth" },
    { id: "abhishek",   name: "Abhishek",   club: "grinchester-city", pos: "M", element: "fire"  },
    { id: "ashish",     name: "Ashish",     club: "grinchester-city", pos: "M", element: "water" },
    { id: "jay",        name: "Jay",        club: "grinchester-city", pos: "G", element: "snow"  },

    { id: "shubh",      name: "Shubh",      club: "frost-united",     pos: "A", element: "water" },
    { id: "dipanshu",   name: "Dipanshu",   club: "frost-united",     pos: "G", element: "earth" },
    { id: "anuraag",    name: "Anuraag",    club: "frost-united",     pos: "A", element: "air"   },
    { id: "harsh",      name: "Harsh",      club: "frost-united",     pos: "M", element: "fire"  },
    { id: "dhruv",      name: "Dhruv",      club: "frost-united",     pos: "D", element: "earth" },

    { id: "chaitanya",  name: "Chaitanya",  club: "north-pole-fc",    pos: "A", element: "fire"  },
    { id: "neel",       name: "Neel",       club: "merry-mavricks",   pos: "M", element: "air"   },
    { id: "shourya",    name: "Shourya",    club: "north-pole-fc",    pos: "A", element: "snow"  },
    { id: "sharvil",    name: "Sharvil",    club: "north-pole-fc",    pos: "D", element: "air"   },
    { id: "laksh",      name: "Laksh",      club: "north-pole-fc",    pos: "G", element: "fire"  },

    /* Winter Wildcards: hidden on the site until `entry` (IST), then shown with the WINTER WILDCARD label.
       `wildcard: "<ISO time>"` instead of true: shown as a normal player until that time, then as a wildcard (Leon plays MD1 for Frost United first).
       They only get default appearances for matches that kick off after their entry. */
    { id: "leon",       name: "Leon",       club: "merry-mavricks",   pos: "A", element: "snow", wildcard: "2026-12-11T00:00:00+05:30" },
    { id: "parshv",     name: "Parshv",     club: "north-pole-fc",    pos: "A", element: "snow", wildcard: true, entry: "2026-12-11T00:00:00+05:30" },
    { id: "sumedh",     name: "Sumedh",     club: "north-pole-fc",    pos: "A", element: "fire", wildcard: true, entry: "2026-12-16T00:00:00+05:30" }
  ],

  /* Substitutions by matchday: `in` plays that matchday in place of `out`, for `out`'s club.
     A player listed as `in` for their own club is a sub-only player: appearances only on the matchdays they are listed for.
     A regular listed as `in` for another club (Harsh, MD1) plays for that club that matchday and is back with their own after.
     A player listed as `out` sits out that matchday only (a line with no `in` just sits a player out). Marks (SUB + green triangle up, red triangle down)
     show from the day after the previous matchday until midnight at the end of the day after this one. */
  subs: [
    { md: 1, in: "nihar",  out: "vedant"   },
    { md: 1, in: "harsh",  out: "bhailu"   },
    { md: 1, in: "leon",   out: "harsh"    },
    { md: 2, in: "leon",   out: "rohan"    },
    { md: 2, in: "parshv", out: "shourya"  },
    { md: 3, in: "parshv", out: "dipanshu" },
    { md: 3, in: "sumedh", out: "parshv"   },
    { md: 3,               out: "shourya"  }
  ]
};
