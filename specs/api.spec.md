# API Architecture Specification

> **Version:** 1.0.0
> **Last Updated:** 2026-08-09

*Uses the `blueprint.md` feature-spec template rather than the ADR exemption: this is a migration with a defined end state, and it defines an API contract. Both rows point at this template.*

---

## 1. Metadata & Change Log

*Treat this as the contract version history. Every breaking spec change bumps the minor/major version.*

| Version | Date | Author | Description of Changes | Linked Commit / PR |
| :--- | :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-08-09 | @clarence | Initial specification: IndexedDB → server-side SQLite, HTTP API, CLI client, Raspberry Pi host, Electron shell. | _uncommitted_ |

---

## 2. Executive Goal & Boundaries

### 2.1 Intent / Objective

Move Voodo from a browser-local IndexedDB store to a **single SQLite database owned by a Raspberry Pi**, reachable over HTTP. The Pi becomes the source of truth; the web UI, a `voodo` CLI, and an Electron desktop shell are all **clients of the same API**. This makes `voodo add "exercise"` from a laptop and the task list on a phone the same data, with no synchronisation layer.

### 2.2 In-Scope

Phased. Each phase is independently shippable and verifiable before the next begins.

**Phase 1 — Server & API** (this iteration)

- [ ] SQLite schema and migration runner over `node:sqlite` (§3.2)
- [ ] Task queries module owning all SQL (§4)
- [ ] HTTP API under `/api/tasks` (§3.3) with bearer-token auth (§3.5)
- [ ] Server-owned timer transitions — `start`/`stop` as dedicated endpoints (§3.4)
- [ ] `priority_score` computed on read, never stored (§3.2.1)
- [ ] `page.tsx` and `zen/page.tsx` migrated from `saveTasks()` to per-row mutations (§5.2)
- [ ] One-time import of existing IndexedDB rows (§6)

**Phase 2 — CLI**

- [ ] `voodo` executable: `add`, `ls`, `done`, `start`, `stop`, `rm` (§7)
- [ ] Config from `~/.config/voodo/config.json`, overridable by env
- [ ] `--json` output mode for scripting

**Phase 3 — Raspberry Pi host**

- [ ] `output: "standalone"` build, deployed by rsync
- [ ] systemd unit with `Restart=always`
- [ ] Database at `/var/lib/voodo/voodo.db`, outside the deploy directory
- [ ] Tailscale for off-LAN access; scheduled `.backup` snapshots

**Phase 4 — Electron shell**

- [ ] `BrowserWindow` pointed at the Pi, tray icon, global quick-add hotkey

### 2.3 Explicit Out-of-Scope (Non-Goals)

*Critical: AI agents will aggressively add logical-seeming features unless forbidden here.*

- **NOT** offline support. A client with no route to the Pi shows an error, not a degraded local mode. See §9.1 — this is the assumption that would invalidate the whole design if it turns out to be wrong.
- **NOT** a second writable database. Electron and the CLI hold **no** local SQLite file, no replica, no write queue. There is exactly one `.db` file and it lives on the Pi. Any change requiring sync, conflict resolution, tombstones, or vector clocks is out of scope and needs its own spec.
- **NOT** multi-user, accounts, sessions, or per-user rows. One shared bearer token gates the whole API. There is no `users` table and no `user_id` column.
- **NOT** an ORM, query builder, or migration framework. Hand-written SQL against `node:sqlite`; migrations are an ordered array of statements.
- **NOT** Server Actions for mutations. Route handlers only — the CLI and Electron need a plain HTTP surface, and a Server Action is not callable from `curl`.
- **NOT** exposing the Pi to the public internet. Tailscale or LAN only; no port forwarding, no public TLS certificate, no reverse proxy in Phase 3.
- **NOT** real-time push. No WebSocket, no SSE, no polling loop beyond the existing 1s tick. A second client sees changes on its next read.
- **NOT** migrating the UI to `app/components/ui`. That remains separately tracked in `component_library.spec.md` §7 and is untouched here.
- **NOT** deploying to Vercel, Netlify, or any serverless target. The design requires a persistent filesystem (§8).
- **NOT** Docker on the Pi in Phase 3. A systemd unit against a standalone build is the deployment.

---

## 3. Strict Machine-Readable Contracts

### 3.1 Data Structures & Schemas

Three distinct shapes. Conflating them is the most likely source of drift.

