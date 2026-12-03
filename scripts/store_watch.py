#!/usr/bin/env python3
"""Snow Peak's stores, read from the sale-watch snapshots: refresh our US data, and say what changed.

snowpeak-sale-watch already captures the US, UK and JP stores every day
(V:/projects/tools/snowpeak-sale-watch/data/catalog-history/<region>/raw_<date>.json.gz), so this
reads those -- no crawl. Two jobs:

  refresh  data/us_products_latest.json gets today's US stock and the REGULAR price for every item it
           holds: the highest the store has listed since the watch began (fetch_regions'
           shopify_history_max), because in a sale `price` is the sale price and a markdown does not
           always carry `compare_at_price`. Its collection memberships (which say what is IGT at
           all) are kept: a snapshot has none. Regions: run fetch_regions.py (also snapshot-only).
  watch    what a person should look at: Snow Peak products that name the IGT but are not in the
           catalogue (JP and US), catalogue parts no store lists any more, and price changes since
           the last watch. Decided candidates go in catalog/store_watch.json (`ignore`), so they are
           not raised again.

    py scripts/store_watch.py              # refresh + watch report (data/runs/<ts>_store-watch/)
    py scripts/store_watch.py --report     # watch only, write nothing but the report
    py scripts/store_watch.py --report --ntfy   # the monthly task: push only if something is NEW
"""
import argparse
import ast
import glob
import gzip
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_catalog import sku_keys  # noqa: E402
from fetch_regions import shopify_history_max  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
RUNS = DATA / "runs"
CAT = ROOT / "catalog"
SALE = Path(os.environ.get("IGT_SALE_WATCH", "V:/projects/tools/snowpeak-sale-watch/data/catalog-history"))
NTFY = os.environ.get("IGT_NTFY", "https://ntfy.sh")
TOPIC = os.environ.get("IGT_NTFY_TOPIC", "siqi-homelab-28f3f8c70f4de949")
# Not \b: Python counts kana and kanji as word characters, so "IGTフレーム" has no boundary after T.
IGT_RE = re.compile(r"(?<![A-Za-z])IGT(?![A-Za-z])|アイアングリル|Iron Grill", re.I)


def lit(x):
    """The JP rows keep some fields as Python reprs; read them without eval."""
    if not isinstance(x, str):
        return x or {}
    try:
        return ast.literal_eval(x)
    except (ValueError, SyntaxError):
        return {}


def snapshot(region):
    snaps = sorted(glob.glob(str(SALE / region / "raw_*.json.gz")))
    if not snaps:
        sys.exit(f"no {region} snapshot under {SALE / region}")
    d = json.loads(gzip.open(snaps[-1]).read().decode("utf-8"))
    return Path(snaps[-1]).name, d["captured_at"], d["raw"]


def regular(v):
    """Regular price of a Shopify variant: compare_at when the item is on sale."""
    p = float(v.get("price") or 0) or None
    c = float(v.get("compare_at_price") or 0) or None
    return max(p, c) if p and c else p


def refresh_us(us, rows, captured, name):
    best = shopify_history_max("us")     # regular price = the highest listed (see fetch_regions)
    by_handle = {p["handle"]: p for p in rows}
    by_sku = {v["sku"]: (p, v) for p in rows for v in p.get("variants", []) if v.get("sku")}
    listed = gone = 0
    for it in us["items"]:
        p = by_handle.get(it["handle"])
        if not p:
            hit = next((by_sku[v["sku"]] for v in it.get("variants", []) if v.get("sku") in by_sku), None)
            p = hit[0] if hit else None
        if not p:
            it["available"] = False
            it["us_listed"] = False
            for v in it.get("variants", []):
                v["available"] = False
            gone += 1
            continue
        listed += 1
        it["us_listed"] = True
        if p["handle"] != it["handle"]:        # moved: keep our handle, follow the URL
            it["us_url"] = f"https://www.snowpeak.com/products/{p['handle']}"
        snapv = {v.get("sku"): v for v in p.get("variants", [])}
        for v in it.get("variants", []):
            sv = snapv.get(v.get("sku"))
            if sv:
                v["price_usd"] = round(max(best.get(v["sku"], 0.0), regular(sv) or 0.0), 2) or None
                v["sale_usd"] = float(sv["price"]) if v["price_usd"] and float(sv["price"]) < v["price_usd"] else None
                v["available"] = bool(sv.get("available"))
        own = next((v for v in it.get("variants", []) if v.get("sku") == it.get("sku")), None)
        if own and own.get("price_usd"):
            it["price_usd"] = own["price_usd"]
        it["available"] = any(v.get("available") for v in it.get("variants", []))
    us["source"] = f"snowpeak-sale-watch {name} (US Shopify snapshot); collections from the last live fetch_us.py"
    us["captured_at"] = captured
    return listed, gone


