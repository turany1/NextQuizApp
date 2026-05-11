#!/usr/bin/env bash
set -euo pipefail

SESSION="modernjs"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$ROOT/logs"
API_PORT=3001
WEB_PORT=3000
DB_READY_TIMEOUT=30

mkdir -p "$LOG_DIR"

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

tmux kill-session -t "$SESSION" 2>/dev/null || true

tmux new-session -d -s "$SESSION" -n "status" -x 220 -y 50

# Window 1: Docker / PostgreSQL
tmux new-window -t "$SESSION" -n "docker"
tmux_send docker \
  "cd '$ROOT' && docker compose up 2>&1 | tee '$LOG_DIR/docker.log'; echo '[ docker exited ]'"

wait_for_port 5432 "PostgreSQL"

# Window 2: DB migrate + seed
tmux new-window -t "$SESSION" -n "db-migrate"
tmux_send db-migrate \
  "cd '$ROOT' && pnpm db:migrate 2>&1 | tee '$LOG_DIR/db-migrate.log' && pnpm db:seed 2>&1 | tee -a '$LOG_DIR/db-migrate.log'; echo '[ migrate+seed done ]'"

# Window 3: API server
tmux new-window -t "$SESSION" -n "api"
tmux_send api \
  "cd '$ROOT' && pnpm --filter @modernjs/api dev 2>&1 | tee '$LOG_DIR/api.log'"

wait_for_port "$API_PORT" "API"

# Window 4: Next.js web
tmux new-window -t "$SESSION" -n "web"
tmux_send web \
  "cd '$ROOT' && pnpm --filter @modernjs/web dev 2>&1 | tee '$LOG_DIR/web.log'"

# Window 5: Free shell
tmux new-window -t "$SESSION" -n "shell"
tmux_send shell "cd '$ROOT'"

# Window 0: Status overview (4-pane log tail + health check)
tmux select-window -t "${SESSION}:status"

tmux send-keys -t "${SESSION}:status" \
  "tail -F '$LOG_DIR/api.log' 2>/dev/null || (echo 'waiting for api.log...'; sleep 2; tail -F '$LOG_DIR/api.log')" Enter

tmux split-window -t "${SESSION}:status" -h
tmux send-keys -t "${SESSION}:status" \
  "tail -F '$LOG_DIR/web.log' 2>/dev/null || (echo 'waiting for web.log...'; sleep 3; tail -F '$LOG_DIR/web.log')" Enter

tmux split-window -t "${SESSION}:status.left" -v
tmux send-keys -t "${SESSION}:status" \
  "tail -F '$LOG_DIR/docker.log' 2>/dev/null || (echo 'waiting for docker.log...'; sleep 1; tail -F '$LOG_DIR/docker.log')" Enter

tmux split-window -t "${SESSION}:status.right" -v
tmux send-keys -t "${SESSION}:status" \
  "watch -n 3 'echo \"=== Service Health \$(date +%H:%M:%S) ===\"; \
  nc -z localhost 5432 2>/dev/null && echo \"[OK] PostgreSQL :5432\" || echo \"[--] PostgreSQL :5432\"; \
  nc -z localhost ${API_PORT} 2>/dev/null && echo \"[OK] API        :${API_PORT}\" || echo \"[--] API        :${API_PORT}\"; \
  nc -z localhost ${WEB_PORT} 2>/dev/null && echo \"[OK] Web        :${WEB_PORT}\" || echo \"[--] Web        :${WEB_PORT}\"'" Enter

tmux select-layout -t "${SESSION}:status" tiled

log ""
log "  modernjs starting up"
log "  Web  → http://localhost:${WEB_PORT}"
log "  API  → http://localhost:${API_PORT}"
log "  Logs → $LOG_DIR/"
log ""
log "  Ctrl-b d to detach | Ctrl-b 0-5 to switch windows"
log ""

tmux attach-session -t "$SESSION"