```typescript
/** As stored. Integers for booleans; epoch-ms for instants. */
export interface TaskRow {
  id: number;
  text: string;
  done: 0 | 1;
  goal_duration: number | null;   // seconds
  actual_duration: number;        // seconds, accumulated
  is_running: 0 | 1;
  last_started_at: number | null; // epoch ms, server clock
  importance: number;             // 1–5
  urgency: number;                // 1–5
  due_date: string | null;        // ISO 8601
  created_at: number;             // epoch ms
  updated_at: number;             // epoch ms
}

/** As sent over the wire. Booleans, plus the derived score. */
export interface TaskDTO {
  id: number;
  text: string;
  done: boolean;
  goal_duration: number | null;
  actual_duration: number;
  is_running: boolean;
  last_started_at: number | null;
  importance: number;
  urgency: number;
  due_date: string | null;
  priority_score: number;         // derived, never stored — §3.2.1
  created_at: number;
  updated_at: number;
}

export interface CreateTaskRequest {
  text: string;                   // required, trimmed, non-empty
  goal_duration: number | null;
  importance: number;             // 1–5
  urgency: number;                // 1–5
  due_date: string | null;
}

/** Every field optional; omitted fields are left untouched. */
export interface UpdateTaskRequest {
  text?: string;
  done?: boolean;
  goal_duration?: number | null;
  actual_duration?: number;
  importance?: number;
  urgency?: number;
  due_date?: string | null;
}

export interface TaskListResponse {
  tasks: TaskDTO[];
  /** Server clock at response time. Clients derive an offset from this
   *  rather than trusting their own `Date.now()` — §3.4.3. */
  server_time: number;
}

export interface ApiError {
  error: { code: ApiErrorCode; message: string };
}

export type ApiErrorCode =
  | "unauthorized"
  | "not_found"
  | "invalid_request"
  | "conflict";
```

All new modules follow `ui.md` §5: arrow functions, interfaces first, `null` over `undefined`, `const` only. `UpdateTaskRequest` is the one sanctioned use of optional properties — an omitted key means "leave alone", which is distinct from `null` meaning "clear it", and both are needed.

### 3.2 Schema

```sql
CREATE TABLE tasks (
  id              INTEGER PRIMARY KEY,
  text            TEXT    NOT NULL,
  done            INTEGER NOT NULL DEFAULT 0,
  goal_duration   INTEGER,
  actual_duration INTEGER NOT NULL DEFAULT 0,
  is_running      INTEGER NOT NULL DEFAULT 0,
  last_started_at INTEGER,
  importance      INTEGER NOT NULL DEFAULT 3,
  urgency         INTEGER NOT NULL DEFAULT 3,
  due_date        TEXT,
  created_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL,

  CHECK (done IN (0, 1)),
  CHECK (is_running IN (0, 1)),
  CHECK (importance BETWEEN 1 AND 5),
  CHECK (urgency    BETWEEN 1 AND 5),
  CHECK (actual_duration >= 0),
  CHECK (goal_duration IS NULL OR goal_duration > 0),
  -- A running task always knows when it started.
  CHECK (is_running = 0 OR last_started_at IS NOT NULL)
);

CREATE INDEX idx_tasks_open ON tasks (done, due_date);
```

`id` is a plain `INTEGER PRIMARY KEY` — SQLite assigns small sequential rowids. This replaces the current `Date.now()` id, which is collision-prone and unusable in a CLI. `voodo done 7` must be typeable.

`PRAGMA journal_mode = WAL` and `PRAGMA foreign_keys = ON` are set on every connection open.

#### 3.2.1 `priority_score` is derived, never stored

The current `Task` interface persists `priority_score`, and `page.tsx` then recomputes it on every render anyway — because the score depends on *how far away the deadline is right now*. A stored score is stale the moment the clock moves.

**Invariant:** there is no `priority_score` column. `computePriorityScore()` moves to `app/lib/priority.ts`, is imported by both server and client, and the server applies it when mapping `TaskRow → TaskDTO`. The wire format keeps the field so `TaskCard` is unaffected.

### 3.3 HTTP API

All routes live under `/api/tasks`. Route handlers only — a `route.ts` cannot share a segment with a `page.tsx`, which is why the API is namespaced under `/api`.

