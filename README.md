# Voodo

A task tracker with time tracking, priority scoring, and a focus mode. Dark-only, neon-on-black.

The repository holds two deliverables: a **Next.js frontend** and a **Python/FastAPI service** in `api/` that also ships a `voodo` CLI. In production both are served by a single FastAPI process on a Raspberry Pi — the frontend as a static export, the API under `/api`.

---

## Directory Structure

The Next.js app lives at the repository root rather than under `web/`. That is deliberate: the specs, the `@/*` path alias, and the component library's import paths all reference `app/…` in about thirty places, and moving them buys nothing but tidiness. Python gets its own top-level directory instead.

Entries marked **(planned)** are specified in `specs/api.spec.md` but not yet built.

```
voodo/
├── app/                            Next.js frontend — App Router, all client components
│   ├── page.tsx                    Task list, the main view
│   ├── layout.tsx                  Root layout, fonts
│   ├── globals.css                 Tailwind v4 @theme tokens — ui.md §7
│   ├── zen/                        Focus mode: full-screen timer
│   ├── components/
│   │   ├── TaskCard.tsx
│   │   └── ui/                     The component kit — ui.md §3
│   ├── admin/library/              Dev-only component gallery, 404s in production
│   └── lib/
│       ├── db.ts                   IndexedDB store — deleted once the API lands
│       └── api.ts                  (planned) generated client for the FastAPI API
│
├── api/                            (planned) Python — one package, two entry points
│   ├── pyproject.toml
│   ├── voodo/
│   │   ├── main.py                 FastAPI app; mounts /api and serves the built frontend
│   │   ├── config.py               VOODO_TOKEN, VOODO_DB_PATH
│   │   ├── db.py                   Connection, PRAGMAs, migration runner
│   │   ├── tasks.py                Every SQL statement in the project
│   │   ├── auth.py                 Bearer-token verification
│   │   ├── routers/
│   │   │   └── tasks.py            /api/tasks — api.spec.md §3.3
│   │   ├── cli.py                  `voodo add "exercise"`
│   │   └── core/                   Shared by the API and the CLI
│   │       ├── models.py           Pydantic contracts — api.spec.md §3.1
│   │       ├── priority.py         Priority scoring
│   │       └── duration.py         Parses "25m", "1h 30m", "0:25"
│   └── tests/
│
├── specs/                          Source of truth for behavior
│   ├── blueprint.md                Template for feature/system specs
│   ├── ui.md                       UI standards + code conventions (§5)
│   ├── component_library.spec.md   The /admin/library gallery
│   └── api.spec.md                 API contract, schema, deployment
│
├── scripts/                        (planned) deploy.sh — build here, rsync to the Pi
├── public/                         Static assets
├── package.json                    Frontend only; Python deps live in api/
├── next.config.ts
├── tsconfig.json
└── AGENTS.md                       Instructions for AI agents working in this repo
```

### Why the CLI lives under `api/`

`voodo add "exercise"` is a Python client, and it shares `voodo.core` with the API — the same priority scoring and the same duration parser. Splitting it into a third top-level package would mean publishing `core` separately for one consumer. One package with two entry points is simpler: `uvicorn voodo.main:app` for the server, a `voodo` console script for the CLI.

### One rule worth knowing

All SQL lives in `api/voodo/tasks.py`. Routers validate, call it, and serialise — they do not contain queries.

---

## Getting Started

### Frontend

```bash
npm install
npm run dev            # http://localhost:3000
```

Visit `/admin/library` for the component gallery. It 404s in a production build.

### API (planned)

```bash
cd api
uv sync
uv run uvicorn voodo.main:app --reload --port 8000
```

### Talking to each other in development

The frontend is a **static export** in production, which means Next rewrites are unavailable — they are unsupported under `output: 'export'` and error even in `next dev`. So the two are wired by origin, not by proxy:

- **Development** — `NEXT_PUBLIC_API_BASE=http://localhost:8000`, with CORS enabled in FastAPI behind a dev-only flag.
- **Production** — `NEXT_PUBLIC_API_BASE=""`. FastAPI serves the frontend and the API from one origin, so no CORS at all.

---

## Documentation

| Document | Covers |
| :--- | :--- |
| `specs/ui.md` | Color, elements, geometry, motion, and the code conventions (§5) every `.ts`/`.tsx` file follows |
| `specs/component_library.spec.md` | The searchable gallery at `/admin/library` |
| `specs/api.spec.md` | Schema, API contract, timer semantics, auth, and the four-phase rollout |
| `specs/blueprint.md` | When to use the feature-spec template, and when a document is a standards doc instead |

Read `specs/ui.md` §5 before writing any TypeScript here — arrow functions, interfaces first, `null` over `undefined`, no `let`.

---

## Deployment

A Raspberry Pi runs one `uvicorn` process under systemd, serving both the API and the built frontend on port 8000, with the database at `/var/lib/voodo/voodo.db`. Off-network access is via Tailscale; nothing is exposed publicly. The frontend is built on a workstation and rsynced — no Node runtime on the Pi.

Full deployment contract, including the systemd unit and backup requirements, is in `specs/api.spec.md` §8 and Phase 3.
