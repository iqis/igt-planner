// The smoke test: boot the planner in a real headless Chrome and walk the flows a guest
// walks -- load, place, hook, share, undo -- plus the invariants that regress silently
// (console errors, and the on-demand renderer actually idling). Run with `npm run smoke`;
// exits non-zero on the first failure. ~15 seconds.
//
// puppeteer-core drives the Chrome/Edge already on this machine -- nothing is downloaded,
// which is the whole reason it is puppeteer-core and not playwright. The server is its own
// instance on a scratch port, so a running dev server on 8812 is neither needed nor touched.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const PORT = 8817;
// SMOKE_ROOT=dist runs the same walk against the public build (scripts/build_public.py): no bench
// there, and one extra check -- that the page never asked for a photograph.
const SERVE_ROOT = process.env.SMOKE_ROOT ? join(ROOT, process.env.SMOKE_ROOT) : ROOT;
const PUBLIC = SERVE_ROOT !== ROOT;
// The prod build holds other makers' inserts back (build_public.py HOLD_THIRD_PARTY, owner 2026-12-02).
const HOLD_THIRD = process.env.SMOKE_ROOT === "dist";
const BASE = `http://127.0.0.1:${PORT}`;

const BROWSERS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];

// Console noise that is BY DESIGN, not a failure: the bench's 403 on /anno (the tailnet
// server is deliberately read-only -- Chrome's resource-error text carries the 403 body,
// not the URL, hence the second pattern) and hotlinked gallery thumbnails lapsing remotely.
const IGNORABLE = msg =>
  msg.includes("/anno") || msg.includes("annotation writes are off")
  || msg.includes("img.snowpeak") || msg.includes("cdn.shopify");