def catalog_keys(parts):
    keys = set()
    for p in parts:
        keys.update(sku_keys(p["sku"]))
    return keys


def watch(parts, us_rows, uk_rows, jp_rows, ignore):
    known = catalog_keys(parts)
    ign_sku = ignore.get("sku", {})
    ign_name = [re.compile(k, re.I) for k in ignore.get("name", {})]
    skip = lambda sku, name: (any(k in ign_sku for k in sku_keys(sku))
                              or any(r.search(name or "") for r in ign_name))

    cands = []
    for r in jp_rows:
        sku = (r.get("sku") or "").strip()
        if not sku or any(k in known for k in sku_keys(sku)):
            continue
        ld, sp = lit(r.get("ld")), lit(r.get("specs"))
        name, desc = ld.get("name", ""), ld.get("description", "")
        hay = " ".join([name, desc, json.dumps(sp, ensure_ascii=False)])
        m = IGT_RE.search(hay)
        if not m or skip(sku, name):
            continue
        cands.append({"sku": sku, "region": "jp", "name": name, "url": r.get("url"),
                      "price": r.get("html_price"), "size": sp.get("サイズ"),
                      "why": re.sub(r"\s+", " ", hay[max(0, m.start() - 60): m.end() + 90])})
    for p in us_rows:
        skus = [v.get("sku") for v in p.get("variants", []) if v.get("sku")]
        tagtxt = " ".join(p.get("tags") or []) if isinstance(p.get("tags"), list) else str(p.get("tags"))
        if not (p.get("product_type") == "Iron Grill Table" or IGT_RE.search(p["title"] + " " + tagtxt)):
            continue
        if any(k in known for s in skus for k in sku_keys(s)) or any(skip(s, p["title"]) for s in skus or [""]):
            continue
        if any(c["sku"] in skus for c in cands):
            continue
        cands.append({"sku": skus[0] if skus else p["handle"], "region": "us", "name": p["title"],
                      "url": f"https://www.snowpeak.com/products/{p['handle']}",
                      "price": p["variants"][0].get("price") if p.get("variants") else None,
                      "why": f"product_type {p.get('product_type')}"})

    listed = set()
    for rows in (us_rows, uk_rows):
        for p in rows:
            for v in p.get("variants", []):
                if v.get("sku"):
                    listed.update(sku_keys(v["sku"]))
    listed.update(k for r in jp_rows if r.get("sku") for k in sku_keys(r["sku"].strip()))
    # A catalogue SKU is often the bare model and the stores sell it by colour: LV-091 is listed as
    # LV-091KH / LV-091BR / LV-091-AZ. So a listed SKU that is ours plus a colour tail counts.
    def is_listed(sku):
        if any(k in listed for k in sku_keys(sku)):
            return True
        tail = re.compile(re.escape(sku) + r"-?[A-Z]{1,3}$")
        return any(tail.match(s) for s in listed)
    unlisted = sorted(p["sku"] for p in parts
                      if not p.get("brand") and not p.get("excluded") and p["role"] != "figure"
                      and not is_listed(p["sku"]))

    prices = {}
    want = {k: p["sku"] for p in parts if not p.get("brand") for k in sku_keys(p["sku"])}
    for p in us_rows:
        for v in p.get("variants", []):
            if v.get("sku") in want and regular(v):
                prices.setdefault(want[v["sku"]], {})["us"] = int(round(regular(v) * 100))
    for p in uk_rows:
        for v in p.get("variants", []):
            if v.get("sku") in want and regular(v):
                prices.setdefault(want[v["sku"]], {})["uk"] = int(round(regular(v) * 100))
    for r in jp_rows:
        s = (r.get("sku") or "").strip()
        if s in want and r.get("html_price"):
            prices.setdefault(want[s], {})["jp"] = int(r["html_price"])
    return cands, unlisted, prices


