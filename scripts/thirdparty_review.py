"""Third-party IGT parts: which are CERTAINLY to the IGT standard, and which brands are a SYSTEM.

    py scripts/thirdparty_review.py        # -> docs/third-party.md

The owner's rule (2026-12-02): take in first what certainly meets the IGT standard AND comes as a
system. Snow Peak publishes no standard, so the standard here is OUR measurement of Snow Peak's own
parts (catalog/grid.json, frame_fittings.json, the slot modules in igt-catalog.json), and a part is
judged per INTERFACE -- an insert against the slot, a frame against the frame -- not as a whole.

Evidence, strongest first:
  dims    the maker's own published size, inside the slot window below
  korogi  Korogi (korogi.co, a US shop that sells and test-fits them) marks it "Verified" in its builder
  claim   the maker only says "IGT standard" / "fits IGT" -- NOT enough on its own
A slot insert passes with dims or korogi. Raw captures: data/buffer/thirdparty/2026-12-02/ (gitignored).
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CAT = ROOT / "catalog"
OUT = ROOT / "docs" / "third-party.md"
IN = 25.4

# ---- the standard, from our own Snow Peak measurements --------------------------------------------
grid = json.loads((CAT / "grid.json").read_text(encoding="utf-8"))
sec = json.loads((CAT / "frame_fittings.json").read_text(encoding="utf-8"))["frames"]["CK-149"]
cat = json.loads((CAT / "igt-catalog.json").read_text(encoding="utf-8"))
PITCH, HALF = grid["unit_pitch_mm"], grid["half_unit_mm"]
CLEAR = sec["section"]["clear_span_mm"]                    # 317: the opening between the rails' lips
LIP_OUT = 2 * sec["section"]["lip_mm"][1]                  # 365: outer edge of the lip a module rests on
holes = sec["hook_holes_mm"]
HOLE_GAP = round(abs(holes[0][1] - holes[1][1]), 1)        # the two end holes, across the frame
OVERHEAD = grid["families"]["standard"]["end_overhead_mm"]
DEPTH = 496.0
BEAR = 11.5                                                # least seat per side: (340 - 317) / 2
ACROSS = (CLEAR + 2 * BEAR, LIP_OUT)                       # 340 .. 365
ALONG_SLACK = (-12.0, 1.0)                                 # Snow Peak boxes run 5 short of the pitch

sp_mods = [p for p in cat["parts"] if p.get("role") == "slot_module" and p.get("span")
           and p.get("assembled_mm") and not p.get("excluded") and p["span"] in (1, 2, 4)]


def sp_reference():
    """How Snow Peak's own flat tops and boxes sit against the window -- the window's sanity check."""
    rows = []
    for p in sp_mods:
        a = p["assembled_mm"]
        along = p.get("along_rail_mm") or min(a["w"], a["d"])
        across = a["d"] if abs(a["w"] - along) <= abs(a["d"] - along) else a["w"]   # the other plan dimension
        if across > 400 or along > p["span"] * HALF + 50:     # burners and stoves overhang on purpose
            continue
        rows.append((p["sku"], p["span"], along, across))
    return rows


# ---- the candidates -------------------------------------------------------------------------------
# kind: insert (into a slot) | host (holds slots) | hanger (hooks on a rail, outside) | joint | leg | other
# span in HALF units (1 = half unit, 2 = one unit). dims: (along, across, h) in `unit`, as published.
CM_SITE = "https://www.campingmoon.com/products/"
KO = "https://korogi.co/products/"
BT = "https://bigtentoutdoors.com/products/"
C37 = "https://37camp.com/products/"

ITEMS = [
    # Camping Moon (CN). Official pages give some sizes in inches; Korogi verifies 11 pieces.
    dict(brand="Camping Moon", sku="CK-12BK", name="Half-unit top board, black (pair = CK-12BK-2P)", kind="insert", span=1,
         dims=(4.9, 14.2, 0.8), unit="in", ev=["dims", "korogi"],
         src=[CM_SITE + "ck-12bk-1p-igt-top-board-for-bridge-table-laser-half-unit-black", KO + "5u-aluminum-insert-pair-for-igt"]),
    dict(brand="Camping Moon", sku="CK-12F", name="Half-unit top board, laser lattice (pair = CK-12F-2P)", kind="insert", span=1,
         dims=None, ev=["korogi"], note="its own page prints 9.8 x 14.2 in -- the one-unit size, a copy slip",
         src=[CM_SITE + "ck-12f-1p-igt-top-board-for-bridge-table-laser-half-unit-black", KO + "5u-aluminum-lattice-insert-pair-for-igt"]),
    dict(brand="Camping Moon", sku="CK-25F", name="One-unit top board, laser lattice", kind="insert", span=2,
         dims=(9.8, 14.2, 0.8), unit="in", ev=["dims"], src=[CM_SITE + "ck-25f-1p-igt-top-board-for-bridge-table-laser-one-unit-black"]),
    dict(brand="Camping Moon", sku="CK-25BK", name="One-unit cover for a flat burner", kind="insert", span=2,
         dims=None, ev=["korogi"], src=[KO + "1u-cover-for-flat-burner-stove"]),
    dict(brand="Camping Moon", sku="CK-24BK", name="One-unit mesh box", kind="insert", span=2,
         dims=(9.8, 14.2, 5.9), unit="in", ev=["dims"], src=[CM_SITE + "ck-24bk-igt-mesh-box-for-bridge-table-tray-storage-case-steel"]),
    dict(brand="Camping Moon", sku="CK-24BF", name="Folding hex-mesh basket", kind="insert", span=2,
         dims=(25, 35.5, 15), unit="cm", ev=["dims"], src=[CM_SITE + "ck-24bf-folding-hex-mesh-storage-basket-igt-camping-organizer-box"]),
    dict(brand="Camping Moon", sku="CK-26", name="One-unit 6 L stainless sink (black / silver)", kind="insert", span=2,
         dims=None, ev=["korogi"], note="Korogi: 14 x 10 x 5 in -- whole inches, so not a size check",
         src=[CM_SITE + "ck-26-igt-compatible-1-unit-sink-box-stainless-steel", KO + "6l-stainless-steel-sink-for-igt-1"]),
    dict(brand="Camping Moon", sku="CK-25PG", name="One-unit windproof burner plate (Kazeyoke; OD-4 with burner)", kind="insert", span=2,
         dims=(25, 36, 5), unit="cm", ev=["dims", "korogi"], note="size from Korogi's page",
         src=[CM_SITE + "ck-25pg-canister-top-stove-plate-stainless-steel-frame-igt-table-top-gas-burner-windproof-recessed-design-for-camping", KO + "1u-windproof-burner-plate-for-igt"]),
    dict(brand="Camping Moon", sku="CK-11", name="Half-unit stainless cutlery box", kind="insert", span=1,
         dims=None, ev=["korogi"], src=[KO + "5u-stainless-steel-cutlery-box-igt-shelcon"]),
    dict(brand="Camping Moon", sku="BK-Z06", name="Half-unit dual-valve stove and lantern insert", kind="insert", span=1,
         dims=None, ev=["korogi"], src=[KO + "5u-dual-valve-stove-lantern-insert-for-igt"]),
    dict(brand="Camping Moon", sku="(BBQ box)", name="One-unit stainless BBQ box", kind="insert", span=2,
         dims=None, ev=["korogi"], note="Korogi: 14 x 10 x 3.7 in -- whole inches", src=[KO + "camping-moon-1u-stainless-steel-bbq-box"]),
    dict(brand="Camping Moon", sku="GT-36", name="Top plate for a SOTO ST-310 / ST-340", kind="insert", span=2,
         dims=None, ev=["claim"], src=[CM_SITE + "gt-36-igt-table-st-310-st-340-connecting-board-field-rack-grill-table-top-plate"]),
    dict(brand="Camping Moon", sku="CK-P12 / CK-P25", name="Bamboo half / one-unit boards", kind="insert", span=2,
         dims=None, ev=["claim"], note="only a width is given (CK-P25 9.8 in)", src=[CM_SITE + "campingmoon-bamboo-igt-table-board-ck-p12-ck-p25"]),
    dict(brand="Camping Moon", sku="CK-P21", name="Bamboo side plate for its bridge table", kind="other",
         note="6.4 in (163 mm) wide: off the 125 pitch -- a filler for Camping Moon's own bridge table", verdict="out",
         src=[CM_SITE + "ck-p21-igt-top-board-bridge-table-bamboo-side-plate"]),
    dict(brand="Camping Moon", sku="G-38", name="1U stainless IGT table frame", kind="host", ev=["korogi"],
         note="Korogi: takes only Camping Moon's CK-25 pieces; no Snow Peak legs, no extension ends",
         src=[KO + "1u-stainless-steel-igt-table-frame"]),
    dict(brand="Camping Moon", sku="CK-3650-T38", name="Quick Action 2U frame (iron bridge frame, 38 cm legs)", kind="host", ev=["korogi"],
         note="Korogi: standard inserts; no Snow Peak legs, no extension ends", src=[CM_SITE + "ck-3650-t38-igt-top-board-bridge-table-bridge-frame-two-units-iron", KO + "quick-action-2u-igt-frame"]),
    dict(brand="Camping Moon", sku="CK-3650", name="2U top frame, legless (onto its field rack / shelf container)", kind="host", ev=["claim"],
         src=[CM_SITE + "ck-3650-igt-top-frame-black-two-units-iron"]),

    # 37Camp (JP). Official spec lines in Japanese; Korogi verifies the drainer, the 1.5U sink, the 5.5U frame.
    dict(brand="37Camp", sku="FR235", name="IGT top, two half units (one unit's worth)", kind="insert", span=1,
         dims=(125, 360, 10), unit="mm", ev=["dims"], src=[C37 + "fr235"]),
    dict(brand="37Camp", sku="FR253", name="One-unit carbon roll-up drainer", kind="insert", span=2,
         dims=(250, 360, None), unit="mm", ev=["dims", "korogi"], src=[C37 + "fr253", KO + "1u-carbon-fiber-roll-up-drainer"]),
    dict(brand="37Camp", sku="FR247-15", name="Unit sink, 1.5U (square: either way round in its own container)", kind="insert", span=3,
         dims=None, ev=["korogi"], src=[C37 + "fr247", KO + "37camp-1-5u-stainless-steel-sink-for-igt"]),
    dict(brand="37Camp", sku="FR247-10", name="Unit sink, 1U", kind="insert", span=2,
         dims=None, ev=["claim"], src=[C37 + "fr247"]),
    dict(brand="37Camp", sku="FR-P25", name="IGT quarter top, 360 x 64", kind="other",
         note="64 mm: fills 37Camp's own container, which is a little wider than a unit -- not on the pitch", verdict="out", src=[C37 + "fr-p25"]),
    dict(brand="37Camp", sku="FR252", name="One-unit silicone cover, 400 x 250", kind="other",
         note="a mat laid OVER a unit (400 across), not a slot part", verdict="out", src=[C37 + "fr252"]),
    dict(brand="37Camp", sku="FR260", name="Unit container 1U / 1.5U (its top is an IGT slot)", kind="host", ev=["claim"],
         note="the 1U opening is a little wider than a unit (ships a 64 mm filler); the 1.5U one takes its own 1.5U sink but not a standard 1.5U board",
         src=[C37 + "fr260"]),
    dict(brand="37Camp", sku="FR261", name="Unit container table set (two containers + rails: a ~3U bridge)", kind="host", ev=["claim"], src=[C37 + "fr261"]),
    dict(brand="37Camp", sku="FR251", name="5.5U long frame table + legs FR257 (400 / 830)", kind="host", ev=["korogi"],
         note="Korogi: takes Snow Peak extension boards at the ends, its own legs. Off 37Camp's own store (404) -- sold out or withdrawn",
         src=[KO + "5-5u-collapsible-igt-frame-with-400mm-legs"]),
    dict(brand="37Camp", sku="FR240", name="Frame table, low (IGT standard)", kind="host", ev=["claim"],
         note="in a model change -- a lighter version was announced for early summer 2026", src=[C37 + "fr240"]),

    # BUENOFE (KR). Dimension drawings on every product, via BigTent (Canada).
    dict(brand="BUENOFE", sku="Insert Lid AL half", name="IGT insert lid, aluminium, half unit", kind="insert", span=1,
         dims=(125, 360, 5), unit="mm", ev=["dims"], src=[BT + "igt-insert-lid-aluminum"]),
    dict(brand="BUENOFE", sku="Insert Lid AL one", name="IGT insert lid, aluminium, one unit", kind="insert", span=2,
         dims=(250, 360, 5), unit="mm", ev=["dims"], src=[BT + "igt-insert-lid-aluminum"]),
    dict(brand="BUENOFE", sku="Mesh Tray half deep", name="IGT mesh tray, half unit, deep", kind="insert", span=1,
         dims=(120, 355, 135), unit="mm", ev=["dims"], src=[BT + "igt-mesh-tray"]),
    dict(brand="BUENOFE", sku="Mesh Tray half shallow", name="IGT mesh tray, half unit, shallow", kind="insert", span=1,
         dims=(120, 355, 55), unit="mm", ev=["dims"], src=[BT + "igt-mesh-tray"]),
    dict(brand="BUENOFE", sku="Mesh Tray one deep", name="IGT mesh tray, one unit, deep (folding)", kind="insert", span=2,
         dims=(240, 355, 145), unit="mm", ev=["dims"], src=[BT + "igt-mesh-tray"]),
    dict(brand="BUENOFE", sku="Mesh Tray one shallow", name="IGT mesh tray, one unit, shallow", kind="insert", span=2,
         dims=(240, 355, 55), unit="mm", ev=["dims"], src=[BT + "igt-mesh-tray"]),
    dict(brand="BUENOFE", sku="Folding Mesh Basket", name="IGT folding mesh basket", kind="insert", span=2,
         dims=(240, 355, 235), unit="mm", ev=["dims"], src=[BT + "igt-folding-mesh-basket"]),
    dict(brand="BUENOFE", sku="Mesh Tray 1.5", name="IGT mesh tray 1.5", kind="insert", span=3,
         dims=None, ev=["claim"], note="no drawing", src=[BT + "igt-mesh-tray-1-5"]),
    dict(brand="BUENOFE", sku="Fold Table 2.5", name="IGT fold table, 2.5 unit: 730 x 540 x 320", kind="host", ev=["claim"],
         note="540 deep, not 496: an IGT slot host, not a Snow Peak frame; ends unverified", src=[BT + "igt-fold-table-2-5-unit"]),
    dict(brand="BUENOFE", sku="Fold Table 4.5", name="IGT fold table, 4.5 unit: 1230 x 540 x 410", kind="host", ev=["claim"],
         note="as above", src=[BT + "igt-fold-table-4-5-unit"]),
    dict(brand="BUENOFE", sku="Connect Table 1.5 / Rail Frame 1.5", name="1.5-unit connect table, rail frame", kind="host", ev=["claim"],
         note="no drawing", src=[BT + "igt-connect-table-1-5", BT + "igt-rail-frame-1-5"]),
    dict(brand="BUENOFE", sku="Rail Joint", name="IGT rail joint, single / double", kind="joint", ev=["dims"],
         note="its own XCK-128: 32 x 26 x 30 / 36 x 24.9 x 28.2", src=[BT + "igt-rail-joint"]),
    dict(brand="BUENOFE", sku="Side Insert Hanger", name="IGT side insert hanger, half / one unit", kind="hanger", ev=["dims"],
         note="hooks 290 apart, 380 wide: hangs a tray OUTSIDE the long side -- an interface the planner does not have", src=[BT + "igt-side-insert-hanger"]),
    dict(brand="BUENOFE", sku="Low Rack / Kitchen Hanger / Tray Holder / Slide Plate", name="rails and hangers", kind="hanger", ev=["dims"],
         note="drawings published; each needs its own mount modelled", src=[BT + "igt-low-rack"]),

    # Biloc (KR). Full text specifications, via BigTent.
    dict(brand="Biloc", sku="Top Plate 1U", name="IGT table top plate, one unit: 36 x 25 x 1.5 cm", kind="insert", span=2,
         dims=(25, 36, 1.5), unit="cm", ev=["dims"], src=[BT + "biloc-igt-table-top-plate"]),
    dict(brand="Biloc", sku="Top Plate half", name="IGT table top plate, half unit: 35.8 x 12.4 x 1.2 cm", kind="insert", span=1,
         dims=(12.4, 35.8, 1.2), unit="cm", ev=["dims"], src=[BT + "biloc-igt-table-top-plate"]),
    dict(brand="Biloc", sku="Folding Wire Basket", name="IGT folding wire basket: 35.6 x 24.5 x 17 cm", kind="insert", span=2,
         dims=(24.5, 35.6, 17), unit="cm", ev=["dims"], src=[BT + "biloc-igt-folding-wire-basket"]),
    dict(brand="Biloc", sku="Side Hanger", name="IGT side hanger, half / one unit", kind="hanger", ev=["claim"],
         note="hooks over the long rail; no dimensions", src=[BT + "biloc-igt-side-hanger"]),
    dict(brand="Biloc", sku="Octa", name="Octa fire-ring table: 940 square, centre bay 500 x 360 (2 units), legs 300-500", kind="host", ev=["dims"],
         note="a Jikaro-like ring whose bay is a 2-unit IGT slot", src=[BT + "biloc-octa-igt-fire-ring-table"]),
    dict(brand="Biloc", sku="Corner / Ribera", name="Corner 485 x 485 and Ribera 835 x 485 multi-function tables, legs 400-660", kind="host", ev=["claim"],
         note="'standardised IGT side holes along the plate edges' -- hole spacing not given", src=[BT + "biloc-corner-igt-multi-function-table", BT + "biloc-ribera-igt-multi-function-table"]),
    dict(brand="Biloc", sku="Stella", name="Stella camp shelf with a 1-unit IGT space", kind="host", ev=["claim"], src=[BT + "biloc-stella-igt-camp-shelf"]),
]

BRANDS = {
    "Camping Moon": "CN. The largest IGT line: frames, boards, boxes, burner plates, sinks, bags.",
    "37Camp": "JP. A small line around its own unit container, sink and tops; its two frames are not on sale now.",
    "BUENOFE": "KR, sold through BigTent. Tables, inserts, rail joints, hangers, legs, bags -- every one with a drawing.",
    "Biloc": "KR, sold through BigTent. Plates, basket, hangers, a fire-ring table, shelf -- full text specs.",
}
NOT_TAKEN = [
    ("Henrik Seo (KR)", "pending", "32 IGT pieces (rail hangers, kits, Jikaro top bridges, legs) -- a system, but no size published for any"),
    ("MONTERRA (KR)", "pending", "7 pieces; no sizes published"),
    ("BIGANT (KR)", "out", "its 'IGT Cut' tops fit BigAnt's own 48 L crates; no sizes"),
    ("Wood & Burn (KR)", "out", "IGT only through adjustable legs and stove brackets -- not a line of IGT parts"),
    ("WOOMIUS, Korogi legs", "later", "adjustable legs: the planner has fixed leg heights only"),
    ("TOKYO CRAFTS (JP)", "out", "Coordunit / MFT are its own standard (Korogi itself marks MFT non-standard)"),
    ("theEarth (KR)", "out", "bags and cases only"),
    ("Ironwood Union, Tembo Tusk (US)", "later", "single pieces, not a system"),
]


def mm(v, unit):
    return None if v is None else round(v * {"mm": 1, "cm": 10, "in": IN}[unit], 1)


def judge(it):
    if it.get("verdict") == "out":
        return "out", "-"
    if it["kind"] != "insert":
        return ("host / interface to model" if it["kind"] == "host" else f"{it['kind']}: interface to model"), "-"
    want = it["span"] * HALF
    seen = ""
    if it.get("dims"):
        along, across, h = (mm(v, it["unit"]) for v in it["dims"])
        ok_along = want + ALONG_SLACK[0] <= along <= want + ALONG_SLACK[1]
        ok_across = ACROSS[0] <= across <= ACROSS[1]
        seen = f"{along:g} x {across:g}" + (f" x {h:g}" if h else "")
        if not (ok_along and ok_across):
            return "FAILS the slot", seen
        return ("pass: size + Korogi" if "korogi" in it["ev"] else "pass: size"), seen
    if "korogi" in it["ev"]:
        return "pass: Korogi-verified", seen or "-"
    return "pending: claim only", "-"


def main():
    rows = [(it, *judge(it)) for it in ITEMS]
    L = ["# Third-party IGT parts: what certainly fits, and which brands are a system", "",
         "Generated by `scripts/thirdparty_review.py` (2026-12-02). The passing inserts are in the catalogue "
         "(`catalog/thirdparty.json`, listed at the end); hosts and new interfaces are not yet.", "",
         "## The standard (our own measurements of Snow Peak parts)", "",
         f"- Unit pitch {PITCH:g} mm, half unit {HALF:g} (grid.json).",
         f"- A slot module rests on the rails' lips: the opening between them is {CLEAR:g}, the lips' outer edge {LIP_OUT:g} "
         f"(CK-149 section). So an insert's size ACROSS must be {ACROSS[0]:g}-{ACROSS[1]:g} (at least {BEAR:g} mm of seat each side).",
         f"- ALONG the rail: the span (n x {HALF:g}) {ALONG_SLACK[0]:+g} / {ALONG_SLACK[1]:+g} mm.",
         f"- Frame: {DEPTH:g} deep, {PITCH:g} x units + {OVERHEAD:g} long; the end's two hook holes {HOLE_GAP:g} apart, 16.5 in from the face.",
         "", "Snow Peak's own modules against that window (the check on the check):", "",
         "| SKU | span | along | across |", "|---|---|---|---|"]
    L += [f"| {s} | {n / 2:g}U | {a:g} | {c:g} |" for s, n, a, c in sp_reference()]
    L += ["", "## The rule", "",
          "- **Certainly to the standard**: a slot insert whose maker publishes a size inside the window, or that Korogi "
          "has test-fitted. A maker's 'IGT standard' alone is not enough (pending).",
          "- **A system**: a brand with a line of IGT parts across kinds (inserts + hosts + hangers ...), not one piece.",
          "- Judged per interface: a third-party frame may take Snow Peak inserts without taking Snow Peak legs or "
          "extension boards; the planner would offer only the interfaces it has.", ""]
    for b, desc in BRANDS.items():
        mine = [r for r in rows if r[0]["brand"] == b]
        npass = sum(r[1].startswith("pass") for r in mine)
        L += [f"## {b}", "", desc + f" Inserts passing: **{npass}**.", "",
              "| part | kind | size (mm) | verdict | evidence | note |", "|---|---|---|---|---|---|"]
        for it, v, seen in mine:
            ev = ", ".join(f"[{k}]({u})" for k, u in zip(["src", "src2"], it["src"]))
            L.append(f"| {it['sku']}: {it['name']} | {it['kind']} | {seen} | {v} | {ev} | {it.get('note', '')} |")
        L.append("")
    L += ["## Not taken now", "", "| brand | status | why |", "|---|---|---|"]
    L += [f"| {b} | {s} | {w} |" for b, s, w in NOT_TAKEN]
    tp = json.loads((CAT / "thirdparty.json").read_text(encoding="utf-8"))["parts"]
    L += ["", f"## In the catalogue ({len(tp)})", "",
          "| SKU | part | span | size (mm) | evidence |", "|---|---|---|---|---|"]
    for s, t in tp.items():
        a = t["assembled_mm"]
        L.append(f"| {s} | {t['title_en']} | {t['span'] / 2:g}U | {a['w']:g} x {a['d']:g} x {a['h']:g}"
                 f"{' (h est.)' if t.get('assembled_estimated') else ''} | {' + '.join(t['fit_evidence'])} |")
    L.append("")
    OUT.write_text("\n".join(L), encoding="utf-8")
    tally = {}
    for it, v, _ in rows:
        tally.setdefault(it["brand"], {}).setdefault(v.split(":")[0], 0)
        tally[it["brand"]][v.split(":")[0]] += 1
    print(json.dumps(tally, indent=1))
    for it, v, seen in rows:
        if it["kind"] == "insert":
            print(f"{it['brand'][:8]:8} {it['sku'][:22]:22} span {it['span']/2:g}U  {seen:22} {v}")
    print("wrote", OUT)


if __name__ == "__main__":
    main()
