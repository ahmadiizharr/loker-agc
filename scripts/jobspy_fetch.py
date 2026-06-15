#!/usr/bin/env python3
"""
JobSpy fetcher for Loker AGC.
Called by the Node adapter. Reads a JSON config from argv[1] (a file path) or stdin,
scrapes jobs, prints a normalized JSON array to stdout.

Config shape:
{
  "site_name": ["indeed","linkedin","google","zip_recruiter","glassdoor","bayt"],
  "search_term": "software engineer",
  "google_search_term": "software engineer jobs ...",
  "location": "London, UK",
  "results_wanted": 50,
  "hours_old": 168,
  "country_indeed": "UK",
  "is_remote": false,
  "linkedin_fetch_description": true,
  "proxies": ["user:pass@host:port", ...]   # optional
}
Output: JSON array of normalized jobs (see normalize()).
"""
import sys, json, math, datetime


def log(*a):
    print(*a, file=sys.stderr)


def to_str(v):
    if v is None:
        return None
    if isinstance(v, float) and math.isnan(v):
        return None
    s = str(v).strip()
    return s or None


def to_num(v):
    try:
        if v is None:
            return None
        f = float(v)
        if math.isnan(f):
            return None
        return f
    except Exception:
        return None


def normalize(row: dict) -> dict:
    site = to_str(row.get("site")) or "jobspy"
    job_id = to_str(row.get("id")) or to_str(row.get("job_url")) or to_str(row.get("title"))
    # salary
    interval = to_str(row.get("interval"))
    mn = to_num(row.get("min_amount"))
    mx = to_num(row.get("max_amount"))
    cur = to_str(row.get("currency")) or ""
    salary = None
    if mn or mx:
        def fmt(x):
            return f"{int(x):,}" if x else ""
        rng = "-".join([p for p in [fmt(mn), fmt(mx)] if p])
        salary = f"{cur}{rng}{(' /' + interval) if interval else ''}".strip()
    # location
    loc = to_str(row.get("location"))
    city = to_str(row.get("city"))
    state = to_str(row.get("state"))
    country = to_str(row.get("country"))
    if not loc:
        loc = ", ".join([p for p in [city, state, country] if p]) or (
            "Remote" if row.get("is_remote") else None
        )
    date_posted = row.get("date_posted")
    if date_posted is not None and not isinstance(date_posted, str):
        # pandas NaT / NaN / Timestamp handling
        try:
            if date_posted != date_posted:  # NaN check
                date_posted = None
            else:
                date_posted = str(date_posted)
        except Exception:
            date_posted = None
    if isinstance(date_posted, str) and date_posted.strip().lower() in ("nan", "nat", "none", ""):
        date_posted = None
    return {
        "source": f"jobspy:{site}",
        "source_id": job_id,
        "title": to_str(row.get("title")),
        "company": to_str(row.get("company")),
        "company_logo": to_str(row.get("company_logo")),
        "location": loc,
        "country": country or (loc.split(",")[-1].strip() if loc and "," in loc else loc),
        "remote": bool(row.get("is_remote")),
        "job_type": to_str(row.get("job_type")),
        "category": to_str(row.get("company_industry")) or to_str(row.get("job_function")),
        "level": to_str(row.get("job_level")),
        "salary": salary,
        "description": to_str(row.get("description")),
        "apply_url": to_str(row.get("job_url_direct")) or to_str(row.get("job_url")),
        "tags": [t for t in [to_str(row.get("job_level")), to_str(row.get("job_type"))] if t],
        "published_at": date_posted or datetime.datetime.utcnow().isoformat(),
    }


def main():
    raw = ""
    if len(sys.argv) > 1:
        with open(sys.argv[1], "r") as f:
            raw = f.read()
    else:
        raw = sys.stdin.read()
    cfg = json.loads(raw or "{}")

    try:
        from jobspy import scrape_jobs
    except Exception as e:
        log("ERROR importing jobspy:", e)
        print("[]")
        sys.exit(0)

    kwargs = dict(
        site_name=cfg.get("site_name") or ["indeed"],
        search_term=cfg.get("search_term") or "",
        location=cfg.get("location") or "",
        results_wanted=int(cfg.get("results_wanted") or 30),
        description_format="html",
        verbose=0,
    )
    if cfg.get("google_search_term"):
        kwargs["google_search_term"] = cfg["google_search_term"]
    if cfg.get("country_indeed"):
        kwargs["country_indeed"] = cfg["country_indeed"]
    if cfg.get("hours_old"):
        kwargs["hours_old"] = int(cfg["hours_old"])
    if cfg.get("is_remote") is not None:
        kwargs["is_remote"] = bool(cfg["is_remote"])
    if cfg.get("linkedin_fetch_description"):
        kwargs["linkedin_fetch_description"] = True
    if cfg.get("proxies"):
        kwargs["proxies"] = cfg["proxies"]

    try:
        df = scrape_jobs(**kwargs)
    except Exception as e:
        log("ERROR scraping:", repr(e))
        print("[]")
        sys.exit(0)

    out = []
    try:
        records = df.to_dict("records") if df is not None and len(df) else []
    except Exception:
        records = []
    for r in records:
        try:
            n = normalize(r)
            if n["title"] and n["source_id"]:
                out.append(n)
        except Exception as e:
            log("skip row:", e)
    log(f"scraped {len(out)} jobs from {kwargs['site_name']}")
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    main()
