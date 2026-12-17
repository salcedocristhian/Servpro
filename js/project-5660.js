/* =========================================================
   PROJECT DATA — one job, one object. The app only draws what is in here.
   Today this file is filled by hand from the 5660 emails, the Xactimate estimates (Nov 20, 2026)
   and Coastal IEC's report (Dec 9, 2026, revised). Tomorrow a connector fills the same shape.
   ========================================================= */
const PROJECT = {
  id:"5660-collins-hallways",
  name:"5660 Collins Ave", scope:"Hallway mold remediation · floors 2 to PH",
  user:{ name:"Ismel", company:"SERVPRO Team Hrbek-Iglesias", legal:"Property Recovery Group, Inc.", license:"FL Mold Remediator MRSR5459", iicrc:"153769" },
  approver:{ name:"Cristhian Salcedo", company:"MTD", role:"General Contractor" },
  assessor:{ company:"Coastal IEC", people:"Kim · Lesley", report:"Dec 9, 2026 · revised" },
  wings:{ spine:"Lobby Access", left:"West Wing", right:"East Wing" },
  /* Coastal names hallways by compass; which plan wing each one is still needs a field check */
  coastalWing:{ North:"spine", West:"left", South:"right" },
  floors:["2","3","4","5","6","7","8","9","10","11","12","14","15","16","17","18","19","20","21","PH"],
  planOf:f => f === "PH" ? "21" : +f <= 15 ? "2-15" : +f <= 20 ? "16-20" : "21",

  /* Coastal IEC findings */
  outsideAir:187,
  clearance:{ air:500, waterMolds:2, surface:1000, cladAsp:200, rh:"50% ± 5%", material:"below 14%" },
  air:{ 3:[["West",120,"Stachybotrys found"]], 5:[["South",1893]], 6:[["South",107,"Chaetomium found"]], 7:[["West",840]], 17:[["North",867]], 18:[["North",213,"normal"],["West",213,"normal"]], 19:[["North",173,"Chaetomium found"]], 20:[["West",787]] },
  swabs:{ 4:"1,271,720 /cm² · incl. Stachybotrys 659,400", 7:"12,717,000 /cm²", 17:"565,200 /cm²" },
  moisture:{ 18:["West","window sill"], 20:["West","window sill"], 21:["West","subfloor under carpet"] },
  labPending:{ 2:"Category 3 sample at the lab", 11:"Subfloor sample at the lab", 21:"Surface sample at the lab" },
  noAccess:[3,4,6,8,9,10,15,17,18],

  /* Servpro's own numbers */
  sketch:{ wallsSF:2105.93, ceilingSF:941.79, floorSF:925.27, perimLF:255.29, source:"DocuSketch, Grand Total Areas ÷ floors" },
  xactWalls:{ 2:1190, 3:1190, 4:1120, 5:1190, 6:1190, 7:1400, 8:1540, 9:1050, 10:1015, 11:1190, 12:1120, 14:1050, 15:1785, 16:1785, 17:1120, 18:1330, 19:1050, 20:1330, 21:1610, PH:2240 },
  estimates:[
    { id:"FIFTYSIXHMR2-6CHANGE", title:"Mold remediation, floors 2–6", total:39351.03, date:"11/20/2026", annex:"annex/xactimate-2-6.pdf", pages:15 },
    { id:"FIFTYSIXHMR7-11DEMO", title:"Mold remediation, floors 7–11", total:39880.23, date:"11/20/2026" },
    { id:"FIFTYSIX12-PHDEMO", title:"Mold remediation, floors 12–PH", total:82283.47, date:"11/20/2026" },
    { id:"FIFTYSIXRECONPHASE1", title:"Reconstruction, drywall and paint, 2–PH", total:387041.60, date:"11/20/2026" },
  ],
  estimate26:{
    id:"FIFTYSIXHMR2-6CHANGE", annex:"annex/xactimate-2-6.pdf", pages:15, priceList:"FLMI8X_APR26", date:"11/20/2026", perFloor:7635.92, bond:1171.43, subtotal:38179.60, total:39351.03,
    cats:[["General demolition",19222.00],["Hazardous material remediation",14378.40],["Cleaning",5750.63]],
    lines:[
      ["Equipment setup, take down, and monitoring","Crew time to set up and remove the equipment",2,"HR",0,89.49,178.98],
      ["Add for HEPA filter (negative air exhaust fan)","Filter for the negative-air machine",0.5,"EA",0,216.00,108.00],
      ["Neg. air fan / Air scrubber, Large (per 24 hr)","Air scrubbers cleaning the air in the work area",12,"DA",0,126.60,1519.20],
      ["Tear out wet drywall, cleanup, bag, Cat 3","Remove affected drywall, bagged for disposal",1340,"SF",2.16,0,2894.40],
      ["Cleaning, Remediation Technician, per hour","3 technicians x 4 hours of remediation cleaning",12,"HR",0,76.32,915.84],
      ["Containment Barrier / Airlock / Decon. Chamber","Plastic containment with airlock",650,"SF",0,1.36,884.00],
      ["Peel & seal zipper, heavy duty","Zipper doors for the containment",10,"EA",0,18.55,185.50],
      ["Dumpster load, approx. 30 yards","Debris haul-off",1,"EA",950.00,0,950.00],
    ],
    floors:[["2",1190,150,1340],["3",1190,150,1340],["4",1120,150,1340],["5",1190,150,1340],["6",1190,150,1340]],
    flags:[
      ["Floor 4 quantity","The notes give 1,120 SF of walls + 150 SF of ceiling = 1,270 SF. The line bills 1,340 SF, the same as the other floors. Difference: 70 SF, $151.20.","Annex A, p. 5"],
      ["Air scrubber days","The line bills 12 equipment-days per floor. The note says 3 scrubbers for 3 days, which is 9. The estimate itself asks to clarify this.","Annex A, pp. 2–3"],
      ["Copied finding notes","The findings note on floors 3, 4, 5 and 6 reads “2th Floor”. Each floor should carry its own findings.","Annex A, pp. 4–6"],
      ["Payment schedule","0% deposit, 0% progress, 100% on completion and receipt of the final clearance report. With stricter clearance criteria, that is a long wait.","Annex A, p. 2"],
    ],
  },

  /* The plan ahead: Coastal's protocol, per containment */
  stages:[
    { k:"prep",    t:"Prep",              d:"Fix the moisture source. Isolate the HVAC vents.", src:"Coastal protocol", priced:"no" },
    { k:"contain", t:"Containment",       d:"6-mil poly, airlock, HEPA air scrubbers. Negative pressure 5 Pa, 4 air changes per hour. Fire watch on.", src:"Coastal protocol · your estimate", priced:"yes" },
    { k:"carpet",  t:"Carpet out",        d:"Carpet, pad and tack strip removed and bagged as Category 3. Plywood exposed.", src:"Coastal protocol · approved Nov 6", priced:"separate" },
    { k:"demo",    t:"Demolition",        d:"Drywall and baseboards out, 2 ft past visible mold or moisture. Framing, insulation and ceiling cavities checked.", src:"Coastal protocol", priced:"partly" },
    { k:"ply",     t:"Plywood",           d:"Affected subfloor cut out and replaced. Materials below 14% moisture.", src:"Coastal protocol", priced:"no" },
    { k:"air",     t:"Air quality",       d:"HEPA vacuum, damp wipe, antimicrobial. Dehumidify to 50% RH ± 5%. HVAC cleaned by a licensed contractor.", src:"Coastal protocol", priced:"partly" },
    { k:"clear",   t:"Coastal clearance", d:"No visible mold, no active moisture. Air 500 /m³ or less. Chaetomium and Stachybotrys 2 or less.", src:"Coastal, revised Dec 9", priced:"by Coastal" },
    { k:"rebuild", t:"Rebuild",           d:"New drywall, finish and paint. Sprinklers, alarm and lobby doors. Fire watch lifted when the walls pass.", src:"Your recon estimate", priced:"yes" },
    { k:"newcarpet", t:"New carpet",      d:"Waiting on the Association: material, vote and order.", src:"Association decision", priced:"not yours" },
  ],
  waves:[["2","3","4"],["5","6","7"],["8","9","10"],["11","12","14"],["15","16","17"],["18","19","20"],["21","PH"]],
  crew2:["5 South","7 West","17 North","20 West"],
  rules:["3 floors max · fire watch until walls pass","Coastal clears each containment","Rebuild only after written clearance"],

  /* What Ismel sends Cristhian for approval */
  packages:[
    { id:"A", t:"Re-price to Coastal's protocol", when:"Before mobilizing", items:[
      ["Revised estimate by floor, entered in Xactimate", false], ["What changed vs. the Nov 20 estimates", true], ["Unit prices for hidden conditions: plywood, framing", false], ["Schedule of values with milestones per containment", false], ["Estimate summary PDF", true] ] },
    { id:"B", t:"Before you start", when:"Once", items:[
      ["Certificate of insurance, current", false], ["Mold remediator license and IICRC", true], ["Performance bond at the new amount", false], ["Work plan by wave: floors, crews, outlets", true], ["Containment plan per protocol", false] ] },
    { id:"C", t:"Containment close-out", when:"Each containment", items:[
      ["Ready-for-clearance notice", false], ["Daily log: pressure, RH, material moisture, scrubber hours", false], ["Photos before, during, after, by floor and wing", false], ["Hidden conditions found, measured and photographed", false], ["Waste disposal manifests", false] ] },
    { id:"D", t:"Payment request", when:"Each milestone", items:[
      ["Invoice against the schedule of values", false], ["Coastal clearance for the containments billed", false], ["Partial lien release", false], ["Quantity backup for unit-price items", false] ] },
    { id:"E", t:"Desiccant rental", when:"Monthly", items:[
      ["Invoice with exact on-site dates", true], ["Month 1 clarified: Inv 4960639 vs. MTD's 30-day line", false] ] },
    { id:"F", t:"Project close-out", when:"At the end", items:[
      ["Final clearance by floor", false], ["Remediation warranty", true], ["Final lien release", false], ["Retainage request", false] ] },
  ],
  disclaimer:"Generated by ÓNIX for SERVPRO Team Hrbek-Iglesias from field progress records and the mold assessor's reports. Remediation planning document. Not a construction or engineering drawing. Do not scale; field measure governs.",
};

