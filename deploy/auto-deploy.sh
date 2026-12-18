#!/usr/bin/env bash
# TOP-WEB auto deploy — รันบน server ทุก 2 นาทีผ่าน cron
#
# ทำงานเมื่อมี tag ใหม่รูปแบบ v* (เช่น v1.0.1) ที่:
#   1) อยู่บน branch main
#   2) GitHub Actions "Checks" ของ commit นั้นผ่านแล้ว
# ขั้นตอน: build image ใหม่ (เว็บเดิมยังรันอยู่) -> backup claim-db -> รัน migration ที่ยังไม่เคยรัน
#          -> สลับ ~/top-web ไป release ใหม่ -> เช็ค health -> ถ้าไม่ผ่าน rollback ไป release เดิม
#
# ใช้งาน:
#   top-web-auto-deploy.sh                      ปกติ (cron เรียก)
#   top-web-auto-deploy.sh --status             ดูสถานะ
#   top-web-auto-deploy.sh --retry <tag>        เอา tag ออกจากรายการที่ fail เพื่อให้ลองใหม่
#   top-web-auto-deploy.sh --baseline <label>   (ครั้งแรกครั้งเดียว) บันทึกว่า migration ใน ~/top-web รันไปแล้ว
#
# วิธีติดตั้ง: ดู deploy/README.md
set -Eeuo pipefail

REPO_URL="https://github.com/Top-Provider/TOP-WEB.git"
API="https://api.github.com/repos/Top-Provider/TOP-WEB"
CHECK_NAME="check"                 # ชื่อ job ใน .github/workflows/check.yml
BASE="$HOME/top-web-deploy"
REPO="$BASE/repo.git"
RELEASES="$BASE/releases"
SHARED="$BASE/shared"              # deploy.env, tunnel.env, .env (ใช้ร่วมทุก release)
STATE="$BASE/state"
LIVE="$HOME/top-web"               # symlink -> releases/<tag>
PROJECT="top-web"                  # docker compose project name
IMAGE="top-web"
HEALTH_URL="http://127.0.0.1:3100/"
DB_CONTAINER="claim-db"
BACKUP_CMD="$HOME/bin/backup-claim-db.sh"
KEEP_RELEASES=3

TAG=""
log() { printf '%s [%s] %s\n' "$(date '+%F %T')" "${TAG:--}" "$*"; }

env_value() { # อ่านค่าจาก shared/deploy.env โดยไม่ source ไฟล์
  grep -m1 "^$1=" "$SHARED/deploy.env" 2>/dev/null | cut -d= -f2- | tr -d '\r' | sed -e 's/^"//' -e 's/"$//' || true
}
DB_USER="$(env_value DB_USER)"; DB_USER="${DB_USER:-claim}"
DB_NAME="$(env_value DB_NAME)"; DB_NAME="${DB_NAME:-claim}"
psql_q() { docker exec -i "$DB_CONTAINER" psql -X -U "$DB_USER" -d "$DB_NAME" -v ON_ERROR_STOP=1 -q "$@"; }

ensure_migration_table() {
  psql_q -c "CREATE TABLE IF NOT EXISTS public.deploy_migrations (
    name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now(), release text);"
}

current_tag() { cat "$STATE/current-tag" 2>/dev/null || true; }
is_failed()   { grep -qxF "$1" "$STATE/failed-tags" 2>/dev/null; }

# บอกครั้งเดียวต่อข้อความ ไม่ให้ log ซ้ำทุก 2 นาที
log_once() {
  local msg="$*"
  if [[ "$(cat "$STATE/last-wait" 2>/dev/null || true)" != "$TAG $msg" ]]; then
    log "$msg"; printf '%s\n' "$TAG $msg" > "$STATE/last-wait"
  fi
}

mkdir -p "$RELEASES" "$SHARED" "$STATE"

