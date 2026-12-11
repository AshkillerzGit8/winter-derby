/* =====================================================================
   WINTER DERBY · Season 1 · matches and results
   This is the file you update after every session.
   Easiest way: open admin.html, enter results, then Publish / Download.

   Each match:
     status   "scheduled" | "live" | "finished"
     score    null, or { "home": 2, "away": 1 }
     goals    [{ "team": "home"|"away", "player": "<player id>", "assist": "<player id>"|null, "min": 7, "og": false }]
              team = the side the goal counts for. For an own goal set og:true and
              player = the defender who put it in his own net.
     cards    [{ "player": "<player id>", "type": "Y"|"R", "min": 9 }]
     motm     "<player id>" or null   (man of the match)
     gk       optional { "home": "<player id>", "away": "<player id>" } if someone else kept goal
     provisional  true = fixture order not confirmed yet (shown as "Order TBC")
   ===================================================================== */
window.WD_UPDATED = "2026-12-10T19:08:38.469Z";
window.WD_MATCHES = [
    {"id":"md1-1","md":1,"kickoff":"2026-12-10T21:00:00+05:30","home":"frost-united","away":"north-pole-fc","status":"finished","score":{"home":3,"away":0},"goals":[{"team":"home","player":"anuraag","assist":"harsh","min":null,"og":false},{"team":"home","player":"anuraag","assist":null,"min":null,"og":false},{"team":"home","player":"anuraag","assist":null,"min":null,"og":false}],"cards":[],"motm":"anuraag","gk":{"home":"dipanshu","away":"laksh"}},
    {"id":"md1-2","md":1,"kickoff":"2026-12-10T21:15:00+05:30","home":"north-pole-fc","away":"merry-mavricks","status":"finished","score":{"home":0,"away":0},"goals":[],"cards":[],"motm":"aaditya","gk":{"home":"laksh","away":"horace"},"lineups":{"away":["rohan","bhailu","horace","nihar","neel","leon"]}},
    {"id":"md1-3","md":1,"kickoff":"2026-12-10T21:30:00+05:30","home":"grinchester-city","away":"frost-united","status":"finished","score":{"home":3,"away":1},"goals":[{"team":"home","player":"pratyakssh","assist":"ashish","min":null,"og":false},{"team":"home","player":"pratyakssh","assist":"ashish","min":null,"og":false},{"team":"home","player":"pratyakssh","assist":null,"min":null,"og":false},{"team":"away","player":"anuraag","assist":null,"min":null,"og":false}],"cards":[],"motm":"pratyakssh","gk":{"home":"jay","away":"dipanshu"}},
    {"id":"md1-4","md":1,"kickoff":"2026-12-10T21:45:00+05:30","home":"frost-united","away":"merry-mavricks","status":"finished","score":{"home":3,"away":3},"goals":[{"team":"away","player":"leon","assist":"neel","min":null,"og":false},{"team":"away","player":"leon","assist":"rohan","min":null,"og":false},{"team":"away","player":"neel","assist":"leon","min":null,"og":false},{"team":"home","player":"anuraag","assist":"shubh","min":null,"og":false},{"team":"home","player":"shubh","assist":"anuraag","min":null,"og":false},{"team":"home","player":"dipanshu","assist":null,"min":null,"og":false}],"cards":[],"motm":"dipanshu","gk":{"home":"dipanshu","away":"horace"},"lineups":{"away":["rohan","bhailu","horace","nihar","neel","leon"]}},
    {"id":"md1-5","md":1,"kickoff":"2026-12-10T22:00:00+05:30","home":"grinchester-city","away":"north-pole-fc","status":"finished","score":{"home":2,"away":2},"goals":[{"team":"home","player":"abhishek","assist":"ashish","min":0.34,"og":false},{"team":"home","player":"pratyakssh","assist":null,"min":null,"og":false},{"team":"away","player":"sharvil","assist":null,"min":null,"og":false},{"team":"away","player":"manav","assist":null,"min":null,"og":false}],"cards":[],"motm":"manav","gk":{"home":"jay","away":"laksh"}},
    {"id":"md1-6","md":1,"kickoff":"2026-12-10T22:15:00+05:30","home":"merry-mavricks","away":"grinchester-city","status":"finished","score":{"home":1,"away":1},"goals":[{"team":"home","player":"leon","assist":"rohan","min":null,"og":false},{"team":"away","player":"pratyakssh","assist":"ashish","min":null,"og":false}],"cards":[],"motm":null,"gk":{"home":"horace","away":"jay"},"lineups":{"home":["rohan","bhailu","horace","nihar","neel","leon"]}},
    {"id":"md2-1","md":2,"kickoff":"2026-12-15T21:00:00+05:30","home":"grinchester-city","away":"merry-mavricks","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md2-2","md":2,"kickoff":"2026-12-15T21:15:00+05:30","home":"north-pole-fc","away":"grinchester-city","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md2-3","md":2,"kickoff":"2026-12-15T21:30:00+05:30","home":"merry-mavricks","away":"frost-united","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md2-4","md":2,"kickoff":"2026-12-15T21:45:00+05:30","home":"merry-mavricks","away":"north-pole-fc","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md2-5","md":2,"kickoff":"2026-12-15T22:00:00+05:30","home":"frost-united","away":"grinchester-city","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md2-6","md":2,"kickoff":"2026-12-15T22:15:00+05:30","home":"north-pole-fc","away":"frost-united","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md3-1","md":3,"kickoff":"2026-12-23T21:00:00+05:30","home":"frost-united","away":"merry-mavricks","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md3-2","md":3,"kickoff":"2026-12-23T21:15:00+05:30","home":"merry-mavricks","away":"north-pole-fc","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md3-3","md":3,"kickoff":"2026-12-23T21:30:00+05:30","home":"grinchester-city","away":"north-pole-fc","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md3-4","md":3,"kickoff":"2026-12-23T21:45:00+05:30","home":"merry-mavricks","away":"grinchester-city","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md3-5","md":3,"kickoff":"2026-12-23T22:00:00+05:30","home":"north-pole-fc","away":"frost-united","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null},
    {"id":"md3-6","md":3,"kickoff":"2026-12-23T22:15:00+05:30","home":"grinchester-city","away":"frost-united","status":"scheduled","score":null,"goals":[],"cards":[],"motm":null}
];
