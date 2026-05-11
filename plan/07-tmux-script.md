# tmux Orchestration Script

The `start.sh` script at the repo root starts all services in a tmux session with per-window log files and a status overview pane.

## Window Layout

```
Session: modernjs
├── win 0: status     ← live tail of all logs + service health checks
├── win 1: docker     ← Docker Compose (PostgreSQL)
├── win 2: db-migrate ← runs migrate + seed, then exits
├── win 3: api        ← Hono API server (port 3001)
├── win 4: web        ← Next.js dev server (port 3000)
└── win 5: shell      ← free interactive shell at repo root
```

## Script: `start.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

# ─── Config ────────────────────────────────────────────────────────────────────
SESSION="modernjs"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_DIR="$ROOT/logs"
API_PORT=3001
WEB_PORT=3000
DB_READY_TIMEOUT=30   # seconds to wait for Postgres to be healthy

mkdir -p "$LOG_DIR"

# ─── Helpers ───────────────────────────────────────────────────────────────────
log()  { echo "[start.sh] $*"; }
die()  { echo "[start.sh] ERROR: $*" >&2; exit 1; }

tmux_send() {
  local window="$1"; shift
  tmux send-keys -t "${SESSION}:${window}" "$*" Enter
}

wait_for_port() {
  local port="$1" label="$2" elapsed=0
  log "Waiting for $label on port $port..."
  until nc -z localhost "$port" 2>/dev/null; do
    sleep 1; (( elapsed++ ))
    [[ $elapsed -ge $DB_READY_TIMEOUT ]] && die "$label did not start within ${DB_READY_TIMEOUT}s"
  done
  log "$label is up (port $port)"
}

# ─── Kill any existing session ──────────────────────────────────────────────────
tmux kill-session -t "$SESSION" 2>/dev/null || true

# ─── Create session (detached) ─────────────────────────────────────────────────
tmux new-session -d -s "$SESSION" -n "status" -x 220 -y 50

# ─── Window 1: Docker / PostgreSQL ─────────────────────────────────────────────
tmux new-window  -t "$SESSION" -n "docker"
tmux_send docker \
  "cd '$ROOT' && docker compose up 2>&1 | tee '$LOG_DIR/docker.log'; echo '[ docker exited ]'"

# ─── Wait for Postgres ─────────────────────────────────────────────────────────
wait_for_port 5432 "PostgreSQL"

# ─── Window 2: DB migrate + seed ───────────────────────────────────────────────
tmux new-window -t "$SESSION" -n "db-migrate"
tmux_send db-migrate \
  "cd '$ROOT' && pnpm db:migrate 2>&1 | tee '$LOG_DIR/db-migrate.log' && pnpm db:seed 2>&1 | tee -a '$LOG_DIR/db-migrate.log'; echo '[ migrate+seed done ]'"

# ─── Window 3: API server ───────────────────────────────────────────────────────
tmux new-window -t "$SESSION" -n "api"
tmux_send api \
  "cd '$ROOT' && pnpm --filter @modernjs/api dev 2>&1 | tee '$LOG_DIR/api.log'"

# Wait for API to be ready before starting web (avoids tRPC connection errors on startup)
wait_for_port "$API_PORT" "API"

# ─── Window 4: Next.js web ──────────────────────────────────────────────────────
tmux new-window -t "$SESSION" -n "web"
tmux_send web \
  "cd '$ROOT' && pnpm --filter @modernjs/web dev 2>&1 | tee '$LOG_DIR/web.log'"

# ─── Window 5: Free shell ──────────────────────────────────────────────────────
tmux new-window -t "$SESSION" -n "shell"
tmux_send shell "cd '$ROOT'"

# ─── Window 0: Status overview ─────────────────────────────────────────────────
# Split into 4 panes: one per log stream
tmux select-window -t "${SESSION}:status"

# Top-left: API log
tmux send-keys -t "${SESSION}:status" \
  "tail -F '$LOG_DIR/api.log' 2>/dev/null || (echo 'waiting for api.log...'; sleep 2; tail -F '$LOG_DIR/api.log')" Enter

# Top-right: Web log
tmux split-window -t "${SESSION}:status" -h
tmux send-keys -t "${SESSION}:status" \
  "tail -F '$LOG_DIR/web.log' 2>/dev/null || (echo 'waiting for web.log...'; sleep 3; tail -F '$LOG_DIR/web.log')" Enter

# Bottom-left: Docker/DB log
tmux split-window -t "${SESSION}:status.left" -v
tmux send-keys -t "${SESSION}:status" \
  "tail -F '$LOG_DIR/docker.log' 2>/dev/null || (echo 'waiting for docker.log...'; sleep 1; tail -F '$LOG_DIR/docker.log')" Enter

# Bottom-right: Health check loop
tmux split-window -t "${SESSION}:status.right" -v
tmux send-keys -t "${SESSION}:status" \
  "watch -n 3 'echo \"=== Service Health $(date +%H:%M:%S) ===\"; \
  nc -z localhost 5432 2>/dev/null && echo \"[OK] PostgreSQL :5432\" || echo \"[--] PostgreSQL :5432\"; \
  nc -z localhost ${API_PORT} 2>/dev/null && echo \"[OK] API        :${API_PORT}\" || echo \"[--] API        :${API_PORT}\"; \
  nc -z localhost ${WEB_PORT} 2>/dev/null && echo \"[OK] Web        :${WEB_PORT}\" || echo \"[--] Web        :${WEB_PORT}\"'" Enter

# Even-ize the layout
tmux select-layout -t "${SESSION}:status" tiled

# ─── Attach ────────────────────────────────────────────────────────────────────
log ""
log "  Turborepo / modernjs starting"
log "  Web  → http://localhost:${WEB_PORT}"
log "  API  → http://localhost:${API_PORT}"
log "  Logs → $LOG_DIR/"
log ""
log "  Attaching to tmux session '$SESSION'..."
log "  Tip: Ctrl-b d to detach, Ctrl-b 1-5 to switch windows"
log ""

tmux attach-session -t "$SESSION"
```

## Usage

```bash
# Make executable once
chmod +x scripts/start.sh

# Start everything
./scripts/start.sh

# Detach from tmux without stopping services
Ctrl-b d

# Re-attach later
tmux attach-session -t modernjs

# Stop everything
tmux kill-session -t modernjs
docker compose down
```

## Keyboard Shortcuts (inside the session)

| Shortcut | Action |
|----------|--------|
| `Ctrl-b 0` | Status overview (4-pane log view) |
| `Ctrl-b 1` | Docker / PostgreSQL window |
| `Ctrl-b 2` | DB migrate window |
| `Ctrl-b 3` | API server window |
| `Ctrl-b 4` | Web / Next.js window |
| `Ctrl-b 5` | Free shell |
| `Ctrl-b d` | Detach (services keep running) |
| `Ctrl-b [` | Scroll mode (arrow keys to scroll log) |
| `q` | Exit scroll mode |

## Log Files

```
logs/
├── docker.log       ← PostgreSQL container output
├── db-migrate.log   ← migration + seed output
├── api.log          ← Hono API server
└── web.log          ← Next.js dev server
```

All log files are appended with `tee` so they persist across service restarts within the same session. Rotate with `> logs/api.log` from the shell window.