if [[ "${1:-}" == "--status" ]]; then
  echo "live      : $(readlink -f "$LIVE" 2>/dev/null || echo '?')"
  echo "current   : $(current_tag)"
  echo "latest v* : $(git --git-dir="$REPO" tag -l 'v*' --sort=-v:refname | head -1)"
  echo "failed    : $(tr '\n' ' ' < "$STATE/failed-tags" 2>/dev/null || true)"
  echo "releases  : $(ls -1t "$RELEASES" 2>/dev/null | tr '\n' ' ')"
  echo "running   : $(flock -n "$STATE/lock" true 2>/dev/null && echo no || echo 'yes (กำลัง deploy)')"
  exit 0
fi

exec 9>"$STATE/lock"
flock -n 9 || exit 0               # มีรอบก่อนหน้ายังทำงานอยู่ (เช่นกำลัง build)

case "${1:-}" in
  --retry)
    [[ -n "${2:-}" ]] || { echo "usage: $0 --retry <tag>"; exit 2; }
    if [[ -f "$STATE/failed-tags" ]]; then
      grep -vxF "$2" "$STATE/failed-tags" > "$STATE/failed-tags.tmp" || true
      mv "$STATE/failed-tags.tmp" "$STATE/failed-tags"
    fi
    echo "removed $2 from failed-tags"; exit 0 ;;
  --baseline)
    label="${2:?usage: $0 --baseline <label>}"
    ensure_migration_table
    n=0
    for f in "$LIVE"/supabase/migrations/*.sql; do
      name="$(basename "$f")"
      [[ "$name" =~ ^[A-Za-z0-9_.-]+\.sql$ ]] || { echo "skip bad name: $name"; continue; }
      psql_q -c "INSERT INTO public.deploy_migrations(name, release) VALUES ('$name', '$label') ON CONFLICT DO NOTHING;"
      n=$((n + 1))
    done
    echo "baseline: marked $n migrations as applied ($label)"; exit 0 ;;
  "") ;;
  *) echo "unknown option: $1"; exit 2 ;;
esac

# ---------- หา tag ที่ต้อง deploy ----------
if ! git --git-dir="$REPO" fetch -q --force --prune origin \
     '+refs/heads/main:refs/heads/main' '+refs/tags/*:refs/tags/*' 2>/dev/null; then
  log_once "git fetch จาก GitHub ไม่ได้ (จะลองใหม่รอบหน้า)"; exit 0
fi

TAG="$(git --git-dir="$REPO" tag -l 'v*' --sort=-v:refname | head -1)"
[[ -n "$TAG" ]] || exit 0
[[ "$TAG" != "$(current_tag)" ]] || exit 0
is_failed "$TAG" && exit 0

mark_failed() { log "FAILED: $*"; printf '%s\n' "$TAG" >> "$STATE/failed-tags"; exit 1; }

[[ "$TAG" =~ ^v[0-9A-Za-z._-]{1,60}$ ]] || mark_failed "ชื่อ tag ใช้ไม่ได้"
SHA="$(git --git-dir="$REPO" rev-parse "$TAG^{commit}")"
git --git-dir="$REPO" merge-base --is-ancestor "$SHA" refs/heads/main \
  || mark_failed "commit ${SHA:0:7} ไม่อยู่บน main"

# ---------- รอ CI ผ่าน ----------
ci_status() {
  curl -fsS --max-time 20 -H 'Accept: application/vnd.github+json' \
    "$API/commits/$SHA/check-runs?check_name=$CHECK_NAME&per_page=100" |
  python3 -c '
import json, sys
runs = json.load(sys.stdin).get("check_runs", [])
if any(r.get("conclusion") == "success" for r in runs): print("success")
elif not runs or any(r.get("status") != "completed" for r in runs): print("pending")
else: print("failure")'
}
CI="$(ci_status 2>/dev/null)" || CI="pending"   # GitHub ล่ม/rate limit -> ลองใหม่รอบหน้า
case "$CI" in
  success) ;;
  pending) log_once "รอ Checks ของ ${SHA:0:7}"; exit 0 ;;
  *)       mark_failed "Checks ของ ${SHA:0:7} ไม่ผ่าน" ;;
esac

# ---------- deploy ----------
PREV="$(current_tag)"
PREV_DIR="$RELEASES/$PREV"
REL="$RELEASES/$TAG"
log "เริ่ม deploy ${SHA:0:7} (เดิม: ${PREV:-ไม่มี})"

restore_image() { [[ -n "$PREV" ]] && docker tag "$IMAGE:$PREV" "$IMAGE:latest" || true; }

rm -rf "$REL.tmp" "$REL"
mkdir -p "$REL.tmp"
git --git-dir="$REPO" archive "$SHA" | tar -x -C "$REL.tmp"
for f in deploy.env tunnel.env .env; do ln -s "$SHARED/$f" "$REL.tmp/$f"; done
mv "$REL.tmp" "$REL"

log "build image"
if ! (cd "$REL" && docker compose -p "$PROJECT" build -q --build-arg APP_VERSION="$TAG" web); then
  restore_image; mark_failed "build ไม่ผ่าน"
fi
docker tag "$IMAGE:latest" "$IMAGE:$TAG"

log "backup claim-db"
"$BACKUP_CMD" || { restore_image; mark_failed "backup DB ไม่ผ่าน"; }

if ! ensure_migration_table; then restore_image; mark_failed "สร้างตาราง deploy_migrations ไม่ได้"; fi
applied="$(psql_q -At -c 'SELECT name FROM public.deploy_migrations')"
for f in "$REL"/supabase/migrations/*.sql; do
  name="$(basename "$f")"
  grep -qxF "$name" <<<"$applied" && continue
  [[ "$name" =~ ^[A-Za-z0-9_.-]+\.sql$ ]] || { restore_image; mark_failed "ชื่อไฟล์ migration แปลก: $name"; }
  log "migration $name"
  if ! { cat "$f"; printf "\nINSERT INTO public.deploy_migrations(name, release) VALUES ('%s', '%s');\n" "$name" "$TAG"; } | psql_q; then
    restore_image; mark_failed "migration $name error (เว็บเดิมยังทำงาน, มี backup แล้ว)"
  fi
done

switch_to() { ln -sfn "$1" "$LIVE.tmp" && mv -T "$LIVE.tmp" "$LIVE"; }
healthy() {
  for _ in $(seq 1 30); do
    curl -fsS -o /dev/null --max-time 5 "$HEALTH_URL" && return 0
    sleep 2
  done
  return 1
}

log "สลับไป release ใหม่"
switch_to "$REL"
if (cd "$LIVE" && docker compose -p "$PROJECT" up -d --no-build) && healthy; then
  printf '%s\n' "$TAG" > "$STATE/current-tag"
  rm -f "$STATE/last-wait"
  log "สำเร็จ: ${SHA:0:7} ออนไลน์แล้ว"
else
  log "health check ไม่ผ่าน -> rollback ไป ${PREV:-?}"
  if [[ -n "$PREV" && -d "$PREV_DIR" ]]; then
    restore_image
    switch_to "$PREV_DIR"
    (cd "$LIVE" && docker compose -p "$PROJECT" up -d --no-build) || true
  fi
  mark_failed "เว็บใหม่ไม่ตอบ (rollback แล้ว; migration ที่รันไปแล้วไม่ถูกย้อน)"
fi

# ---------- เก็บกวาด: เก็บ release ล่าสุดไว้ KEEP_RELEASES ชุด ----------
cur="$(current_tag)"
{ ls -1t "$RELEASES" | grep -v '\.tmp$' | tail -n +$((KEEP_RELEASES + 1)) || true; } | while read -r old; do
  [[ "$old" == "$cur" ]] && continue
  rm -rf "${RELEASES:?}/$old"
  docker rmi "$IMAGE:$old" >/dev/null 2>&1 || true
  log "ลบ release เก่า $old"
done
docker image prune -f >/dev/null 2>&1 || true
exit 0
