#!/usr/bin/env bash
# One-shot dev environment: checks device + dependencies, installs what's
# missing, then runs backend, metro, and installs the app on the device.
# Usage: ./setup.sh      (Ctrl+C stops backend + metro)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND="$ROOT/kanso-backend"
FRONTEND="$ROOT/kanso"
LOGS="$ROOT/.dev-logs"
mkdir -p "$LOGS"

GREEN='\033[0;32m'; YELLOW='\033[0;33m'; RED='\033[0;31m'; NC='\033[0m'
ok()   { printf "${GREEN}✓${NC} %s\n" "$1"; }
warn() { printf "${YELLOW}!${NC} %s\n" "$1"; }
die()  { printf "${RED}✗${NC} %s\n" "$1"; exit 1; }

# ---------- adb + device ----------
if ! command -v adb >/dev/null 2>&1; then
  for sdk in "${ANDROID_HOME:-}" "$HOME/Library/Android/sdk"; do
    [ -n "$sdk" ] && [ -x "$sdk/platform-tools/adb" ] && export PATH="$sdk/platform-tools:$PATH" && break
  done
fi
command -v adb >/dev/null 2>&1 || die "adb not found — install Android SDK platform-tools (or Android Studio)"

DEVICES=$(adb devices | awk 'NR>1 && $2=="device" {print $1}')
[ -n "$DEVICES" ] || die "no device connected (adb devices is empty) — plug in a device with USB debugging on"
ok "device connected: $(echo "$DEVICES" | head -1)"

# ---------- java (backend) ----------
resolve_java() {
  if [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/java" ]; then return 0; fi
  if /usr/libexec/java_home >/dev/null 2>&1; then
    JAVA_HOME="$(/usr/libexec/java_home)"; return 0
  fi
  local jbr="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
  if [ -x "$jbr/bin/java" ]; then JAVA_HOME="$jbr"; return 0; fi
  return 1
}
if ! resolve_java; then
  warn "no JDK found — installing Temurin via Homebrew"
  command -v brew >/dev/null 2>&1 || die "Homebrew not found — install a JDK manually (https://adoptium.net)"
  brew install --cask temurin || die "JDK install failed"
  resolve_java || die "JDK installed but not resolvable"
fi
export JAVA_HOME
ok "java: $JAVA_HOME"

# ---------- node + frontend deps ----------
command -v node >/dev/null 2>&1 || {
  warn "node not found — installing via Homebrew"
  command -v brew >/dev/null 2>&1 || die "Homebrew not found — install Node.js manually"
  brew install node || die "node install failed"
}
ok "node: $(node --version)"

if [ ! -d "$FRONTEND/node_modules" ]; then
  warn "frontend node_modules missing — running npm install"
  (cd "$FRONTEND" && npm install) || die "npm install failed"
fi
ok "frontend dependencies present"

# ---------- gemini api key check ----------
ENV_KEY=""
if [ -f "$BACKEND/.env" ]; then
  ENV_KEY=$(grep -v '^#' "$BACKEND/.env" | grep 'GEMINI_API_KEY=' | cut -d '=' -f2- | tr -d '"' | tr -d "'" || true)
fi

FINAL_KEY="${GEMINI_API_KEY:-${ENV_KEY:-}}"

if [ -z "$FINAL_KEY" ]; then
  if [ -t 0 ]; then
    printf "Please enter your Gemini API key (or press Enter to skip and run without Gemini): "
    read -r USER_KEY < /dev/tty
    if [ -n "$USER_KEY" ]; then
      echo "GEMINI_API_KEY=$USER_KEY" > "$BACKEND/.env"
      ok "Saved Gemini API key to $BACKEND/.env"
      export GEMINI_API_KEY="$USER_KEY"
    else
      warn "No key entered. Continuing without Gemini API key (Gemini-powered endpoints will accept everything)."
    fi
  else
    warn "GEMINI_API_KEY is missing. Continuing without Gemini API key (Gemini-powered endpoints will accept everything)."
  fi
fi


# ---------- cleanup on exit ----------
PIDS=()
cleanup() {
  printf "\nstopping"
  for pid in "${PIDS[@]:-}"; do kill "$pid" 2>/dev/null || true; done
  lsof -ti :8080 2>/dev/null | xargs kill 2>/dev/null || true
  echo " — done"
}
trap cleanup INT TERM EXIT

# ---------- backend ----------
if curl -s -m 1 http://localhost:8080/health >/dev/null 2>&1; then
  ok "backend already running on :8080"
elif lsof -ti :8080 >/dev/null 2>&1; then
  die "port 8080 busy but /health not answering — kill it first: kill \$(lsof -ti :8080)"
else
  (cd "$BACKEND" && ./gradlew run) > "$LOGS/backend.log" 2>&1 &
  PIDS+=($!)
  printf "starting backend"
  for _ in $(seq 1 90); do
    curl -s -m 1 http://localhost:8080/health >/dev/null 2>&1 && break
    printf "."; sleep 1
  done
  echo
  curl -s -m 1 http://localhost:8080/health >/dev/null 2>&1 || die "backend didn't come up — see $LOGS/backend.log"
  ok "backend up on :8080 (log: $LOGS/backend.log)"
fi

# ---------- metro ----------
if lsof -ti :8081 >/dev/null 2>&1; then
  ok "metro already running on :8081"
else
  (cd "$FRONTEND" && npm start) > "$LOGS/metro.log" 2>&1 &
  PIDS+=($!)
  sleep 3
  ok "metro started (log: $LOGS/metro.log)"
fi

# ---------- device port forwarding ----------
adb reverse tcp:8080 tcp:8080
adb reverse tcp:8081 tcp:8081
ok "adb reverse 8080 + 8081"

# ---------- build + install app ----------
echo "building and installing app on device (first build takes a while)…"
(cd "$FRONTEND" && npx react-native run-android) || die "app build/install failed"
ok "app installed and launched"

echo
echo "everything running — Ctrl+C stops backend + metro"
echo "  backend log: $LOGS/backend.log"
echo "  metro log:   $LOGS/metro.log"
wait