def previous_report():
    reps = sorted(RUNS.glob("*_store-watch/report.json"))
    return json.loads(reps[-1].read_text(encoding="utf-8")) if reps else None


def push(title, body):
    req = urllib.request.Request(NTFY, method="POST", headers={"Content-Type": "application/json"},
                                 data=json.dumps({"topic": TOPIC, "title": title, "message": body[:3900],
                                                  "tags": ["shopping_cart"]}).encode("utf-8"))
    urllib.request.urlopen(req, timeout=20).read()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--report", action="store_true", help="watch only; do not touch data/us_products_latest.json")
    ap.add_argument("--ntfy", action="store_true", help="push a summary if anything is new since the last report")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")

    us_name, us_at, us_rows = snapshot("us")
    _, _, uk_rows = snapshot("uk")
    _, _, jp_rows = snapshot("jp")
    parts = json.loads((CAT / "igt-catalog.json").read_text(encoding="utf-8"))["parts"]
    ignore = json.loads((CAT / "store_watch.json").read_text(encoding="utf-8")).get("ignore", {})
    prev = previous_report()

    if not a.report:
        us = json.loads((DATA / "us_products_latest.json").read_text(encoding="utf-8"))
        listed, gone = refresh_us(us, us_rows, us_at, us_name)
        ts = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H-%M-%SZ")
        body = json.dumps(us, ensure_ascii=False, indent=1)
        (DATA / f"us_products_{ts}.json").write_text(body, encoding="utf-8")
        (DATA / "us_products_latest.json").write_text(body, encoding="utf-8")
        print(f"US refresh from {us_name}: {listed} items listed, {gone} not on the US store")

    cands, unlisted, prices = watch(parts, us_rows, uk_rows, jp_rows, ignore)
    # Today's prices against the last watch's: a sale, a markdown or a price rise shows here. (Not
    # against the catalogue, whose price is the highest ever listed -- every sale would read as a change.)
    was = (prev or {}).get("prices", {})
    moved = {s: {r: (was.get(s, {}).get(r), v) for r, v in pr.items() if was.get(s, {}).get(r) not in (None, v)}
             for s, pr in prices.items()} if prev else {}
    moved = {s: d for s, d in moved.items() if d}
    new_c = [c for c in cands if c["sku"] not in {x["sku"] for x in (prev or {}).get("candidates", [])}]
    new_u = [s for s in unlisted if s not in set((prev or {}).get("unlisted", []))]

    ts = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H-%M-%SZ")
    out = RUNS / f"{ts}_store-watch"
    out.mkdir(parents=True, exist_ok=True)
    report = {"at": ts, "snapshot": us_name, "candidates": cands, "unlisted": unlisted, "prices": prices,
              "moved_since_last": moved, "new_candidates": [c["sku"] for c in new_c],
              "newly_unlisted": new_u}
    (out / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"\nIGT products not in the catalogue: {len(cands)} ({len(new_c)} new since the last watch)")
    for c in cands:
        print(f"  {'*' if c in new_c else ' '} {c['sku']:14s} {c['region']}  {c['name'][:34]:34s} {c.get('price')}  {c['url']}")
    print(f"\ncatalogue parts no store lists: {len(unlisted)} ({len(new_u)} new)")
    print("  " + ", ".join(unlisted))
    print(f"\nprices moved since the last watch: {len(moved)}" if prev else "\nprices: first watch, no baseline")
    print(f"\nreport: {out / 'report.json'}")

    if a.ntfy and (new_c or new_u or moved):
        lines = [f"new IGT product: {c['sku']} {c['name']}" for c in new_c]
        lines += [f"no longer listed: {s}" for s in new_u]
        lines += [f"price moved: {s} " + ", ".join(f"{r} {o}->{n}" for r, (o, n) in d.items()) for s, d in list(moved.items())[:15]]
        push(f"IGT planner: {len(new_c)} new, {len(new_u)} unlisted, {len(moved)} prices", "\n".join(lines))
        print("pushed")


if __name__ == "__main__":
    sys.exit(main())