| Method | Path | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/tasks?scope=today\|all\|done` | List. `scope` defaults to `today`. |
| `POST` | `/api/tasks` | Create. Body `CreateTaskRequest`. → `201` + `TaskDTO` |
| `PATCH` | `/api/tasks/:id` | Partial update. Body `UpdateTaskRequest`. |
| `DELETE` | `/api/tasks/:id` | Delete. → `204` |
| `POST` | `/api/tasks/:id/start` | Start this task's timer (§3.4). |
| `POST` | `/api/tasks/:id/stop` | Stop it, accumulating elapsed (§3.4). |
| `POST` | `/api/tasks/import` | One-time bulk import (§6). |

`scope=today` reproduces the existing filter: not done, and either no due date or a due date at or before end-of-day **on the server's clock**. Moving this server-side means the CLI and the web UI cannot disagree about what "today" means.

Errors return the `ApiError` shape with a matching status: `401` unauthorized, `404` not_found, `400` invalid_request, `409` conflict.

### 3.4 Timer transitions are server-owned

`is_running` and `last_started_at` are **not** settable through `PATCH`. Attempting it is `400 invalid_request`.

This is the single most important contract in this document. Today the client performs the elapsed-time arithmetic and writes the result back. With more than one client that is a lost-update bug: the CLI starts a task, the still-open browser tab persists its stale copy, and the elapsed time is silently wrong.

#### 3.4.1 `POST /api/tasks/:id/start`

In one transaction:

1. For every other task where `is_running = 1`, accumulate `actual_duration += (now - last_started_at) / 1000`, then set `is_running = 0, last_started_at = NULL`.
2. Set this task's `is_running = 1, last_started_at = now`.

At most one task runs at a time — the invariant the current `startTask()` enforces client-side, moved somewhere it can actually hold.

Starting an already-running task is a no-op returning `200`, not an error.

#### 3.4.2 `POST /api/tasks/:id/stop`

Accumulate elapsed into `actual_duration`, clear `is_running` and `last_started_at`. Stopping a stopped task is a no-op returning `200`.

#### 3.4.3 Clock skew

`last_started_at` is written from the **server's** clock. A client that computes `Date.now() - last_started_at` against its own clock will be wrong by the skew between them — on a Pi without RTC that can be seconds after a reboot.

Clients therefore derive `offset = server_time - Date.now()` from `TaskListResponse` and apply it in `getDisplayedActualSeconds()`. The function keeps its signature but takes the offset as a second argument.

### 3.5 Authentication

A single shared secret in `VOODO_TOKEN`, presented as `Authorization: Bearer <token>`.

Verified **inside each route handler**, not in `proxy.ts`. Next's own documentation is explicit that Proxy — Next 16's rename of Middleware — is for optimistic checks and "should not be used as a full session management or authorization solution."

Comparison uses `crypto.timingSafeEqual`. A missing or wrong token is `401` with no detail.

If `VOODO_TOKEN` is unset the server **refuses to start**, rather than defaulting to open. A Pi on a home LAN is not a trusted network.

---

## 4. File Layout

```
app/
  api/tasks/
    route.ts                  GET (list), POST (create)
    [id]/route.ts             PATCH, DELETE
    [id]/start/route.ts       POST
    [id]/stop/route.ts        POST
    import/route.ts           POST
  lib/
    priority.ts               computePriorityScore — shared server + client
    duration.ts               parseDurationToSeconds, formatDuration — shared with the CLI
    server/
      db.ts                   connection, PRAGMAs, migration runner
      tasks.ts                every SQL statement in the codebase
      auth.ts                 bearer verification
    client/
      api.ts                  typed fetch wrapper, used by web and Electron
    legacy-idb.ts             read-only; deleted after §6 completes
cli/
  package.json                bin: { voodo: ./dist/index.js }
  src/index.ts