/* =========================================================
   CONNECTORS — every source has the same three verbs. Today they answer from PROJECT.
   Swap the inside of one for a real API call and no screen changes.
   ========================================================= */
const CONNECTORS = (() => {
  const local = (name, reads, prepares) => ({ name, live:false, reads, prepares,
    async read(){ return PROJECT; },
    async propose(item){ return { ok:true, item, note:"Draft prepared. Waiting for approval." }; },
    async send(item){ return { ok:true, simulated:true, item }; } });
  return {
    Outlook:   local("Outlook",   "5660 threads you are on",             "Replies and approval packages"),
    Gmail:     local("Gmail",     "Mail you forward",                    "Replies"),
    Xactimate: local("Xactimate", "Estimate PDFs and exports",           "Lines to add, with quantities"),
    DocuSketch:local("DocuSketch","Floor sketches and areas",            "Plans for reports"),
    QuickBooks:local("QuickBooks","Invoices and payments",               "Invoice drafts, duplicate checks"),
    DASH:      local("DASH",      "Job record and documents",            "Document checklist per containment"),
    Excel:     local("Excel",     "Logs and trackers",                   "Daily log tables"),
    CompanyCam:local("CompanyCam","Site photos by floor and wing",       "Photo sets per containment"),
    WhatsApp:  local("WhatsApp",  "Crew updates you forward",            "Status replies"),
    Calendar:  local("Calendar",  "Site visits and inspections",         "Clearance visits with Coastal"),
  };
})();
