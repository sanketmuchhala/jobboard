# AGENTS.md

jobsboard.dev: live tech jobs read from employers' own public ATS boards, published as a static site,
open JSON/Markdown/Atom files, and a stateless remote MCP server. Python 3.12 pipeline, vanilla JS site,
TypeScript Cloudflare Worker.

## Commands

```sh
uv sync                                   # Python deps
uv run ruff check .                       # lint (line length 120)
uv run pytest                             # Python tests (no network: tests/fakes.py)
npm ci && npm test                        # site tests (node:test + jsdom)
cd worker && npm ci && npm test           # Worker tests (Vitest)
uv run python scripts/ingest.py --limit-boards 15 --dry-run   # live smoke run, temp DB
uv run python -m ingest.export --database-url sqlite:///data/main.db --out public   # build the site
uv run python -m ingest.manifests && uv run python scripts/validate_manifests.py   # agent manifests
uv run python scripts/validate_companies.py --diff-only --base origin/main        # roster rows
```

## Layout

- `ingest/`: ATS workers (`greenhouse.py`, `lever.py`, `ashby.py`, `workday.py`, `recruitee.py`,
  `pinpoint.py`, `hn.py`), `http.py` (PoliteClient), `url_validator.py` (direct-employer gate),
  `classify.py`, `enrich/`, `lineage.py`, `artifacts.py`, `export.py`, `cycle.py` (production run).
- `db/`: SQLite/Postgres store and numbered migrations. `data/companies.csv`: the roster.
- `web/`: the site. `worker/`: Cloudflare Worker (`/mcp` and the curl routes only).
- `skills/local-resume-job-scout/`: portable agent skill.

## Non-negotiable rules

1. Public, documented ATS endpoints only. No scraping of HTML career pages, no headless browsers,
   proxies, logins, cookies, CAPTCHA bypass, or rate-limit circumvention. Honour robots.txt.
   At most 2 requests/second per host; back off on 429 and 5xx (`ingest/http.py`).
2. Every apply link is the employer's own ATS or careers URL. Never an aggregator link.
   Do not weaken `ingest/url_validator.py` to raise volume.
3. Never fabricate company slugs, API responses, job listings, test results or verification results.
4. Never drop a job because classification or enrichment failed; store it as uncategorized/unknown.
5. Observational language only. Days open and repost counts describe public ATS snapshots. Never label
   a posting or employer as fake, a scam or a ghost job.
6. $0/month: no paid services, no paid or external LLM calls (classification is deterministic).
7. Never commit secrets, `.env`, `*.db`, `node_modules/`, `.venv/`, keys, or raw ATS dumps.
8. Never force-push `main`. Run ruff and the tests before every commit; never push failing code.
9. Adding a data source or deleting data needs the owner's approval.

## Data flow

`ingest/cycle.py` (GitHub Actions, every 8 hours, every board) downloads the SQLite databases from the
`data` release, fetches due boards, upserts, enriches, assigns lineages, closes jobs missing from two
consecutive clean fetches, archives jobs closed over 30 days, uploads, and triggers the Pages deploy,
which runs `ingest.export` (site + `/v1` artifacts).

<!-- posthog:setup:start -->
## PostHog

This folder sends data to PostHog project 596897 on https://us.posthog.com, set in `posthog.json`. Start PostHog tasks with these commands:

- Adding tracking for a new feature: `hog skills read instrument-product-analytics`
- Web analytics: `hog skills read instrument-web-analytics`
- Feature flags and experiments: `hog skills read instrument-feature-flags`, `hog skills read instrument-experiments`
- Debugging errors (error tracking): `hog skills read instrument-error-tracking`
- Logs, metrics, and tracing (APM): `hog skills read instrument-logs`, `hog skills search metrics`, `hog skills read instrument-tracing`
- Querying data from other tools (data warehouse): `hog skills read instrument-data-warehouse`
- Tracking how agents use an MCP server (MCP analytics): `hog skills read instrument-mcp-analytics`
- Checking metrics or answering product questions: `hog query run "<HogQL>"` (see `hog skills search query data` for how to write HogQL)
- Sending PostHog's browser requests through the app's own domain (reverse proxy): `hog skills read instrument-reverse-proxy`
- Anything else: `hog skills search <keywords>`
<!-- posthog:setup:end -->