let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "  ok " : "FAIL "} ${name}${ok || !detail ? "" : ` — ${detail}`}`);
  if (!ok) failures++;
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- the rules engine, no browser ---------------------------------------------------------------
// web/core.js is what an agent (or scripts/igt.mjs) calls. It must load in plain Node -- no DOM, no
// three -- and give the planner's answers: a good layout is buildable, a bad one says why.
{
  const core = await import("../web/core.js");
  const { readFileSync } = await import("node:fs");
  const cat = f => JSON.parse(readFileSync(join(ROOT, "catalog", f), "utf8"));
  core.loadCatalog({ catalog: cat("igt-catalog.json"), colors: cat("colors.json"),
    textures: cat("textures.json"), fittings: cat("frame_fittings.json") });
  const good = core.evaluate({ app: "igt-planner", v: 1, nodes: [
    { i: 1, sku: "CK-150", leg: "CK-114", x: 0, z: 0, rot: 0, placements: [{ sku: "GS-450R-US", span: 2, start: 0 }] },
    { i: 2, sku: "CK-116TR", host: 1, edge: "end+x" }] });
  check("core: a good layout is buildable", good.buildable && good.bill.lines.length >= 4,
    JSON.stringify(good.problems));
  check("core: a hooked board is placed off its host", good.nodes[1].x_mm > 900 && good.nodes[1].top_mm === good.nodes[0].top_mm,
    JSON.stringify(good.nodes[1]));
  const bad = core.evaluate({ app: "igt-planner", v: 1, nodes: [
    { i: 1, sku: "CK-150", leg: "CK-114", x: 0, z: 0, rot: 0, placements: [{ sku: "GS-355", span: 2, start: 7 }] },
    { i: 2, sku: "LV-077GY", host: 1, edge: "end+x" }] });
  check("core: a bad layout says why", !bad.buildable && bad.problems.length >= 2, JSON.stringify(bad.problems));
  // the 400mm datum: a frame on the Low leg (CK-112) meets the Jikaro FLUSH -- no step, no warning
  const jik = core.evaluate({ app: "igt-planner", v: 1, nodes: [
    { i: 1, sku: "ST-050", x: 0, z: 0, rot: 0, config: "long_in" },
    { i: 2, sku: "CK-902", leg: "CK-112", host: 1, edge: "jik+x" }] });
  check("core: Low-leg frame is flush with the Jikaro", jik.buildable && !jik.problems.length
    && jik.nodes.every(n => n.top_mm === 400), JSON.stringify({ p: jik.problems, tops: jik.nodes.map(n => n.top_mm) }));
  // the part page's two lists come from the same rules as the menus: a box goes in a frame's bay,
  // a frame takes boards at its ends
  // the tarp is cloth, pitched taut: the ridge runs pole top to pole top with only a gentle dip, and
  // raising the wings on sub-poles buys covered ground
  const tarp = await import("../web/tarp.js");
  const hexaL = tarp.solvePitch("TP-862", {}), raised = tarp.solvePitch("TP-862", { left: 1900, right: 1900 });
  // pitched taut (mains first -- no longer the default), the ridge is locked nearly straight
  const tautL = tarp.solvePitch("TP-862", { order: "mains" });
  const ridgeOff = (() => { const T = tautL.anchors.find(a => a.name === "T").at, B = tautL.anchors.find(a => a.name === "B").at;
    return Math.max(...tautL.ridge.map(i => tautL.pts[i]).map(p => {
      const s = (p.z - B.z) / (T.z - B.z); return Math.abs(p.y - (B.y + s * (T.y - B.y))); })); })();
  check("tarp: a taut ridge dips only gently", tautL.ok && ridgeOff > 50 && ridgeOff < 200, `${ridgeOff.toFixed(0)} mm below the pole-to-pole line`);
  const one = tarp.solvePitch("TP-862", { corners: { NR: 1900 } });
  const ys = Object.fromEntries(one.anchors.filter(a => a.role === "corner").map(a => [a.name, Math.round(a.at.y)]));
  const y0 = Object.fromEntries(hexaL.anchors.filter(a => a.role === "corner").map(a => [a.name, Math.round(a.at.y)]));
  check("tarp: one sub-pole lifts one corner", one.ok && ys.NR > 1850
    && ["NL", "WR", "WL"].every(k => Math.abs(ys[k] - y0[k]) < 150), `${JSON.stringify(ys)} vs ${JSON.stringify(y0)}`);
  // the calibration: Snow Peak publishes the Hexa L's guyed footprint, 780 x 1220 cm -- the solved
  // cloth, ropes of the manual's lengths and their pegs land within 10% of it
  check("tarp: Hexa L pegs out where Snow Peak says (780 x 1220 cm)",
    Math.abs(hexaL.guyed.w / 7800 - 1) < 0.1 && Math.abs(hexaL.guyed.d / 12200 - 1) < 0.1,
    `${(hexaL.guyed.w / 1000).toFixed(2)} x ${(hexaL.guyed.d / 1000).toFixed(2)} m`);
  check("tarp: sub-poles on the wings cover more ground", raised.ok && raised.area_m2 > hexaL.area_m2 + 1,
    `${hexaL.area_m2.toFixed(1)} -> ${raised.area_m2.toFixed(1)} m2`);
  // a tarp is carried: the cloth plus the poles its pitch stands on. Hexa L on 240/210 mains, two
  // corners on 190 uprights (one TP-080 pair) and one on a 170 = 3.6 + 1.1 + 0.9 + 2.8 + 0.4 kg
  const carried = core.evaluate({ app: "igt-planner", v: 1, nodes: [
    { i: 1, sku: "TP-862", x: 0, z: 0, rot: 0, pitch: { a: 2400, b: 2100, corners: { NR: 1900, WR: 1900, WL: 1700 } } }] }).bill;
  check("tarp: the bill carries the cloth and its poles",
    carried.total_weight_kg === 8.8 && carried.lines.map(l => l.sku).sort().join() === "TP-002,TP-003,TP-022,TP-080,TP-862",
    JSON.stringify(carried));
  // the Amenity Hexa L comes with its own main poles (not the Wing Poles sold apart): they are in its
  // weight, so only a raised corner's upright is added
  const amenity = core.evaluate({ app: "igt-planner", v: 1, nodes: [
    { i: 1, sku: "TP-851", x: 0, z: 0, rot: 0, pitch: { corners: { NR: 1700 } } }] }).bill;
  check("tarp: a set's own poles are not billed twice",
    amenity.total_weight_kg === 8.3 && amenity.lines.map(l => l.sku).sort().join() === "TP-022,TP-851",
    JSON.stringify(amenity));
  // the Octa is sold without poles and has no pitch control: it bills its manual's two 280s
  const octa = core.evaluate({ app: "igt-planner", v: 1, nodes: [{ i: 1, sku: "TP-430", x: 0, z: 0, rot: 0 }] }).bill;
  check("tarp: the Octa carries the two 280s its manual asks for",
    octa.total_weight_kg === 11.3 && octa.lines.find(l => l.sku === "TP-001")?.qty === 2, JSON.stringify(octa));
  // the Octa: cut from its manual's vector plan; on two 280s it pegs out along the ridge where Snow Peak
  // says (880 cm, within 12%), and raising the wing centres on 140s buys covered ground and bills two TP-140
  const octaS = tarp.solvePitch("TP-430", {}), octaUp = tarp.solvePitch("TP-430", { corners: { MR: 1400, ML: 1400 } });
  check("tarp: the Octa pegs out along its ridge where Snow Peak says (880 cm)",
    octaS.ok && Math.abs(octaS.guyed.d / 8800 - 1) < 0.04, `${(octaS.guyed.d / 1000).toFixed(2)} m`);
  // ...and its corners hang where the manual's side elevation draws them (1.27 / 0.87 / 1.01 m)
  const oy = Object.fromEntries(octaS.anchors.map(a => [a.name, a.at.y]));
  check("tarp: the Octa's corners hang at the manual's heights (within 25 cm)",
    Math.abs(oy.ER1 - 1270) < 250 && Math.abs(oy.SR1 - 870) < 250 && Math.abs(oy.MR - 1010) < 250,
    `end ${oy.ER1.toFixed(0)} side ${oy.SR1.toFixed(0)} centre ${oy.MR.toFixed(0)} mm`);
  const octaUpBill = core.evaluate({ app: "igt-planner", v: 1, nodes: [
    { i: 1, sku: "TP-430", x: 0, z: 0, rot: 0, pitch: { corners: { MR: 1400, ML: 1400 } } }] }).bill;
  check("tarp: the Octa's raised wing centres cover more ground and bill two 140s",
    octaUp.ok && octaUp.area_m2 > octaS.area_m2 + 0.5 && octaUpBill.lines.find(l => l.sku === "TP-140")?.qty === 2
    && octaUpBill.total_weight_kg === 12.3, `${octaS.area_m2.toFixed(1)} -> ${octaUp.area_m2.toFixed(1)} m2; ${JSON.stringify(octaUpBill)}`);
  // tarp mode's pegs: a corner is pulled AT its peg -- out, it rides up; in, it comes down; past its
  // rope, the rope is flagged short. The drag-time fast solve lands within a few cm of the full one.
  const pg0 = octaS.anchors.find(a => a.name === "SR1").pegs[0];
  const hAt = k => tarp.solvePitch("TP-430", { pegs: { SR1: { x: pg0.x * k, z: pg0.z } } }).anchors.find(a => a.name === "SR1");
  const outC = hAt(1.3), inC = hAt(0.8), farC = hAt(2.2);
  const fastC = tarp.solvePitch("TP-430", { pegs: { SR1: { x: pg0.x * 1.3, z: pg0.z } } }, { fast: true }).anchors.find(a => a.name === "SR1");
  check("tarp mode: a peg moved out lifts its corner, in lowers it, too far is a short rope",
    outC.at.y > oy.SR1 + 50 && inC.at.y < oy.SR1 - 50 && farC.pegs[0].short && !outC.pegs[0].short
    && Math.abs(fastC.at.y - outC.at.y) < 60,
    `out ${outC.at.y.toFixed(0)} / in ${inC.at.y.toFixed(0)} / base ${oy.SR1.toFixed(0)} / fast ${fastC.at.y.toFixed(0)}`);
  // wings first (the manuals' order): the ridge is free, and comes out a smooth curve with the pole tips
  // (no step in its middle over 6 deg -- the old ring mesh hung it as a V, ~10 deg at the centre)
  // standing up out of it -- steep only at the ends (the "horns"), never a V at the centre
  const ridgeProfile = s => {
    const pr = s.ridge.map(i => s.pts[i]);
    return pr.slice(0, -1).map((q, i) => Math.atan2(pr[i + 1].y - q.y, Math.abs(pr[i + 1].z - q.z)) * 180 / Math.PI);
  };
  const soft = tarp.solvePitch("TP-862", { order: "wings", mainPull: 1 }), sl = ridgeProfile(soft);
  const mid = sl.slice(Math.round(sl.length * 0.2), Math.round(sl.length * 0.8));
  const midTurn = Math.max(...mid.slice(1).map((v, i) => Math.abs(v - mid[i])));
  check("tarp: wings first, the ridge is a smooth curve with horns at the poles",
    soft.ok && midTurn < 6 && Math.abs(sl[0]) > Math.max(...mid.map(Math.abs)) + 5,
    `middle turns at most ${midTurn.toFixed(1)} deg; end ${sl[0].toFixed(0)} deg vs middle ${Math.max(...mid.map(Math.abs)).toFixed(0)}`);
  // ...and pitched the manual's way, the Hexa L pegs out where Snow Peak publishes (780 x 1220 cm)
  check("tarp: wings first, the Hexa L pegs out within 5% of 780 x 1220 cm",
    Math.abs(soft.guyed.w / 7800 - 1) < 0.05 && Math.abs(soft.guyed.d / 12200 - 1) < 0.05,
    `${(soft.guyed.w / 1000).toFixed(2)} x ${(soft.guyed.d / 1000).toFixed(2)} m`);
  // ...and the Octa, pitched the same way, as its manual's side elevation draws it (dip 0.20, poles 4.93 m)
  const man = tarp.solvePitch("TP-430", {});
  const fT = man.anchors.find(a => a.name === "T").at, fB = man.anchors.find(a => a.name === "B").at;
  const fDip = Math.max(...man.ridge.map(i => man.pts[i]).map(q => {
    const u = (q.z - fB.z) / (fT.z - fB.z); return fB.y + u * (fT.y - fB.y) - q.y; }));
  check("tarp: the Octa, the manual's way, dips its ridge and stands its poles as its manual draws",
    Math.abs(fDip - 200) < 80 && Math.abs(fT.z - fB.z - 4930) < 150, `dip ${fDip.toFixed(0)} mm, poles ${(fT.z - fB.z).toFixed(0)} mm apart`);
  // a symmetric pitch hangs symmetric: every corner matches its mirror twin, left/right and (Octa) front/back
  const twin = { ER1: "EL1", SR1: "SL1", MR: "ML", SR2: "SL2", ER2: "EL2", ER1_: "ER2" };
  const mA = Object.fromEntries(man.anchors.map(a => [a.name, a.at]));
  const lop = Math.max(...Object.entries(twin).map(([r, l]) => r.endsWith("_")
    ? Math.abs(mA[r.slice(0, -1)].y - mA[l].y) + Math.abs(mA[r.slice(0, -1)].z + mA[l].z)
    : Math.abs(mA[r].y - mA[l].y) + Math.abs(mA[r].x + mA[l].x)));
  check("tarp: a symmetric pitch hangs symmetric (mirror corners within 1 cm)", lop < 10, `${lop.toFixed(1)} mm`);
  const tarpBad = Object.keys(tarp.PATTERNS).filter(sku => !tarp.solvePitch(sku, {}).ok);
  check("tarp: every known cut pitches at its defaults", !tarpBad.length, tarpBad.join(", "));
  // every starter layout is a real design: buildable by the rules, nothing dropped
  const { TEMPLATES } = await import("../web/templates.js");
  const tplBad = TEMPLATES.map(tp => [tp.id, core.evaluate(tp.doc)])
    .filter(([, r]) => !r.buildable || r.problems.some(p => /not in the catalog/.test(p.text)));
  check("core: every template is buildable", TEMPLATES.length >= 4 && !tplBad.length,
    tplBad.map(([id, r]) => `${id}: ${r.problems.map(p => p.text).join("; ")}`).join(" | "));
  const box = core.partInfo("CK-160"), fr = core.partInfo("CK-150");
  check("core: part page knows where a module goes", box.onto.bay?.includes("CK-150"), JSON.stringify(box.onto));
  check("core: part page knows what a frame takes", fr.takes.end?.includes("CK-116TR") && fr.takes.bay?.includes("CK-160"),
    JSON.stringify(Object.keys(fr.takes)));

  // The Alma Stove (ST-210): its manual's own rules -- designated frames only (strict, no frame
  // equivalence), never an end unit, a designated tray in the unit on each side.
  const stove = (frame, places) => core.evaluate({ app: "igt-planner", v: 1, nodes: [
    { i: 1, sku: frame, leg: "CK-112", x: 0, z: 0, rot: 0,
      placements: places.map(([sku, span, start]) => ({ sku, span, start })) }] });
  const keys = r => r.problems.filter(p => p.cat === "problem").map(p => p.key);
  const sOk = stove("CK-149", [["CK-085", 2, 0], ["ST-210", 2, 2], ["CK-085", 2, 4]]);
  const sEnd = stove("CK-149", [["ST-210", 2, 0], ["CK-085", 2, 2]]);
  const sLight = stove("CK-913", [["CK-085", 2, 0], ["ST-210", 2, 2], ["CK-085", 2, 4]]);
  const sSide = stove("CK-150", [["CK-085", 2, 0], ["ST-210", 2, 2], ["CK-036", 1, 4]]);
  check("core: the Alma Stove stands in the middle unit between trays", sOk.buildable, keys(sOk).join(","));
  check("core: the Alma Stove refuses an end unit", keys(sEnd).includes("w.stove.end"), keys(sEnd).join(","));
  check("core: the Alma Stove's frame list is strict (not the lightweight CK-913)",
    keys(sLight).includes("w.stove.host"), keys(sLight).join(","));
  check("core: the Alma Stove wants a DESIGNATED tray beside it", keys(sSide).includes("w.stove.side.other"), keys(sSide).join(","));
  // The MK Stove (ST-110): two units, 必ずIGTフレームの中央に (manual p.9) -- a half-unit tray each side on
  // a 3-unit frame, a 1-unit tray each side on a 4-unit; off centre is refused.
  const mk3 = stove("CK-149", [["CK-026", 1, 0], ["ST-110", 4, 1], ["CK-026", 1, 5]]);
  const mk4 = stove("CK-150", [["CK-085", 2, 0], ["ST-110", 4, 2], ["CK-085", 2, 6]]);
  const mkOff = stove("CK-150", [["CK-085", 2, 0], ["CK-026", 1, 2], ["ST-110", 4, 3], ["CK-026", 1, 7]]);
  check("core: the MK Stove goes dead centre, between designated trays", mk3.buildable && mk4.buildable,
    [keys(mk3), keys(mk4)].join(" | "));
  check("core: the MK Stove off centre is refused", keys(mkOff).includes("w.stove.centre"), keys(mkOff).join(","));
  // The new store-watch parts: the Takudo (1.5 units) and the shogi board (1.5 units) fill a 3-unit
  // bay; the stands, rack and table stand free; the containers and the TTA set are catalogue parts.
  const tk = stove("CK-149", [["KH-002BK", 3, 0], ["PG-025", 3, 3]]);
  const free = core.evaluate({ app: "igt-planner", v: 1, nodes: ["CK-055", "DB-030", "LV-250", "LV-010TR"]
    .map((sku, k) => ({ i: k + 1, sku, x: k * 1500, z: 2000, rot: 0 })) });
  check("core: Takudo + shogi board fill a 3-unit bay; the stands, rack and table bill",
    tk.buildable && ["CK-055", "DB-030", "LV-250", "LV-010TR"].every(s => free.bill.lines.some(l => l.sku === s))
      && ["FES-366-GR", "FK-347", "BG-016"].every(s => core.PARTS[s]),
    keys(tk).join(",") + " " + JSON.stringify(free.bill.lines.map(l => l.sku)));
  // A module sold as a set bills one set per two placed; a collapsible frame's rails are in its box.
  const pairs = core.evaluate({ app: "igt-planner", v: 1, nodes: [{ i: 1, sku: "CK-903", leg: "CK-112", x: 0, z: 0, rot: 0,
    placements: [0, 1, 2].map(start => ({ sku: "CK-036", span: 1, start })) }] }).bill.lines;
  const qty = sku => pairs.find(l => l.sku === sku)?.qty || 0;
  check("core: three half-unit Light Trays bill two sets", qty("CK-036") === 2, JSON.stringify(pairs));
  check("core: a collapsible frame does not bill its own rails again", qty("CK-903-1") === 0, JSON.stringify(pairs));

  // The side tray (FES-043-BK): hangs off an end's holes like a board, but no legs, no rail joint,
  // and nothing hooks onto it.
  const tray = (...guests) => core.evaluate({ app: "igt-planner", v: 1, nodes: [
    { i: 1, sku: "CK-149", leg: "CK-112", x: 0, z: 0, rot: 0, placements: [] },
    ...guests.map(([host, edge], k) => ({ i: k + 2, sku: "FES-043-BK", host, edge }))] });
  const tEnd = tray([1, "end+x"]), tN = tEnd.nodes.find(n => n.sku === "FES-043-BK");
  check("core: the side tray hangs off a frame end, flush, 7.5mm clear, with no legs",
    tEnd.buildable && !tN.leg && tN.top_mm === 400 && Math.abs(tN.x_mm - (423 - 16.5 + 119.5)) < 0.5
      && (tEnd.bill.lines.find(l => l.sku === "CK-112")?.qty === 2),
    JSON.stringify({ tN, lines: tEnd.bill.lines }));
  check("core: the side tray refuses a long rail (no rail joint)", !tray([1, "rail+z"]).buildable);
  check("core: nothing hooks onto a side tray", !tray([1, "end+x"], [2, "bracket"]).buildable);

  // Other makers' inserts (catalog/thirdparty.json): every one in the catalogue, in the slot window
  // the review admitted it on (docs/third-party.md), and they drop into a frame like Snow Peak's.
  const tp = Object.values(core.PARTS).filter(p => p.brand);
  const outside = tp.filter(p => {
    const along = p.along_rail_mm, across = p.assembled_mm.d;
    return p.role !== "slot_module" || !(across >= 340 && across <= 365) || !(along >= p.span * 125 - 12 && along <= p.span * 125 + 1)
      || !p.fit_evidence?.length || !p.fit_src?.length;
  }).map(p => p.sku);
  // (These read the REPO's catalogue whatever is served, so a prod build's hold does not touch them.)
  check("core: 24 third-party inserts, each inside the IGT slot window with its evidence", tp.length === 24 && !outside.length,
    JSON.stringify({ n: tp.length, outside }));
  const mixed = core.evaluate({ app: "igt-planner", v: 1, nodes: [{ i: 1, sku: "CK-149", leg: "CK-112", x: 0, z: 0, rot: 0,
    placements: [["BNF-BFUTA002", 1, 0], ["CM-CK-26", 2, 1], ["37C-FR247-15", 3, 3]].map(([sku, span, start]) => ({ sku, span, start })) }] });
  check("core: a frame takes a mix of third-party inserts", mixed.buildable, keys(mixed).join(","));
  const fr235 = core.evaluate({ app: "igt-planner", v: 1, nodes: [{ i: 1, sku: "CK-149", leg: "CK-112", x: 0, z: 0, rot: 0,
    placements: [0, 1].map(start => ({ sku: "37C-FR235", span: 1, start })) }] }).bill.lines;
  check("core: two 37Camp half tops bill one pair", fr235.find(l => l.sku === "37C-FR235")?.qty === 1, JSON.stringify(fr235));

  // The Takibi in a Jikaro stands on the base plate AND its stand (ST-050 manual: 必ず…使用); on the
  // ground both are options, and the stand brings the plate.
  const fire = (tak, cfg = "long_in") => core.evaluate({ app: "igt-planner", v: 1, nodes: [
    { i: 1, sku: "ST-050", x: 0, z: 0, rot: 0, config: cfg }, { i: 2, sku: "ST-032RS", ...tak }] });
  const fl = r => r.bill.lines.map(l => l.sku);
  const inRing = fire({ host: 1, edge: "opening" }), bare = fire({ x: 2000, z: 0, rot: 0 }),
        stood = fire({ x: 2000, z: 0, rot: 0, stand: true });
  check("core: a Takibi in the Jikaro bills its base plate and plate stand",
    inRing.buildable && fl(inRing).includes("ST-032BP") && fl(inRing).includes("ST-032BSR"), JSON.stringify(fl(inRing)));
  check("core: on the ground the plate and stand are options, and the stand brings the plate",
    !fl(bare).includes("ST-032BP") && !fl(bare).includes("ST-032BSR")
      && fl(stood).includes("ST-032BP") && fl(stood).includes("ST-032BSR"), JSON.stringify([fl(bare), fl(stood)]));
  // The compact Jikaro is the manual's 890 / 370 (剛炎使用時), and the 350 GS-1000 still fits its opening.
  const compact = core.evaluate({ app: "igt-planner", v: 1, nodes: [{ i: 1, sku: "ST-050", x: 0, z: 0, rot: 0, config: "short_in" }] });
  check("core: the compact Jikaro is 890 square", compact.extent.w_mm === 890 && compact.extent.d_mm === 890,
    JSON.stringify(compact.extent));
  // LV-091's manual: 幅580 x 奥行650 x 高さ860.
  const lv091 = core.PARTS["LV-091"].assembled_mm;
  check("core: the Low Beach Chair is 580 wide, 650 deep", lv091.w === 580 && lv091.d === 650, JSON.stringify(lv091));
  // Half net + half griddle (owner 2026-12-02: allowed): S-029HA + S-029HD on the CK-160 and on the
  // Takibi's grill bridge, one of each.
  const qtyOf = (r, s) => r.bill.lines.filter(l => l.sku === s).reduce((a, l) => a + (l.qty || 1), 0);
  const bbqMix = core.evaluate({ app: "igt-planner", v: 1, nodes: [{ i: 1, sku: "CK-149", leg: "CK-112", x: 0, z: 0, rot: 0,
    placements: [{ sku: "CK-160", span: 4, start: 0, config: "mix" }] }] });
  const takMix = fire({ x: 2000, z: 0, rot: 0, bridge: true, surface: "mix" });
  check("core: a half net + half griddle bills S-029HA + S-029HD, one each (BBQ box and Takibi bridge)",
    [bbqMix, takMix].every(r => qtyOf(r, "S-029HA") === 1 && qtyOf(r, "S-029HD") === 1)
      && core.PARTS["S-029HD"].assembled_mm?.w === 340, JSON.stringify([fl(bbqMix), fl(takMix)]));
}

// ---- every language has every key ------------------------------------------------------------
{
  const en = (await import("../web/i18n/en.js")).default;
  for (const code of ["zh-Hans", "zh-Hant", "ja", "ko", "th"]) {
    const d = (await import(`../web/i18n/${code}.js`)).default;
    const missing = Object.keys(en).filter(k => !(k in d));
    const extra = Object.keys(d).filter(k => !(k in en));
    const holes = Object.keys(en).filter(k => k in d && (en[k].match(/\{\w+\}/g) || []).sort().join() !== (d[k].match(/\{\w+\}/g) || []).sort().join());
    check(`i18n: ${code} is complete`, !missing.length && !extra.length && !holes.length,
      JSON.stringify({ missing: missing.slice(0, 5), extra: extra.slice(0, 5), placeholders: holes.slice(0, 5) }));
  }
}

// ---- server up ----------------------------------------------------------------------------------
const server = spawn("py", [join(ROOT, "serve.py"), "--port", String(PORT), "--root", SERVE_ROOT], {
  cwd: ROOT, stdio: "ignore",
});
for (let i = 0; i < 40; i++) {
  try { await fetch(`${BASE}/web/`); break; }
  catch { await sleep(250); }
}

const exe = BROWSERS.find(p => existsSync(p));
if (!exe) { console.error("no Chrome/Edge found"); server.kill(); process.exit(1); }
const browser = await puppeteer.launch({ executablePath: exe, headless: true,
  args: ["--disable-gpu-sandbox", "--no-first-run"] });

try {
  // ---- the planner ------------------------------------------------------------------------------
  const page = await browser.newPage();
  const errors = [];
  page.on("console", m => { if (m.type() === "error" && !IGNORABLE(m.text())) errors.push(m.text()); });
  page.on("pageerror", e => errors.push(String(e)));

  await page.goto(`${BASE}/web/`, { waitUntil: "networkidle2" });
  await page.waitForFunction("window.__igt && window.__igt.state.nodes.length >= 0", { timeout: 15000 });

  // a first run seeds a frame; a returning run restores the book -- either way, nodes exist
  const seeded = await page.evaluate(() => window.__igt.state.nodes.length);
  check("planner boots with a scene", seeded >= 1, `nodes=${seeded}`);
  // A first visit is offered the guided tour; its hello card sits there, harmless, through what follows.
  check("tour: offered on a first visit", await page.evaluate(() => !!document.querySelector("#tour:not([hidden]) .tcard")));

  // THE IDLE INVARIANT: the on-demand renderer must go quiet when nothing happens
  await sleep(600);
  const idle = await page.evaluate(async () => {
    const a = window.__igt.renderStats.frames;
    await new Promise(r => setTimeout(r, 1500));
    return window.__igt.renderStats.frames - a;
  });
  check("idle scene renders nothing", idle === 0, `${idle} frames in 1.5s`);

  const woke = await page.evaluate(() => {
    const a = window.__igt.renderStats.frames;
    window.__igt.invalidate();
    return new Promise(r => setTimeout(() => r(window.__igt.renderStats.frames - a), 200));
  });
  check("invalidate wakes the renderer", woke >= 1, `${woke} frames`);

  // place a burner into the frame through the palette, exactly as a click would
  const placed = await page.evaluate(() => {
    const app = window.__igt;
    const frame = app.state.nodes.find(n => n.kind === "frame");
    if (!frame) return "no frame";
    app.state.sel = frame.id; app.state.selSet = new Set([frame.id]); app.render();
    const row = [...document.querySelectorAll("#cooking .part")]
      .find(x => x.querySelector(".nm").textContent === "Flat Burner");
    if (!row || row.classList.contains("dead")) return "row missing/dead";
    row.click();
    return frame.placements.some(pl => pl.sku.startsWith("GS-450R")) || "not placed";
  });
  check("palette places the Flat Burner", placed === true, String(placed));

  // Other makers' inserts have their own section, live with a frame selected, and nowhere else.
  const third = await page.evaluate(() => ({
    rows: document.querySelectorAll("#thirdparty .part").length,
    live: document.querySelectorAll("#thirdparty .part:not(.dead)").length,
    stray: [...document.querySelectorAll("#cooking .part, #trays .part")].filter(r => window.__igt.PARTS?.[r.dataset.sku]?.brand
      || /^(CM|37C|BNF|BIL)-/.test(r.dataset.sku)).length,
  }));
  if (HOLD_THIRD) {
    const shown = await page.evaluate(() => document.querySelector("#thirdparty").closest(".cat").style.display !== "none");
    check("palette: prod shows no other makers' section", third.rows === 0 && !shown, JSON.stringify({ ...third, shown }));
  } else
  check("palette: other makers' 24 inserts in their own section", third.rows === 24 && third.live > 0 && third.stray === 0,
    JSON.stringify(third));

  // hook a bamboo board onto the frame's end
  const hooked = await page.evaluate(() => {
    const app = window.__igt;
    const frame = app.state.nodes.find(n => n.kind === "frame");
    const row = [...document.querySelectorAll("#extensions .part")]
      .find(x => !x.classList.contains("dead"));
    if (!row) return "no live board row";
    row.click();
    const board = app.state.nodes[app.state.nodes.length - 1];
    const edge = app.openEdges(frame)[0];
    if (!edge) return "no open edge";
    app.hookNode(board, frame, edge.key);
    app.render();
    return board.host === frame.id || "not hooked";
  });
  check("a board hooks onto the frame", hooked === true, String(hooked));

  // undo unwinds the hook
  const undone = await page.evaluate(() => {
    const app = window.__igt;
    const before = app.state.nodes.length;
    document.getElementById("undo").click();
    return app.state.nodes.length <= before;
  });
  check("undo unwinds", undone === true);

  // the scale figure: places from its palette row, takes a pose and a height, and NEVER
  // lands on the bill -- it is a measuring stick, not a product
  const figured = await page.evaluate(() => {
    const app = window.__igt;
    const row = [...document.querySelectorAll("#figures .part")]
      .find(x => x.querySelector(".nm").textContent.includes("adult"));
    if (!row) return "no figure row";
    const before = document.querySelectorAll("#bomtable tr").length;
    row.click();
    const fig = app.state.nodes[app.state.nodes.length - 1];
    if (fig.sku !== "FIG-ADULT") return "figure not added";
    fig.pose = "sit"; fig.config = 1850; app.render();
    const after = document.querySelectorAll("#bomtable tr").length;
    return after === before || `bill grew ${before} -> ${after}`;
  });
  check("a scale figure stays off the bill", figured === true, String(figured));

  // tarp mode: opens on a tarp, a peg dragged in plan lands on the node (with undo), and it closes clean
  const tm = await page.evaluate(() => {
    const app = window.__igt;
    window.__kept = app.serializeLayout();          // the checks after this one want the scene back
    app.loadLayout({ app: "igt-planner", v: 1, nodes: [{ i: 1, sku: "TP-430", x: 0, z: 0, rot: 0.3 }] });
    window.__tm = app.openTarpModeFor(app.state.nodes[0]);
    const h = window.__tm.pegsOnScreen().find(q => q.key === "SR1");
    return { h, open: !!document.querySelector(".tmodal[open]"), h0: window.__tm.solution.anchors.find(a => a.name === "SR1").at.y };
  });
  await page.mouse.move(tm.h.x, tm.h.y); await page.mouse.down();
  for (let k = 1; k <= 4; k++) { await page.mouse.move(tm.h.x + k * 10, tm.h.y); await new Promise(r => setTimeout(r, 40)); }
  await page.mouse.up();
  const tmAfter = await page.evaluate(() => {
    const n = window.__igt.state.nodes[0], s = window.__tm.solution;
    window.__tm.close();
    return { pegs: n.pitch?.pegs, h1: s.anchors.find(a => a.name === "SR1").at.y };
  });
  await new Promise(r => setTimeout(r, 100));        // a dialog's close event comes a task later
  tmAfter.gone = await page.evaluate(() => { window.__igt.loadLayout(window.__kept); return !document.querySelector(".tmodal"); });
  check("tarp mode: a dragged peg lands on the tarp and moves its corner", tm.open && tmAfter.gone
    && tmAfter.pegs?.SR1 && Math.abs(tmAfter.h1 - tm.h0) > 20, JSON.stringify({ ...tm, ...tmAfter }));

  // the PNG plate: composes to a real image, and the screen comes back at its own size
  const png = await page.evaluate(async () => {
    const app = window.__igt;
    const before = { w: app.renderStats && document.getElementById("canvas").width };
    const blob = await app.exportPng({ deliver: false });
    const after = document.getElementById("canvas").width;
    if (!blob) return "no blob";
    if (blob.type !== "image/png") return `type ${blob.type}`;
    if (blob.size < 30000) return `only ${blob.size} bytes`;
    if (after !== before.w) return `canvas left at ${after}, was ${before.w}`;
    return true;
  });
  check("the photo plate composes", png === true, String(png));

  // share round-trip: serialize -> gzip -> #d= -> reload -> the design arrives as a new page
  const shared = await page.evaluate(async () => {
    const app = window.__igt;
    const json = new TextEncoder().encode(JSON.stringify({ ...app.serializeLayout(), name: "Lake kitchen", author: "Ben" }));
    const gz = await new Response(new Blob([json]).stream()
      .pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
    const b64 = btoa(String.fromCharCode(...new Uint8Array(gz)))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return { hash: "#d=" + b64, count: app.state.nodes.length,
             pages: JSON.parse(localStorage.getItem("igt.pages")).pages.length };
  });
  await page.goto(`${BASE}/web/${shared.hash}`, { waitUntil: "networkidle2" });
  await page.reload({ waitUntil: "networkidle2" });   // hash-only navigation does not re-run boot
  await page.waitForFunction("window.__igt && window.__igt.state.nodes.length >= 0", { timeout: 15000 });
  const after = await page.evaluate(() => ({
    count: window.__igt.state.nodes.length,
    hash: location.hash,
    pages: JSON.parse(localStorage.getItem("igt.pages")).pages.length,
    name: (b => b.pages.find(p => p.id === b.activeId)?.name)(JSON.parse(localStorage.getItem("igt.pages"))),
    author: (b => b.pages.find(p => p.id === b.activeId)?.author)(JSON.parse(localStorage.getItem("igt.pages"))),
    fig: (() => { const f = window.__igt.state.nodes.find(n => n.sku === "FIG-ADULT");
                  return f ? `${f.pose}/${f.config}` : "missing"; })(),
  }));
  check("share link round-trips", after.count === shared.count,
    `${after.count} vs ${shared.count} nodes`);
  check("shared design lands as a NEW page", after.pages === shared.pages + 1,
    `${shared.pages} -> ${after.pages}`);
  check("the hash is stripped after landing", after.hash === "", after.hash);
  check("a shared page keeps its name", /^Lake kitchen( \d+)?$/.test(after.name || ""), after.name);
  check("a shared page knows who it is by", after.author === "Ben", String(after.author));
  check("the figure's pose and height survive the link", after.fig === "sit/1850", after.fig);

  // the plain form an agent can write without gzip: #layout=<URL-encoded JSON>
  const plainDoc = { app: "igt-planner", v: 1, nodes: [{ i: 1, sku: "CK-149", leg: "CK-112", x: 0, z: 0, rot: 0 }] };
  await page.goto(`${BASE}/web/#layout=${encodeURIComponent(JSON.stringify(plainDoc))}`, { waitUntil: "networkidle2" });
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForFunction("window.__igt && window.__igt.state.nodes.length >= 0", { timeout: 15000 });
  const plainGot = await page.evaluate(() => window.__igt.state.nodes.map(n => n.sku).join(","));
  check("a plain #layout= link opens", plainGot === "CK-149", plainGot);

  // the scene belongs to the PAGE: set the beach here, a new page is bare grid, coming back is the beach;
  // it is undoable, and it is in the saved doc (so a shared link carries it)
  const sceneRun = await page.evaluate(() => {
    const app = window.__igt, sel = document.getElementById("groundsel");
    const pick = v => { sel.value = v; sel.dispatchEvent(new Event("change")); };
    const here = app.pages().activeId;
    pick("beach");
    const doc = app.serializeLayout().scene;
    app.newPage("scene test");
    const fresh = sel.value;
    app.switchPage(here);
    const back = sel.value;
    pick("night");
    document.getElementById("undo").click();
    return { doc, fresh, back, undone: sel.value };
  });
  check("the scene goes with the page", sceneRun.doc === "beach" && sceneRun.fresh === "grid"
    && sceneRun.back === "beach" && sceneRun.undone === "beach", JSON.stringify(sceneRun));

  // part search: words in any order, part numbers without punctuation, spans, typos, JP titles
  const search = await page.evaluate(() => {
    const top = q => {
      const box = document.getElementById("palsearch");
      box.value = q; box.dispatchEvent(new Event("input"));
      const hit = [...document.querySelectorAll("#palette .parts > [data-search]")]
        .find(e => e.style.display !== "none" && e.offsetParent !== null);
      return hit?.dataset.sku || "";
    };
    const got = { "bamboo long": top("bamboo long"), ck149: top("ck149"), "0.5u": top("0.5u"),
      "flat brner": top("flat brner"), "焚火": top("焚火") };
    top("");
    return got;
  });
  check("part search ranks the right part first",
    search["bamboo long"].startsWith("CK-117") && search.ck149 === "CK-149" && search["0.5u"].startsWith("CK-2")
      && search["flat brner"].startsWith("GS-450R") && search["焚火"].startsWith("ST-032"),
    JSON.stringify(search));

  // the favicon really decodes as an image (an XML slip -- "--" in a comment -- once broke it silently)
  const favOk = await page.evaluate(() => new Promise(res => {
    const i = new Image(); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); i.src = "favicon.svg";
  }));
  check("the favicon decodes", favOk);

  // The part page: every part the library lists opens one, without an error, and a module's page
  // carries the planner's drawing of it. Opened through the same entry the (i) button uses.
  const pp = await page.evaluate(async () => {
    const before = JSON.stringify(window.__igt.serializeLayout());
    const skus = [...new Set([...document.querySelectorAll("#palette .part[data-sku]")].map(r => r.dataset.sku))];
    const bad = [];
    for (const s of skus) {
      try { window.__igt.openPartPage(s); if (!document.getElementById("partmodal").open) bad.push(s); }
      catch (e) { bad.push(`${s}: ${e.message}`); }
    }
    window.__igt.openPartPage("CK-160");
    const img = !!document.querySelector("#ppbody .ppshot");
    const chips = document.querySelectorAll("#ppbody .ppchip").length;
    document.getElementById("partmodal").close();
    return { n: skus.length, bad, img, chips, same: JSON.stringify(window.__igt.serializeLayout()) === before };
  });
  check("every listed part opens its page", pp.n > 50 && !pp.bad.length, `${pp.n} parts; ${pp.bad.slice(0, 3).join(" | ")}`);
  check("a module's page shows its drawing and its frames", pp.img && pp.chips >= 3, JSON.stringify(pp));
  check("drawing a part leaves the scene alone", pp.same);

  // THE TOUR, from its header button: each step waits for the real action -- walk the first four by
  // clicking what each one points at.
  const tour = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const card = () => document.querySelector("#tour:not([hidden]) .tcard");
    const seen = [];
    document.getElementById("tourbtn").click(); await wait(50);
    if (!card()) return { offered: false };
    const pages = window.__igt.pages().pages.length;
    card().querySelector(".cbtn.primary").click(); await wait(100);              // Start
    seen.push(card()?.textContent.match(/Step (\d+)/)?.[1]);
    document.querySelector('#add [data-sku="CK-150"]').click(); await wait(100);  // 1 frame
    seen.push(card()?.textContent.match(/Step (\d+)/)?.[1]);
    // A frame from the library is set down, not a see-through ghost waiting for "lock".
    const solid = window.__igt.state.nodes.filter(n => n.kind === "frame").every(n => !n.floating);
    document.querySelector('#cooking [data-sku="GS-450R-US"]').click(); await wait(100); // 2 burner
    seen.push(card()?.textContent.match(/Step (\d+)/)?.[1]);
    document.querySelector('#trays [data-sku="CK-085"]').click(); await wait(100); // 3 tray
    seen.push(card()?.textContent.match(/Step (\d+)/)?.[1]);
    const dot = !document.querySelector("#tour .tdot").hidden;                    // 4 points at the blue dot
    [...card().querySelectorAll(".cbtn.link")].pop().click();                     // end tour
    return { offered: true, seen, solid, dot, newPage: window.__igt.pages().pages.length === pages + 1,
      closed: document.getElementById("tour").hidden, remembered: localStorage.getItem("igt.tour") === "1" };
  });
  check("tour: waits for each action, on a page of its own",
    tour.offered && tour.seen?.join() === "1,2,3,4" && tour.solid && tour.dot && tour.newPage && tour.closed && tour.remembered,
    JSON.stringify(tour));

  // A board clicked in the library goes ONTO the selected table, not floating on the ground beside it.
  // With nothing to hook onto (two frames, none selected) it still floats, to be dragged on.
  const board = await page.evaluate(async () => {
    const app = window.__igt, s = app.state, wait = ms => new Promise(r => setTimeout(r, ms));
    const last = () => s.nodes[s.nodes.length - 1];
    app.newPage("board test"); await wait(50);
    document.querySelector('#add [data-sku="CK-150"]').click(); await wait(50);
    const frame = last().id;
    const row = document.querySelector("#extensions [data-sku]");
    row.click(); await wait(50);
    const onFrame = last().host === frame && !last().floating;
    const first = last().id;
    row.click(); await wait(50);                    // the new board is selected: the next one chains on
    const chained = last().host === first;
    s.sel = null; s.selSet = new Set();
    document.querySelector('#add [data-sku="CK-149"]').click(); await wait(50);
    s.sel = null; s.selSet = new Set();
    row.click(); await wait(50);
    return { onFrame, chained, floats: last().host == null && !!last().floating, sku: row.dataset.sku };
  });
  check("a board from the library hooks onto the selected table", board.onFrame && board.chained && board.floats,
    JSON.stringify(board));

  check("planner console is clean", errors.length === 0, errors.slice(0, 3).join(" | "));
  if (PUBLIC) {
    const photos = await page.evaluate(() => performance.getEntriesByType("resource").map(e => e.name)
      .filter(u => /\/img\/|\/tex\/(?!brushed_steel|canvas|chair_mesh)/.test(u)));
    check("public build requests no photographs", photos.length === 0, photos.slice(0, 3).join(" | "));
    // The static part pages: real HTML with the facts in it, and the planner's picture of the part.
    const pageHtml = await (await fetch(`${BASE}/p/CK-150/`)).text();
    const shotOk = (await fetch(`${BASE}/p/CK-160/shot.jpg`)).ok;
    check("public part pages carry their facts and picture", /Fits onto/.test(pageHtml) && /CK-150/.test(pageHtml) && shotOk);
    // The examples grid loads pictures drawn at build time instead of drawing ten scenes on open.
    const tplImgs = await page.evaluate(async () => {
      document.getElementById("tplbtn").click();
      const imgs = [...document.querySelectorAll("#popcard .ecard img")];
      await Promise.all(imgs.map(i => i.decode().catch(() => {})));
      const ok = imgs.filter(i => i.naturalWidth > 0 && /\/tpl\//.test(i.src)).length;
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      return { n: imgs.length, ok };
    });
    check("public examples load their prebuilt pictures", tplImgs.n >= 10 && tplImgs.ok === tplImgs.n, JSON.stringify(tplImgs));
    // ?notrack=1 silences the anonymous counts in this browser (web/stats.js); ?notrack=0 undoes it.
    const np = await browser.newPage();
    await np.evaluateOnNewDocument(() => {
      window.__beacons = [];
      navigator.sendBeacon = (u, b) => { window.__beacons.push(String(b)); return true; };
    });
    const opened = async q => {
      await np.goto(`${BASE}/web/${q}`, { waitUntil: "networkidle2" });
      return np.evaluate(() => {
        document.getElementById("tplbtn").click();
        document.querySelector("#popcard .ecard")?.click();
        return window.__beacons.filter(b => b.startsWith("tpl.open.")).length;
      });
    };
    const off = await opened("?notrack=1"), on = await opened("?notrack=0");
    check("?notrack=1 stops the counts, ?notrack=0 brings them back", off === 0 && on === 1, JSON.stringify({ off, on }));
    await np.close();
  }
  await page.close();

  // ---- the bench, across the builder families ---------------------------------------------------
  // One SKU per geometry family that has burned us: the frame shell, a chair, a tarp, the
  // Land Lock loft, the GP-040 wire frame, the Alma Stove, the Noga Table, a thin slab (CK-036).
  // A dispatch crash in any of them fails here.
  for (const sku of PUBLIC ? [] : ["CK-149", "LV-085", "TP-862", "TP-671R", "GP-040", "ST-210", "LV-500", "CK-036", "FES-043-BK",
    "CM-CK-26", "BNF-BFSBA014", "37C-FR235", "ST-110", "KH-002BK", "PG-025", "CK-055", "DB-030", "LV-250", "LV-010TR",
    "FES-366-OR", "BG-016", "S-029HD"]) {
    const bp = await browser.newPage();
    const bErrors = [];
    bp.on("console", m => { if (m.type() === "error" && !IGNORABLE(m.text())) bErrors.push(m.text()); });
    bp.on("pageerror", e => bErrors.push(String(e)));
    await bp.goto(`${BASE}/web/part.html?sku=${sku}`, { waitUntil: "networkidle2" });
    await bp.waitForFunction("window.__bench", { timeout: 15000 }).catch(() => {});
    const alive = await bp.evaluate(() => !!window.__bench);
    check(`bench draws ${sku}`, alive && bErrors.length === 0,
      alive ? bErrors.slice(0, 2).join(" | ") : "bench never booted");
    // A stove is dozens of meshes. A dispatch slip once sent every part past the grill branch to
    // the 8-mesh ridged plate, and every bench still booted clean.
    if (["ST-210", "ST-110", "KH-002BK"].includes(sku)) {
      const meshes = await bp.evaluate(() => { let n = 0; window.__bench.scene.traverse(o => { if (o.isMesh) n++; }); return n; });
      check(`bench builds ${sku} from its own builder`, meshes > 15, `meshes=${meshes}`);   // the ridged plate is 8
    }
    await bp.close();
  }
} finally {
  await browser.close();
  server.kill();
}

console.log(failures ? `\n${failures} FAILURE(S)` : "\nall green");
process.exit(failures ? 1 : 0);
