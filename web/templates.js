// Starter layouts: a few complete, buildable designs to open instead of a bare frame. Each is an
// ordinary layout document (the same intent-only JSON a share link carries), so opening one is
// opening a file -- and every one is checked buildable by the smoke test, against the rules.
// Names and blurbs are i18n keys: tpl.<id> and tpl.<id>.sub. Optional view (camera direction) and
// zoom (< 1 = closer) set the thumbnail's camera.
const doc = (scene, nodes) => ({ app: "igt-planner", v: 1, scene, nodes });

export const TEMPLATES = [
  {
    // The smallest real setup: one three-unit frame at sitting height, a burner and three trays, two
    // chairs. Nothing hooked on -- the frame and its slots, which is where every design starts.
    id: "first",
    doc: doc("meadow", [
      { i: 1, sku: "CK-149", leg: "CK-113", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-450R-US", span: 2, start: 0 }, { sku: "CK-085", span: 2, start: 2 },
        { sku: "CK-026", span: 1, start: 4 }, { sku: "CK-251", span: 1, start: 5 }] },
      { i: 2, sku: "LV-077GY", x: -300, z: -700, rot: 0 },
      { i: 3, sku: "LV-077RD", x: 300, z: -700, rot: 0 },
    ]),
  },
  {
    // One four-unit frame at standing height: a burner, the BBQ box, a box and a tray for the
    // things you reach for, and a bamboo board off the end to put a plate down.
    id: "cook",
    doc: doc("meadow", [
      { i: 1, sku: "CK-150", leg: "CK-114", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-450R-US", span: 2, start: 0 }, { sku: "CK-025", span: 1, start: 2 },
        { sku: "CK-026", span: 1, start: 3 }, { sku: "CK-160", span: 4, start: 4 }] },
      { i: 2, sku: "CK-116TL", host: 1, edge: "end+x" },
    ]),
  },
  {
    // Two frames end to end, long bamboo at one end and a corner at the other: a kitchen with a
    // double burner, the BBQ box, and a run of trays. The second frame shares the first one's
    // legs at the joint (the default end to end), so the two stand on six legs, not eight.
    id: "kitchen",
    doc: doc("forest", [
      { i: 1, sku: "CK-150", leg: "CK-114", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-230", span: 4, start: 0 }, { sku: "CK-160", span: 4, start: 4 }] },
      { i: 2, sku: "CK-149", leg: "CK-114", host: 1, edge: "end+x", placements: [
        { sku: "CK-225", span: 2, start: 0 }, { sku: "CK-085", span: 2, start: 2 },
        { sku: "CK-226", span: 1, start: 4 }, { sku: "CK-251", span: 1, start: 5 }] },
      { i: 3, sku: "CK-117TL", host: 1, edge: "end-x" },
      { i: 4, sku: "CK-118TR", host: 2, edge: "end+x" },
    ]),
  },
  {
    // An L: a cooking frame, a corner, and a second frame off the corner's bracket (on its own
    // four legs), with a long bamboo board to finish the run.
    id: "lshape",
    doc: doc("meadow", [
      { i: 1, sku: "CK-150", leg: "CK-114", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-450R-US", span: 2, start: 0 }, { sku: "CK-160", span: 4, start: 2 },
        { sku: "CK-026", span: 1, start: 6 }, { sku: "CK-025", span: 1, start: 7 }] },
      { i: 2, sku: "CK-119TR", host: 1, edge: "end+x" },
      { i: 3, sku: "CK-149", leg: "CK-114", host: 2, edge: "bracket", placements: [
        { sku: "CK-085", span: 2, start: 0 }, { sku: "CK-126TR", span: 4, start: 2 }] },
      { i: 4, sku: "CK-117TR", host: 3, edge: "end+x" },
    ]),
  },
  {
    // Stand to cook, sit to eat: a standing frame joined one rung down to a sitting-height frame.
    // The planner adds the Height Adjuster (CK-151) that makes the step.
    id: "step",
    doc: doc("forest", [
      { i: 1, sku: "CK-150", leg: "CK-114", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-230", span: 4, start: 0 }, { sku: "CK-025", span: 1, start: 4 },
        { sku: "CK-026", span: 1, start: 5 }, { sku: "CK-085", span: 2, start: 6 }] },
      { i: 2, sku: "CK-149", leg: "CK-113", host: 1, edge: "end+x", step: 1, placements: [
        { sku: "CK-126TR", span: 4, start: 0 }, { sku: "CK-125TR", span: 2, start: 4 }] },
      { i: 3, sku: "LV-077GY", x: 800, z: -700, rot: 0 },
      { i: 4, sku: "LV-077GY", x: 1150, z: -700, rot: 0 },
    ]),
  },
  {
    // A slide-in board along the long rail: more table without more length.
    id: "slide",
    doc: doc("beach", [
      { i: 1, sku: "CK-149", leg: "CK-113", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-450R-US", span: 2, start: 0 }, { sku: "CK-085", span: 2, start: 2 },
        { sku: "CK-226", span: 1, start: 4 }, { sku: "CK-251", span: 1, start: 5 }] },
      { i: 2, sku: "CK-153TR", host: 1, edge: "rail+z" },
    ]),
  },
  {
    // Solo and light: the collapsible two-unit frame on 400mm legs, a grill burner, a low chair.
    id: "solo",
    doc: doc("forest", [
      { i: 1, sku: "CK-902", leg: "CK-112", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-355", span: 2, start: 0 }, { sku: "CK-226", span: 1, start: 2 },
        { sku: "CK-251", span: 1, start: 3 }] },
      { i: 2, sku: "LV-091", x: 0, z: -650, rot: 0 },
    ]),
  },
  {
    // A family kitchen under a Takibi Tarp Hexa M: the tarp is drawn to size, so you can see
    // the table, the chairs and the people fit under it.
    id: "tarp",
    // Its guy ropes reach metres out, so "all of it" would leave the table a speck: frame in close,
    // low enough to see under the roof.
    view: [.8, .3, 1], zoom: .4,
    doc: doc("meadow", [
      { i: 1, sku: "TP-440", x: 0, z: 0, rot: 0 },
      { i: 2, sku: "CK-150", leg: "CK-113", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-450R-US", span: 2, start: 0 }, { sku: "CK-126TR", span: 4, start: 2 },
        { sku: "CK-085", span: 2, start: 6 }] },
      { i: 3, sku: "CK-116TR", host: 2, edge: "end+x" },
      { i: 4, sku: "LV-077GY", x: -300, z: -700, rot: 0 },
      { i: 5, sku: "LV-077RD", x: 300, z: -700, rot: 0 },
      { i: 6, sku: "FIG-ADULT", x: -1100, z: 150, rot: Math.PI / 2 },
      { i: 7, sku: "FIG-CHILD", x: -1050, z: -350, rot: Math.PI / 2 },
    ]),
  },
  {
    // The Jikaro around a Takibi, bamboo on two sides, two chairs at the fire.
    id: "fire",
    doc: doc("night", [
      { i: 1, sku: "ST-050", config: "long_in", bridge: false, x: 0, z: 0, rot: 0 },
      { i: 2, sku: "ST-032RS", host: 1, edge: "opening" },
      { i: 3, sku: "CK-116TL", host: 1, edge: "jik+x" },
      { i: 4, sku: "CK-116TL", host: 1, edge: "jik-x" },
      { i: 5, sku: "LV-085", x: -380, z: 1300, rot: Math.PI },
      { i: 6, sku: "LV-085", x: 380, z: 1300, rot: Math.PI },
    ]),
  },
  {
    // Low style: the frame on 400mm legs, a burner and a wide bamboo insert, cushions on the ground.
    id: "low",
    doc: doc("beach", [
      { i: 1, sku: "CK-150", leg: "CK-112", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-450R-US", span: 2, start: 0 }, { sku: "CK-126TR", span: 4, start: 2 },
        { sku: "CK-085", span: 2, start: 6 }] },
      { i: 2, sku: "CK-116TL", host: 1, edge: "end+x" },
      { i: 3, sku: "TM-096GR", x: -250, z: 650, rot: 0, config: "round" },
      { i: 4, sku: "TM-096OR", x: 450, z: 650, rot: 0, config: "round" },
      { i: 5, sku: "FIG-ADULT", x: -250, z: 680, rot: Math.PI, pose: "ground" },
    ]),
  },

  // ---- Snow Peak store layouts (by: "sp") -------------------------------------------------------
  // Rebuilt from the staff layouts on Snow Peak Japan's "Snow Peak Layout System" page (SP_SOURCE),
  // each from its photographs and its "利用アイテム" list (the list also carries colour variants and
  // unrelated gear, so the photographs decide). Buffered 2026-12-02 in data/buffer/official-layouts/.
  // What the catalogue cannot draw is left out: tableware, lanterns, the Takudo's own top plate, the
  // tent. The grid shows these under their own heading, with a link to the page.
  {
    // Osaka Rinku, styling 61247486 ("王道のIGTハイスタイルキッチンレイアウト"): the Four Unit Frame at
    // 830 with the Long table off its end -- "全幅約2.2m" (1096 + 1096) -- a double burner at the far
    // end, the Gabbing Stand under the frame and the long folding shelf under the board.
    id: "sp-kitchen", by: "sp", src: "https://ec.snowpeak.co.jp/staff/styling/detail/?id=61247486",
    doc: doc("meadow", [
      { i: 1, sku: "CK-150", leg: "CK-114", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-230", span: 4, start: 0 }, { sku: "CK-085", span: 2, start: 4 },
        { sku: "CK-085", span: 2, start: 6 }] },
      { i: 2, sku: "CK-117TR", host: 1, edge: "end+x" },
      { i: 3, sku: "DB-030", x: 250, z: 0, rot: 0 },
      { i: 4, sku: "LV-066TR", x: 1100, z: 0, rot: 0 },
    ]),
  },
  {
    // Tosashimizu, styling 37970835 ("自由に組める不朽の名作！IGT"), the 830 "bar counter": a Four and a
    // Three Unit Frame end to end (grill burner, flat burner, a bamboo insert), a table at the far
    // end, and at the near end two right corners turning the run back on itself -- the photographs'
    // semicircle -- into a bamboo counter along the kitchen, closed by a left corner.
    id: "sp-counter", by: "sp", src: "https://ec.snowpeak.co.jp/staff/styling/detail/?id=37970835",
    doc: doc("meadow", [
      { i: 1, sku: "CK-150", leg: "CK-114", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-355", span: 2, start: 0 }, { sku: "CK-085", span: 2, start: 2 },
        { sku: "GS-450R-US", span: 2, start: 4 }, { sku: "CK-085", span: 2, start: 6 }] },
      { i: 2, sku: "CK-149", leg: "CK-114", host: 1, edge: "end+x", placements: [
        { sku: "CK-126TR", span: 4, start: 0 }, { sku: "CK-085", span: 2, start: 4 }] },
      { i: 3, sku: "CK-116TR", host: 1, edge: "end-x" },
      { i: 4, sku: "CK-119TR", host: 2, edge: "end+x" },
      { i: 5, sku: "CK-119TR", host: 4, edge: "bracket" },
      { i: 6, sku: "CK-117TR", host: 5, edge: "bracket" },
      { i: 7, sku: "CK-116TR", host: 6, edge: "bracket" },
      { i: 8, sku: "CK-118TR", host: 7, edge: "bracket" },
      { i: 9, sku: "LV-077RD", x: -250, z: 1250, rot: Math.PI },
      { i: 10, sku: "LV-077RD", x: 350, z: 1250, rot: Math.PI },
      { i: 11, sku: "LV-077GY", x: 950, z: 1250, rot: Math.PI },
    ]),
  },
  {
    // Osaka Rinku, styling 57112388 (Zeyz Pro.): "IGTテーブルを2連結" -- the collapsible 3 and 2 Unit
    // frames end to end on 400mm legs, the Takudo hanging in the 2 Unit, a grill burner and a flat
    // burner in the 3 Unit, the half slide-top on the rail, a Takibi My Table, two low chairs.
    id: "sp-duo", by: "sp", src: "https://ec.snowpeak.co.jp/staff/styling/detail/?id=57112388",
    doc: doc("beach", [
      { i: 1, sku: "CK-903", leg: "CK-112", x: 0, z: 0, rot: 0, placements: [
        { sku: "CK-085", span: 2, start: 0 }, { sku: "GS-355", span: 2, start: 2 },
        { sku: "GS-450R-US", span: 2, start: 4 }] },
      { i: 2, sku: "CK-902", leg: "CK-112", host: 1, edge: "end-x", placements: [
        { sku: "CK-026", span: 1, start: 0 }, { sku: "KH-002BK", span: 3, start: 1 }] },
      { i: 3, sku: "CK-153TR", host: 1, edge: "rail-z" },
      { i: 4, sku: "LV-039", x: -1500, z: 0, rot: 0 },
      { i: 5, sku: "LV-091", x: 200, z: -800, rot: 0 },
      { i: 6, sku: "LV-093", x: -500, z: 800, rot: Math.PI },
    ]),
  },
  {
    // Tosashimizu, styling 47074816 (Amenity Dome M + Hexa L): the IGT Low Style Set (FK-329) -- a
    // Three Unit Frame on 400mm legs -- with a flat burner and two trays, a low chair either side.
    id: "sp-low", by: "sp", src: "https://ec.snowpeak.co.jp/staff/styling/detail/?id=47074816",
    doc: doc("meadow", [
      { i: 1, sku: "CK-149", leg: "CK-112", x: 0, z: 0, rot: 0, placements: [
        { sku: "GS-450R-US", span: 2, start: 0 }, { sku: "CK-085", span: 2, start: 2 },
        { sku: "CK-085", span: 2, start: 4 }] },
      { i: 2, sku: "LV-091", x: -350, z: -750, rot: 0 },
      { i: 3, sku: "LV-091", x: 350, z: 750, rot: Math.PI },
    ]),
  },
];

/** Where the "sp" layouts come from: Snow Peak Japan's Layout System page. */
export const SP_SOURCE = "https://ec.snowpeak.co.jp/s/feature/LP/hfno/snow_peak_layout_system.html";
