# Status — 2026-12-03: v1.6.0 on prod; dev ahead only by the 24 third-party inserts (held)

**Release 1.6.0 (owner 12-03: 行，上吧; scope: 不含第三方插件).** Ships the four Snow Peak store layouts
(examples), the examples-card image fix and the newer-parts shape fixes. `HOLD_THIRD_PARTY` stays True.

**Release 1.5.0 (owner: 这部分可以上prod; scope: hold the inserts).** Ships the 12 watch parts, the
half net + half griddle, the December prices and the Takibi stand / compact Jikaro / LV-091 rulings.
The third-party inserts stay on dev: `build_public.py` `HOLD_THIRD_PARTY = True` drops every part with
a `brand` from the prod catalog copy (so no palette rows, no /p/ pages; part_pages.mjs now reads the
SHIPPED catalog) and AI.md's `<!-- third-party -->` passages; the empty palette section hides. To
release them: set it False, move their CHANGELOG bullet into a version.

## 2026-12-03: the parts added since 1.4.5, set beside the photographs (dev)

The 2026-11 audit covered the parts then in the catalogue; the 23 Snow Peak parts added since had not
been checked the same way. Run: `data/runs/2026-12-03T05-24-57Z_model-audit-new/` (render_bench.mjs
now frames a stove's BODY, not its 2-3 m chimney; make_sheets.py / pair.py put the photos beside the
renders; findings.md). Fixed: ST-210 Alma (the hood is clear glass in flat strips, top carry handles,
vents on the long faces, a steel ash pan), ST-110 MK (hollow firebox you see through, louvred end
doors, baffle and grate), LV-250 (legs 185 / 65 in from the ends, A-shaped, rails full length, wire
stays outside the leg at the top and inside it at the bottom), CK-036 (new `lightTrayGroup`: a 1.6
sheet, lips down at the short ends; it fell through to a 10 mm slab), KH-002BK (grey tank, black
dish), PG-025 (hinoki tone, thin brown lines), BG-016 on the bench (its tote branch sat after the
`role === "case"` branch and never ran). Looked at and left: CK-912/913/914 and their rails, CK-055,
DB-030, LV-500 (the top overhangs its legs a little more than the hero shows), LV-010TR (the stay
between the X's may be a diagonal wire, not a bar), FES-043-BK, FES-366, ST-032BSR.

## 2026-12-03: Snow Peak store layouts as examples (dev)

- **Owner asked for presets from the JP site's examples.** Source: Snow Peak Japan's "Snow Peak Layout
  System" page (9 staff layouts, Low/Middle/High), buffered with each styling page and all 73 photos
  in `data/buffer/official-layouts/` (cards.json, cards_items.json, photos/, sheets/). The
  "利用アイテム" lists carry colour variants and unrelated gear, so the PHOTOGRAPHS decided each layout.
- **Four rebuilt** (templates.js, `by: "sp"`, `src` = the styling page; SP_SOURCE = the page):
  sp-kitchen (Rinku 61247486: CK-150@830 + GS-230 + 2x CK-085, CK-117TR off the end = the page's
  "全幅約2.2m", DB-030 + LV-066TR under), sp-counter (Tosashimizu 37970835: CK-150 + CK-149 end to end
  @830, CK-116TR at the far end, CK-119TR x2 = the photos' semicircle turning the run back, CK-117TR +
  CK-116TR counter, CK-118TR closing it; 3 FD chairs), sp-duo (Rinku 57112388, Zeyz Pro.: CK-903 +
  CK-902 @400, Takudo in the 2-unit, GS-355 + flat burner, CK-153TR, LV-039, LV-091 + LV-093),
  sp-low (Tosashimizu 47074816: the IGT Low Style Set, CK-149@400).
- **Not rebuilt:** the low-chair card (chairs, not a table), the 雪峰苑 BBQ card (same staff and site
  as sp-counter; the takoyaki plate isn't in the catalogue), the Rarge Pro. tarp card (One Action
  table, no IGT), Land Nest and Landlock (tents; the IGT barely shows).
- Grid + file menu show them under "Snow Peak store layouts" with a link to the page (6 languages).
- Fixed on the way: example pictures were 143x300 strips (`<img height=300>` beat the CSS aspect-ratio;
  now `height: auto`). Also on prod until the next release.
- Local-dev trap: the dev planner draws photo textures async, so a thumbnail or screenshot taken right
  after a load can show bamboo BLACK. The public build's tpl/*.jpg are fine -- check those.

## 2026-12-02 (later): the 12 watch candidates IN, CK-160 half net + half griddle (dev; prod on hold)

- **Owner: 都收吧** -- all 12 store-watch candidates are catalogue parts (`_add`, each with its
  evidence); `store_watch.py --report` now finds 0 IGT products missing.
  - **ST-110 MK Stove** (slot, span 4): manual p.5 frames CK-149/150/903/904 (+GF-015, not a host),
    trays CK-026/CK-085, shelter legs 300/400; p.9 必ず中央に -> new `centre_only` + problem
    `w.stove.centre` (3-unit: half-unit tray each side; 4-unit: 1-unit tray each side). Span MEASURED
    off the front elevation (stand 507); chimney 2000 ESTIMATED (p.11 sketch, not to scale).
    `mkStoveGroup`. Store-only, 390,500 yen.
  - **KH-002BK Takudo** (slot, span 3): manual gives 334 h x 371 x 358 only; the in-frame set-up
    (hangs by its guard in a ~1.5-unit opening, top plate 20 proud) is READ OFF THE PHOTOS.
    Shelter-only stove (manual p.15). `takudoGroup`.
  - **PG-025 IGT Shogi Board** (slot, span 3, 377 x 360 x 18; JP point gift, US $290). `shogiBoardGroup`.
  - **CK-055 Mesh Rack Stand, DB-030 Gabbing Stand, LV-250 Single Action Rack, LV-010TR Single Action
    Table M (bamboo)**: free-standing props (role seating; `meshRackStandGroup`, `gabbingStandGroup`,
    `oneActionRackGroup`, `oneActionTableGroup`).
  - **FES-366-BG/GR/OR Gear Container** (storage, holds 1 unit), **BG-016 Gear Tote M** (case; the
    US sells it as the Jikaro Carrying Case), **FK-347 TTA set** (CK-300 x2 + CK-303): catalogue parts.
- **CK-160 half net + half griddle (owner: 允许):** surface `mix` = S-029HA + S-029HD, on the
  CK-160 (module menu) and on the Takibi's grill bridge (chip `tak.mix`), billed one each.
  S-029HD is the US 340 x 208 x 33 (UK prints 380 x 215 x 40); its third photo shows it beside a half
  net on the CK-160. `halfGriddleInto` / `halfGriddleGroup` (bench).
- Caught before commit: this change's first part.js edit was a brace-less `if` that sent every bench part past the grill branch to
  the ridged plate; fixed, and the smoke now counts the stoves' meshes on the bench.

## 2026-12-02: store data, the monthly watch, and four open rulings (dev; prod on hold)

- **Store data** from snowpeak-sale-watch's daily snapshots, no crawl. `scripts/store_watch.py`
  refreshes `data/us_products_latest.json` (US stock + price; collection memberships kept from the
  last live `fetch_us.py`), `fetch_regions.py` JP/UK. **A price is the REGULAR price = the highest a
  store has listed since the watch began** (`shopify_history_max`; JP max over every `catalog_*`):
  ~900 US/UK variants were on sale, and the JP store marks down in steps with no compare-at
  (CK-219 14,800 -> 4,290). Limit: a markdown older than 2026-07-14 reads as regular (LV-071RD
  ¥9,300 vs GY ¥19,800). `_add` parts now fill a null region from the snapshots (build_catalog).
- **Monthly watch:** task `IgtStoreWatch` (install-watch-task.ps1; 3rd of the month 13:00 UTC,
  runhidden) runs `store_watch.py --report --ntfy`: pushes only on a NEW IGT product not in the
  catalogue, a newly unlisted part, or a price move vs the last report (`data/runs/*_store-watch/`).
  Decided non-parts go in `catalog/store_watch.json` `ignore`. Today's 12 candidates: all taken in
  (owner: 都收吧), see the section above.
- **Takibi in the Jikaro (owner: 要补上):** ST-032BSR Base Plate Stand L/M added (`_add`, role
  takibi_option, `baseStandGroup`: X of two waisted slotted plates, 440x440x107). `core.takibiGround`:
  in a Jikaro's opening the plate AND stand are required (ST-050 manual 必ず…使用), shown ON + locked,
  billed; elsewhere `n.stand` is a toggle that brings the plate. With the stand the pit stands 107 up
  (feet through the plate's holes onto the stand); plate alone now lifts it 2 (its floor), not 9.
- **Jikaro compact = 890 / 370** (owner: 按照说明书来), layout.json `short_in`; panel depth still 260.
- **LV-091 = 580 w x 650 d** (manual 幅580×奥行650); the 650 is the reclined back, the skid stays at
  the measured 579 from the lip (lowBeachChairGroup stations now hang off the lip). LV-093 to its JP
  spec 580 x 650 x 690, seat 300 (was estimated 600 x 600 x 640 / 260).
- **Gear bags in a frame: closed** (owner: 合上) -- already drawn so (`gearBagGroup`), no change.
- **Stakes: not billed** (owner: 不用加).
- **CK-160 "no mixed halves":** ruled later the same day (owner: 允许), see the section above.

## 2026-12-02: third-party inserts -- 24 IN (dev), prod awaits the owner

Owner's rule: first take what CERTAINLY meets the IGT standard AND comes as a system.
`py scripts/thirdparty_review.py` -> docs/third-party.md (the standard from our own Snow Peak
measurements: insert across 340-365, along n x 125 -12/+1; every candidate per interface). The owner
approved batch 1 = the 24 passing slot inserts (Camping Moon 11, BUENOFE 7, 37Camp 3, Biloc 3):
catalog/thirdparty.json, merged by build_catalog.py as role slot_module with `brand`, `model`,
`fit_evidence` (size / korogi), `fit_src`, `shape` (slab / bin / mesh -> moduleGroup), `color_hex`
(folded into COLORS at load), `assembled_estimated` + `est_note` for 5 unpublished heights. SKUs carry a
brand prefix (CM- 37C- BNF- BIL-): Camping Moon's CK-26 is not Snow Peak's CK-026. Palette section
#thirdparty, subhead per maker, row drops the maker's name; hover card + part page say maker and
evidence; bench shows maker / evidence / estimate and links the shops. Prices: us = cents from a US
store (Korogi, campingmoon.com, BigTent's USD), jp = yen (37Camp's JPY via ?currency=JPY).
Next tiers: their hosts (frames, Biloc Octa, 37Camp container), side hangers on the long rail, BUENOFE
rail joints, adjustable legs. Pending (no sizes): Henrik Seo, MONTERRA. Out: BIGANT, Wood & Burn,
TOKYO CRAFTS, theEarth. Raw captures: data/buffer/thirdparty/2026-12-02/.
## 2026-12-02: Snow Peak's autumn-2026 IGT parts (released in 1.4.6)

Owner asked to add what Kōrogi's "My IGT" builder (korogi.co/pages/my-igt) showed that we lacked.
Found by diffing the sale-watch JP snapshot of 2026-12-02 against the catalogue. Added through
`overrides.json` `_add` (NOT a JP re-sync: a full `sync_jp_specs.py` + build also rewrote material
punctuation and image lists on ~100 parts and dropped CK-218's JP specs, since it left the JP store).
- **ST-210 Alma Stove** (slot module, 1 unit, `almaStoveGroup`, chimney to 2958). Its manual's rules in
  `warnings()`: designated frames CK-149/150/903/904 only (strict, `designated_hosts`, not widened by
  frame equivalence), never an end unit, a designated tray each side (CK-026/085/125TR/126TR), bamboo
  beside it = note, 660/830 legs = note (shelter needs 300/400). Six new `w.stove.*` strings, 6 languages.
- **CK-912/913/914 + -1 rails**: lightweight collapsible frames, same build as CK-902/3/4.
- **CK-036** half-unit light tray, sold as a pair: `per_set: 2`, bomLines bills ceil(n/2) sets.
- **LV-500 Noga Table** (Snow Peak x Helinox): a prop, `nogaTableGroup`.
- **Fixed on the way:** every collapsible frame billed its own rail set a second time (the rails are in
  the frame's box); CK-902-1/903-1/904-1 weighed one rail, not the pair.
- **FES-043-BK IGT Side Tray** (black, festival limited): role `side_tray`, a hook-on guest with
  `cantilever: true` (core `cantilevers()`: no legs, no height step, a leaf) and its shafts in its own
  record (`hooks_mm` / `hook_edge`, read through `hookRec` when textures.json has no plan view).
  connections.guests `side_tray` has `no_adapter`, so a frame's long rail (rail joint) is never offered.
  Drawn by `igtSideTrayGroup` (`sideTrayGroup` is the TTA round tray CK-304). LV-310 not offered.
- Smoke 72 green.

## Open, as of 2026-11-26

**Owner to rule** (one sentence each; the Takibi stand, Jikaro 890/370, LV-091, gear bags, stakes,
the CK-160 mix and the 12 watch candidates were ruled 2026-12-02, see the top):
- `roundedBox` leaves radii of 10 mm or less sharp (left on purpose: rounding them changes the whole catalogue's look).
- Defaults taken on the evidence, the owner's to overturn: shared joint for frames joined end to end;
  GS-450R plate 250 x 360; boards 14 / 9 mm; GS-230 without its windscreen in a frame.
- Stakes are not billed (owner 2026-12-02: 不用加).

**Parked by the owner** (do not raise): heat-clearance rule (`data/heat-clauses-2026-08-02.json`,
start from `proposed_rules`); photo mode; tent/shell bodies (need photogrammetry or image-to-3D);
real campsite pads; the AI entry's remote MCP (stage 3; llms.txt + core + `scripts/igt.mjs` work);
GS-230 photo top.

**Tarps (dev only, the public build hides shelters):** Octa tip horns ~10 deg too steep in the side
elevation (point-loaded tip node); TAKIBI Evo Pro and Penta have no cut pattern and bill the cloth
only. Their manuals are not in `data/buffer/manuals/` yet. Worth doing before tarps go public.

**Not gaps:** GF-051/052 are excluded from the layout system on purpose (fixed garden furniture,
see overrides). Set-content quantities are not modelled, but the app shows no set-vs-parts saving,
so nothing a visitor sees depends on them.

## History
> **2026-11-18: model audit, batch 2 released as v1.4.3** (merged 2026-11-15). Every planner-visible
> finding of the 2026-11-11 audit is now fixed: seven family branches (frames, boards, cooking,
> racks, fire and layout tables, self-contained tables, seating), each rebuilt against the
> photographs in its own worktree and squashed onto main as one commit per family. See CHANGELOG
> [1.4.3]. Decisions taken on the evidence, the owner's to overturn: the shared joint is the
> default for frames joined end to end (`sharedJoint !== false`); GS-450R's plate is 250 x 360
> (`plate_mm`); boards are 14 / 9 mm (`board_mm`); the GS-230 has no windscreen in a frame;
> SET-200 is 1598 x 749 x 795 and LV-085 470 wide, vendor numbers kept as `published_mm`; CK-220 is
> 555 x 354 x 450, still estimated; units in the Extension IGT's bay sit a board's thickness below
> the tops. **Left open:** the Takibi inside the Jikaro still stands on the ground (the manual
> wants a base plate and stand; the stand is not in the catalogue); the Jikaro's compact form is
> 885 / 365 here and 890 / 370 in its manual; LV-091's width and depth may be swapped; the BBQ box's
> "no mixed halves" rule; gear bags open or closed. **The bench-only parts skipped then were done on 2026-11-18** (released as
> v1.4.4): BG-031/032 as closed soft boxes, DB-005 as its wire hoop with three prongs,
> UG-90x as soft rolls with wrap straps, CK-020 as a flat square U with its hooks, GR-006 as a pan
> (also the planner's two copies), S-029HA and ST-032MAR as square-woven nets, the lid-trays as
> folded sheet, GF-010 / GF-015 / GF-051 / GF-052, ST-032BP and ST-032S on the bench, the Light
> boards' finer procedural grain (`bamboo-fine` in proctex.js), the cushion's seam.
> Released as 1.4.5: the cases are smooth cloth (`softRollGeo` in parts3d.js) with wrap straps and
> flat handles; textured stainless sheets use `sheetResponse` in materials.js (0.62 / 0.42), which
> is what stopped the lid-trays reading gunmetal in the planner and on the bench.
> `scripts/make_textures.py` would overwrite the hand-corrected board outlines, hooks and leg holes
> in `catalog/textures.json` (each carries a `hand_note`): do not re-run it over those parts.
>
> **2026-11-15: model audit, batch 1 fixed; released as v1.4.2.** The audit of
> 2026-11-11 set every part beside Snow Peak's photographs (116 parts on the bench, 37 layouts, 985
> photos): 92 graded, 8 faithful / 40 minor / 43 wrong. Findings with file:line are in
> `data/runs/20261111_model-audit/findings.md` (local, gitignored) with the render scripts that
> produced them (`render_bench.mjs`, `render_scenes.mjs`, `make_sheets.py`); the photos are buffered
> in `data/buffer/gallery/<sku>/`. **Batch 1 (the small fixes with the widest reach) is in:** rail
> seat on the inner edge (`materials.js railProfile`); frame end pieces as solid blocks, frame at its
> published length, rivets in the rail (`frameGroup`); wood no longer tinted twice (`grainMaterial`,
> `igtWoodTop`, `extIgtGroup`, `bambooShelfGroup`); `roundedBox` and `slab` no longer grow by their
> bevel; wires as straight runs with fillets (`bentTube`) in the mesh trays, half-unit tray rebuilt;
> pick boxes no longer write depth (CK-220); a non-board layout table no longer takes its height as
> its thickness (LV-039); TP-260 at its fabric size; self-contained tables' feet on the ground;
> CK-080R-EC black; the bench hands slot modules over along-rail first.
> **Open on 11-15, batch 2 (ALL SHIPPED in 1.4.3 on 2026-11-18, see CHANGELOG -- not open now):** GS-450R (open bowl, 250 x 360 plate), GS-355 (flush,
> tray below), GS-1000, GP-040, CK-090 legs on the stand, CK-080R frame section, CK-180 length and
> teak, collapsible frames' silver end bars, Takibi bowl/legs/colour, Jikaro legs, corner outlines
> re-traced, CK-153/154 brackets under the board, board thickness, LV-039's own builder, the chairs.
> **Owner to rule:** joint legs default (the CK-175 photo shows two, not four), board thickness
> 14/9, bags open or closed in a frame, the Double Burner's windscreen, catalogue numbers the photos
> dispute. `roundedBox` still leaves any radius of 10 mm or less sharp (its guards are in metres);
> left alone on purpose, since rounding them changes the look of the whole catalogue.

> **2026-08-02 post-wrap:** the parked queue's #1 shipped — **scale figures** (adult ~7.5-head
> / toddler ~4.5-head canons, standing/seated, height chips off published medians, BOM-exempt,
> pose in INTENT; smoke 18 checks). Also fixed: palette search had silently dropped every
> section added after the original id list (Cooking/trays/racks/freestanding). `41ca460`.

> **2026-09-30: PUBLIC at https://igt.iqis.app** (no login; igt.gardenplace.cc 301s there via a redirect rule in that zone). `py scripts/build_public.py &&
> npx wrangler deploy` -- Workers static assets (wrangler steered new Pages projects there), custom
> domain via `wrangler.jsonc`. The public build ships NO Snow Peak photo: grains drawn by
> `web/proctex.js` at each photo's mean colour, plan-view decals and hover thumbnails dropped, bench
> + `img/` excluded, "not affiliated" line in the header; `SMOKE_ROOT=dist npm run smoke` asserts
> no photo is requested. The repo/tailnet planner is unchanged (`web/build.js` PUBLIC=false).
> Redeploy after any catalog or app change -- nothing auto-deploys.

> **2026-10-01: short links.** `worker/index.js` (the site's only code; runs for `/api/*` and `/s/*`
> only): POST `/api/s` stores the `#d=` payload in KV `igt-short` under an 8-char hash of it (same
> design = same id; payload must gunzip to a real layout; 20 mints/min/IP), `/s/<id>` 302s to
> `/web/#d=…`, unknown ids to `/web/#missing=`. The share card mints one and falls back to the long
> link wherever there is no Worker (serve.py, tailnet) -- so short links exist only on the public site.
> "Copy the full link" stays in the card. Test locally: `npx wrangler dev --port 8830 --local`.

> **2026-10-01: part pages + starter templates.** `core.partInfo(sku)` = what a part fits onto /
> what fits onto it, grouped by place (end/rail/edge/opening/bay), derived by evaluating every part
> standing alone and reading its next moves -- the menus' own rules, no second list. In-app page:
> `openPartPage` (the (i) on a library row, the selection toolbar, a module's menu, `#part=SKU`),
> with the planner's own drawing (`docShot`: the live renderer on a one-part scene, synchronous).
> Public: `scripts/part_pages.mjs` (run by build_public) writes `dist/p/<SKU>/` -- English HTML +
> `shot.jpg` drawn by the built planner in headless Chrome -- plus sitemap.xml / robots.txt.
> Templates: `web/templates.js` (4 layout docs, smoke checks each buildable), in the layouts menu and
> as picture cards on any empty page.

> **2026-10-02: v1.0.0 released; channels.** prod = igt.iqis.app (`dist/`), dev = igt-dev.iqis.app
> (`dist-dev/`, wrangler env `dev`, own KV + rate limit, EXPERIMENTAL on: AI entry + tents; noindex,
> DEV badge). `web/build.js` stamps CHANNEL/EXPERIMENTAL/VERSION/COMMIT (`*` = dirty tree).
> RELEASE: bump `VERSION` + add `## [x.y.z]` to CHANGELOG.md, commit on main, `py scripts/deploy.py
> prod` (refuses dirty/non-main/already-tagged/no-entry; smokes repo + dist; deploys; tags + pushes).
> Dev any time: `py scripts/deploy.py dev`. Gate new experimental UI on `EXPERIMENTAL` from build.js.

> **2026-10-02: share links carry the page name + an optional author.** Share card has a "sign it"
> field (localStorage `igt.author`); links/exports carry `name` (not default "Page n") and `author`
> (signer, else the page's received author -- last sharer only, no chain). Landing names the new page
> after it and stores `author` on the page (tab tooltip, "by X" note); the snapshot plate's byline says
> "by X". Smoke round-trips both.

> **2026-10-02: AI entry = under development.** The header's AI link stays `hidden`; README and
> docs/AI.md (-> /llms.txt, /web/ai) now say so. The engine + `scripts/igt.mjs` are the working part.

> **2026-10-13: onboarding (users found it hard to start).** `web/tour.js` = guided tour: STEPS each
> point at one element (or a 3D point, `api.endDot()` = projected end-edge tab) and WAIT on `done()`
> (reads the design), so actions advance it, not a Next button. Spotlight takes no pointer events -- the
> app stays live. Runs on a new "Tutorial" page. Offered once on first visit (`igt.tour` in localStorage),
> header **tour** (hidden on phones -- no room), About, empty state, `#tour`. Templates 4 -> 10; header
> **examples** card (`templateGrid`; a template may set `view`/`zoom` for its thumbnail -- the tarp does).
> The height button carries `data-act=height` for the tour. Smoke: offered on first visit + walks steps 1-4.
> 2026-10-14: only BOARDS (kind ext) land floating from the library now; frames/tables/props are set down
> (still draggable). The ghost frame waiting for "lock" was the newcomer trap, so the tour's "place" step
> is gone (8 steps).
> 2026-10-15: library board click hooks onto the selected table (`boardTarget`/`addBoard`: end before rail,
> nearer end first; hover preview shows it hooked); falls back to floating. Examples' pictures prebuilt by
> part_pages.mjs into dist/web/tpl/<id>.jpg (grid open 3.5 s -> 5 ms). Anonymous counts: `count()` in app.js
> (PUBLIC only, sendBeacon) -> Worker POST /api/e -> Analytics Engine datasets igt_events / igt_events_dev
> (blob1 = event name, nothing else). Events: tour.offer.auto|button, tour.step.N, tour.end.N, tour.later,
> tour.done, tpl.open.<id>. Query: AE SQL API `SELECT blob1, count() FROM igt_events GROUP BY blob1`.
> Page views: Cloudflare Web Analytics, loaded by web/stats.js on igt.iqis.app only (zone auto-install
> turned OFF 2026-10-15 so it is not counted twice). `?notrack=1` sets localStorage igt.notrack: no page
> views, no counts (count() checks it); `?notrack=0` clears it. serve.py swallows /api/e.

> **2026-10-05: SYMMETRY FIX.** A square lattice is cocircular everywhere, so Delaunay picked every
> square's diagonal ONE way -> one-handed bias + lopsided area weights: a symmetric pitch hung up to 23 cm
> lopsided (Octa). Fix: lattice coords warped mirror-symmetrically (x *= 1 + 1e-4 j^2, z *= 1 + 1e-4 i^2):
> no ties -> unique triangulation -> mirror-symmetric. Now mirror corners agree within 3 mm (smoke: 1 cm).
> It also moved the Octa: its "4x" fit was the lopsided mesh's extra sag. On the symmetric mesh BOTH
> tarps fit at mainPull 1 = the manuals' 均等 (Octa: dip 0.21 vs 0.20, wing centres 0.99 vs 1.01, poles
> 4.83 vs 4.93; Hexa L guyed 7.58 vs 7.80 across). Horns at the tips are ~40 deg over the last ~0.2 m --
> the Octa elevation draws ~10 deg there (point-loaded tip node; not fixed).
> **2026-10-05: DEFAULT = THE MANUAL'S ORDER (owner).** `DEFAULTS[family]` carry order "wings" + mainPull 1
> for every family (octa was briefly 4, see the symmetry fix). TAUT is stored EXPLICITLY as order "mains" (an absent key now reads back as the
> default). `ridgeOf`: order !== "wings" -> taut. This supersedes the 2026-10-02 "taut = straight with a
> slight dip" default (still available as the taut chip). Smoke's taut-ridge check now asks for "mains".
> **2026-10-05: RIDGE ORDER + WOVEN MESH.** `pitch.order = "wings"` (+ `mainPull`): ridge NOT pinned; pole tops
> pinned in x/y, free along z, pulled at their two 二又 legs' pegs (staked at the taut pitch's place) with
> mainPull x a wing rope's tension. Ridge dip + pole spacing + horns are outputs. Presets `tarp.RIDGES`:
> taut / soft 1x / medium 2x / firm 4x (menu row "Ridge", `ridgeOf(P)`). Evidence: Hexa L soft pegs out
> 11.72 x 7.58 vs published 12.2 x 7.8 (taut 7.17 across); Octa firm = manual side elevation (dip 0.22 vs
> 0.20, poles 4.95 vs 4.93). The "185-200 cm ridge" in the old header had NO source -- removed.
> MESH: `flatMesh` is now a square lattice (H = 280 mm; warp along the ridge, weft across, x = 0 column =
> ridge) + outline samples, Bowyer-Watson Delaunay, clipped, wound consistently (clockwise x-right/z-up --
> mixed winding shaded the cloth flat). Threads (edges within ~20 deg of an axis) stiff, rest bias 0.35.
> The ring mesh hung a free ridge off its hub (a V). Taut results unchanged within 2 cm; ~40% faster.
> Fast mode on a free ridge = 1/2 steps (poles must slide), ~10 cm off on the Hexa soft; full on release.

> **2026-10-05: TARP MODE (EXPERIMENTAL -> dev only).** `web/tarpmode.js`, a full-screen `<dialog>`: own
> scene, two renderers (orbit 3D + ortho plan, up = -z so A sits at the bottom), peg handles dragged in plan.
> State = `pitch.pegs` {key: {x, z}} in the tarp's OWN frame (solve output frame: ridge on z, origin =
> ridge midpoint). Keys (`tarp.pegKey`): corner name; main/mid 二又 legs `T-`/`T+` -- except a main leg
> whose peg an Octa end corner shares, which answers to the corner's name (one peg, one key). Solver: a
> corner with a user peg is pulled AT it (3D unit vector; raised mid = sum of its two legs); each output peg
> carries need/have/deg/short; `res.short` = letters. `solvePitch(sku, pitch, {fast})` = 1/4 steps, 1/2
> iters, ~50 ms, within ~1 cm -- used while dragging; full solve on release -> onChange -> n.pitch, render,
> undo. Octa wing-centre legs now 45 deg too. Pitch rows = `fillTarpPitch()` shared by the options menu
> and tarp mode. Ghosts = `tarpGhosts(n)`: build-group clones (nodes tagged `g.userData.nodeId`) with faded
> material clones, in the tarp's frame. Test hook: `openTarpModeFor(n)` returns {pegsOnScreen, solution}.

> **2026-10-04: TAKIBI Octa = solved cloth (v1.2.0).** `tarp.js octa()`: cut from the manual's VECTOR plan
> (TP-430_manual_web.pdf p.4 path 477 -> `scripts/derive_octa_pattern.py`): along the ridge as drawn,
> across stretched to the published 450 (the plan is the pitched tarp, foreshortened across). New vertex
> role `mid` = wing centre: free cloth (no rope) or a 140 Wing Pole + 7 m 二又; stored in `pitch.corners`
> (null = down), billed as a MAIN pole (TP-140). End corners carry `peg: "main"`: their 3 m rope and the
> main 二又 leg share one peg (manual), which sets the main rope's reach. Calibration: along-ridge guyed
> 9.6 m vs published 8.8 (smoke 12%). ACROSS the published 750 is UNREACHABLE (450 cloth + 2 m ropes max
> 6.56 m, proof in the octa() comment) -- the 750 and the drawing are one schematic; only 450 is trusted.
> UI: wing-centre chips + the manual's fire rule (warn unless both mains are 280).
> **2026-10-05 Octa calibration = `rope45`** (manual p.4: ropes ~45 deg to the ground): main legs reach = pole
> top height (pegs 8.89 m apart vs 8.80 published), end corners pulled AT the main peg, side corners' 2 m
> ropes taken up to 45 deg. Fit to the manual's SIDE ELEVATION (p.11, vector, to scale -- pole spacing 4.93
> vs our 4.95 ridge): corners 1.47/0.98/1.03 vs drawn 1.27/0.87/1.01 m; smoke holds 25 cm. Pull MAGNITUDE
> changes nothing (cloth is taut) -- only the pull DIRECTION sets a corner's height. Hexa/recta unchanged.
> **Corner letters**: `tarp.letterOf(sku, name)` = A.. in ring order from T; pitch menu is one pass round
> the ring; `clothTarpGroup({letters})` draws them when the tarp is selected (blue = poled).

> **2026-10-02: tarps + poles on the bill.** Tarp weights in overrides `_add` (`weight_source` says
> which: the H/tarp-only listing). TP-440 / TP-851 are sold ONLY as sets with their own main poles
> (`poles_included: ["main"]`): weight = the set, the bill adds no main poles. TAKIBI's are aluminium Wing
> Poles; the Amenity's are STEEL (owner caught both, 2026-10-04).
> Poles are catalog parts, role `pole` (never a node, no library row, no part page): TP-001/002/003/140
> Wing Poles, TP-022 Alu 170 (main 170 AND sub 170 -- no 170 Wing Pole is listed), TP-080 / TP-161 sold
> as pairs (`per_set` 2). `core.bomLines` bills a footprint node only if it is a tarp: cloth +
> `tarpPoleSkus(n)` from `tarp.polesOf(sku, pitch)`. Tents/shells stay off the bill. Tarps without a
> cut (Octa, Evo Pro, Penta) bill the cloth only. Smoke holds the 8.8 kg example. Not billed yet: stakes.

> **2026-10-02: shelters = tarps only; tarps are solved cloth.** Tents/shells dropped from the library
> (models not good enough; still load from old layouts). The "layer lock" is gone -- `pickNode()`
> prefers anything that is not a footprint under the pointer, so a tarp never steals a click and can
> always be picked. `web/tarp.js`: flat pattern (curved cut) -> ring mesh -> position-based cloth
> relaxation, pitched TAUT: the ridge is pinned pole top to pole top with a gentle 2% dip (RIDGE_SAG;
> owner: taut = straight with a slight soft dip, not a free sag), the poles' plan spacing follows from the
> ridge length; links are TENSION-ONLY and the bias (quad diagonals) is soft -- rigid diagonals or
> compression-resisting links pleated the cloth under a dipping ridge; gravity is weighted by node AREA;
> guyed wings pull out+down along the centre line, sub-poles pin a corner's height; poles LEAN (0-15 deg,
> default 5): top = length x cos, foot inboard by length x sin. Guy ropes have LENGTHS (manual: 2 m / 3 m,
> 10 m 二又 mains) and pull along the straight rope to their peg, re-aimed as the corner settles; the
> pegs are solved too (`sol.anchors[].pegs`, `sol.guyed`), and CALIBRATION = Snow Peak's published
> guyed footprint (Hexa L 780 x 1220 -> solved 7.2 x 11.7, smoke holds 10%). The earlier photo-based
> 0.2h wing height was wrong: matching the footprint puts guyed wide wings ~1.0 m, Hexa L ~13 m2.
> Smoke also holds the gentle ridge dip, single-corner sub-pole, sub-poles adding area. Node state `n.pitch = {a, b, corners: {NR,WR,WL,NL | CR1..}, lean}` (each wing corner its own
> sub-pole or null=guyed; `left`/`right` still read as a side's default) (in INTENT; legacy numeric `config` = both
> poles). Patterns: TP-861/862 from the manual drawing (not to scale; narrow end 400 / wide end 500 --
> NOT symmetric end to end), TP-440/851 estimated from them, Rectas = published rectangle.
> Penta / Octa / Hexa Evo Pro still use the old fixed-footprint drawing. ~140 ms per solve, cached.

**Verdict: ready to share with family over the tailnet.** The code side of launch is done;
two operational steps remain, both the owner's (below).

## What this phase shipped (2026-07-29 → 08-02)

- **Launch hardening** — a 12-agent adversarial review (42 confirmed findings,
  `data/launch-review-2026-07-29.json`), then every P0/P1 fixed and the fixes re-reviewed:
  share links land as a NEW page instead of destroying the recipient's book; catalog boot
  fails loudly instead of dead-silent; `/anno` is 403 unless `--anno`; path-aware caching;
  multi-touch pinch safety; 44px touch targets; three-state hint; the works.
- **Visual polish** — word-button toolbar, 4.5:1 contrast, per-theme `color-scheme`,
  two radius tokens, focus rings.
- **Palette taxonomy** — categories follow the catalog's own attach mechanisms
  (hook / slide / slot / hang); frames joined the normal rows; slot modules are browsable.
- **Model fidelity, three rounds** — the 7-family audit (`data/model-audit-2026-07-29.json`)
  cleared: shadows/fog/clearcoat scene pass, procedural GS-450R, frame end caps, GP-040 wire
  frame, LV-310 A-stand, soft tubs, TTA hardware, hung-cloth chairs, Jikaro's four legs, the
  recess AO crease. Physics rules: the gas line needs a long-rail exit (from the manuals).
- **Shelters** — all 9 tarps STAND (hexa catenary, recta 6-pole roof, penta wedge, octa),
  each with a Wing Pole length option; the Land Lock stands with two-tone crown, faceted
  frames, huge windows, and openable front/rear awnings — the honest ceiling of
  measurement-plus-photo procedural modeling.
- **Engineering floor** — on-demand rendering (an idle scene draws ZERO frames; a phone
  stays cool) and a 15-check smoke test (`npm run smoke`) wired into a pre-push hook.
  Live-fire tested: a planted regression was caught by exactly its assertion and the push
  was blocked.

## Owner's two steps before sharing the link (both settled: the task runs; the site went public 2026-09-30)

1. Install the keepalive task (elevated PowerShell):
   `powershell -ExecutionPolicy Bypass -File scripts\install-task.ps1`
   — then kill the hand-started `pythonw` on 8812 and let the task respawn it.
2. A phone dry-run over cellular (WiFi off): open the tailnet URL, place a frame, hook a
   board, round-trip a share link.

## Parked, in priority order

- ~~Human figure for scale~~ — DONE 2026-08-02 (`41ca460`), see note at top.
- ~~Layout → PNG export~~ — DONE 2026-08-02 (`26b7c47`): the "photo" button composes a plate
  (hero view + ortho plan with scale bar + grouped bill + carry weight); phone → share sheet,
  desktop → download. Smoke = 19 checks.
- **Heat-clearance rule** — MINED 2026-08-02/03, **implementation on hold by owner**. All seven
  burner/fire manuals read (scans → fitz → images); clauses + the 4-rule proposal live in
  `data/heat-clauses-2026-08-02.json` (local-only). The headline: clearance scales with output
  (GS-450R/355 = 1m up/30cm around; GS-1000 = 2m/1m; GS-230 & charcoal = never under anything
  flammable), tents are a CO red-line, CK-160 charcoal explicitly bans wood boards/gas devices
  as IGT neighbours. When the go comes, start from the JSON's `proposed_rules` block.
- **Heat-clearance rule** from the manuals (M) — the gas-exit rule's sibling.
- **Real campsite pads** from the campground data (M, cross-project design chat first).
- **Tents/shells bodies** — needs owner resources (photogrammetry of owned tents, or an
  image-to-3D account); procedural is at its ceiling.

## Standing references

- Full findings: `data/launch-review-2026-07-29.json`, `data/model-audit-2026-07-29.json`
- Smoke: `npm install` once, `npm run smoke` (+ `SMOKE_ROOT=dist` for the public build); hook at `scripts/hooks/pre-push`
- The bench (`/web/part.html`) is owner-only tooling; `/anno` writes need `serve.py --anno`