```

**Invariant:** `app/lib/server/tasks.ts` is the only module containing SQL. Route handlers validate, call it, and serialise.

---

## 5. Migration of Existing Call Sites

### 5.1 What gets deleted

`app/lib/db.ts` disappears. `saveTasks()` in particular must not survive in any form — it clears the object store and rewrites every task on every change, driven by an effect that fires on each `tasks` mutation. Against local IndexedDB that is merely wasteful; over HTTP it is a full-table POST per keystroke.

### 5.2 What replaces it

| Current | Becomes |
| :--- | :--- |
| `useEffect(() => persist(tasks), [tasks])` | *(removed entirely)* |
| `addTask()` local push | `POST /api/tasks`, then merge the returned `TaskDTO` |
| `toggleDone()` | `PATCH { done }` |
| `removeTask()` | `DELETE` |
| `startTask()` / `pauseTask()` | `POST :id/start` / `:id/stop` — arithmetic deleted |
| `editGoal()` / `manualAdjustActual()` / `editPriority()` | `PATCH` with the changed fields |
| `zen/page.tsx` `persistTime()` | `POST :id/stop` |

Mutations are optimistic: apply locally, fire the request, reconcile from the response. On failure, refetch the list and surface an error — never leave the UI showing a write that did not land.

`computePriorityScore` and the `todayTasks` filter move out of `page.tsx`; the server is now authoritative for both.

---

## 6. Import from IndexedDB

One-time, client-initiated, idempotent-by-refusal.

1. On first load against an empty database, the web client reads any rows from the legacy IndexedDB store.
2. It `POST`s them to `/api/tasks/import`.
3. The server inserts them **only if the `tasks` table is empty**; otherwise `409 conflict`. This prevents a second browser from duplicating everything.
4. On success the client deletes the IndexedDB database.

Ids are **not** preserved — the server assigns fresh rowids. Nothing references a task id outside the database except an open `/zen?taskId=` tab, which is acceptable collateral.

`localStorage` migration is already complete and is not carried forward.

---

## 7. CLI Contract

```
voodo add "exercise" [--goal 25m] [--importance 4] [--urgency 2] [--due 2026-08-12]
voodo ls [--all] [--json]
voodo done <id>
voodo start <id>
voodo stop [<id>]
voodo rm <id>
```

Configuration resolves in order: `VOODO_HOST` / `VOODO_TOKEN` environment variables, then `~/.config/voodo/config.json`. Missing configuration is a clear error naming the file to create, not a stack trace.

`--goal` accepts the same formats the web UI does (`25m`, `1h 30m`, `0:25`), so `parseDurationToSeconds` is shared — it moves to `app/lib/duration.ts` and the CLI imports it.

Exit codes: `0` success, `1` request failed, `2` bad usage. `--json` prints the raw `TaskDTO` array so the CLI composes with `jq`.

Argument parsing uses Node's built-in `util.parseArgs`. No `commander`, no `yargs`.

---

## 8. Constraints

- **Node ≥ 22.5** for `node:sqlite`; the Pi runs Node 24. `node:sqlite` prints an experimental warning on startup — accepted, documented, and the reason `better-sqlite3` remains a one-line swap behind `app/lib/server/db.ts`.
- **Zero new runtime dependencies** in Phase 1 and Phase 2. `node:sqlite` and `util.parseArgs` are built in.
- **Exactly one Node process per database file.** WAL tolerates concurrent readers, not two servers. Never place the `.db` on NFS or a network share.
- **Persistent filesystem required.** This rules out every serverless host (§2.3).
- **Database path from `VOODO_DB_PATH`**, defaulting to `./voodo.db` in development. On the Pi it points outside the deploy directory so an rsync cannot clobber it.
- The API is **unversioned**. With three clients that ship together, a breaking change updates all of them in the same commit.

---

## 9. Risks & Open Questions

### 9.1 Offline access — the invalidating assumption

This design assumes every client can reach the Pi whenever it is used. If the answer is "I want to add tasks on a train", the architecture is wrong: that requires a local-first store with sync, which is a materially larger project and a different spec. **Confirm before Phase 1 begins.**

### 9.2 Pi co-tenancy

If the Pi already serves other things, binding Next directly to `:3000` may collide. Phase 3 assumes the port is free. Putting Caddy in front is a small addition but is not specified here.

### 9.3 Backup is not optional

Once the Pi is the only copy, a corrupted SD card is total data loss. Scheduled `.backup` snapshots to a second device are part of Phase 3's definition of done, not a follow-up.

---

## 10. Acceptance Criteria

**Phase 1**

1. `npm run build` and `npx tsc --noEmit` pass; `ui.md` §5 conventions hold in every new file.
2. Creating, editing, completing, and deleting a task through the web UI persists across a full server restart.
3. Starting task A while task B runs stops B and accumulates B's elapsed time correctly, verified by reading the row directly.
4. `PATCH` with `is_running` or `last_started_at` returns `400`.
5. A request with a missing or wrong bearer token returns `401` and performs no write.
6. The server exits non-zero on startup when `VOODO_TOKEN` is unset.
7. Existing IndexedDB tasks appear after import; a second browser importing against a populated table gets `409` and creates no duplicates.
8. No SQL exists outside `app/lib/server/tasks.ts`.
9. `grep -r saveTasks app/` returns nothing.

**Phase 2**

10. `voodo add "exercise"` creates a task visible in the web UI on its next load.
11. `voodo ls --json | jq` yields well-formed `TaskDTO` objects.
12. `voodo start 3` is reflected as running in an open browser tab after refresh, with correct elapsed time despite laptop/Pi clock skew.

**Phase 3**

13. The Pi serves the app after a hard power cycle with no manual intervention.
14. A redeploy leaves existing tasks intact.
15. A backup snapshot exists on a second device and has been restored once, as a test.

---

## 11. Follow-up Work

- Adopting `app/components/ui` in the app pages — tracked in `component_library.spec.md` §7, unblocked but unrelated.
- The two pre-existing `react-hooks` lint errors in `zen/page.tsx` (`ui.md` §8). `persistTime` is being rewritten in Phase 1 anyway, which is the natural moment to fix the `setState`-in-effect one.
- Real-time updates between clients, if next-read latency becomes annoying in practice.
- Electron offline cache, only if §9.1 is answered differently later — and only with its own spec.
