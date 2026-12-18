#!/usr/bin/env node
/**
 * npm run deploy — commit งานที่ค้าง, เช็คโค้ด, push ขึ้น main แล้วติด tag เวอร์ชันใหม่
 * server (deploy/auto-deploy.sh) จะเห็น tag แล้ว deploy เองหลัง GitHub Checks ผ่าน
 *
 *   npm run deploy                          คิดข้อความ commit ให้ (กด Enter ใช้ได้เลย), ขึ้นเลข patch (v1.0.0 -> v1.0.1)
 *   npm run deploy -- "แก้หน้าแรกโหลดช้า"     ใส่ข้อความ commit มาเลย
 *   npm run deploy -- minor "เพิ่มหน้า SEO"   ขึ้นเลข minor (v1.0.1 -> v1.1.0); major ก็ได้
 *   npm run deploy -- v2.0.0 "..."          กำหนดเลขเอง
 *   npm run deploy -- --dry-run             ดูว่าจะทำอะไร โดยไม่ commit/push จริง
 *   npm run deploy -- --skip-checks         ข้าม lint/typecheck/test ในเครื่อง (CI ยังเช็คก่อน deploy อยู่ดี)
 *   npm run deploy -- -y                    ไม่ต้องถามยืนยัน
 */
const { spawnSync } = require("node:child_process");
const readline = require("node:readline/promises");

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("-")));
const positional = args.filter((a) => !a.startsWith("-"));
// PowerShell กิน "--" ของ npm run ทำให้ npm เก็บ --dry-run / -y เป็น config ของตัวเอง (npm_config_*) จึงต้องอ่านทั้งสองทาง
const DRY = flags.has("--dry-run") || process.env.npm_config_dry_run === "true";
const SKIP_CHECKS = flags.has("--skip-checks") || process.env.npm_config_skip_checks === "true";
const YES = flags.has("-y") || flags.has("--yes") || process.env.npm_config_yes === "true";

let bump = "patch";
let explicitVersion = null;
if (/^(patch|minor|major)$/.test(positional[0] || "")) bump = positional.shift();
else if (/^v\d+\.\d+\.\d+$/.test(positional[0] || "")) explicitVersion = positional.shift();
let message = positional.join(" ").trim();

// ไฟล์ที่ไม่ควรหลุดขึ้น repo (repo นี้เป็น public)
const SECRET_PATTERN = /(^|\/)(\.env(\..+)?|[^/]*\.env|[^/]*\.pem|[^/]*\.key|id_rsa[^/]*|[^/]*\.p12|[^/]*\.pfx)$/i;
const SECRET_OK = /\.example$/i;
// repo นี้เป็น public: ไฟล์ "ใหม่" ที่ดูเหมือนข้อมูลจริง/credential ต้อง commit เองโดยตั้งใจเท่านั้น
// (dump/ส่งออกข้อมูล, backup, credential ของ cloud/tunnel, ค่าตั้งของเครื่อง) — ไฟล์ที่ track อยู่แล้วไม่ติดกฎนี้
const DATA_PATTERN = /(^|\/)(\.claude\/|\.vscode\/|\.idea\/|[^/]*\.(sql|csv|tsv|xlsx?|bak|dump|sqlite3?|db|log|har|zip|tar|t?gz|7z|rar)$|[^/]*(credential|secret|service[-_]?account|token)[^/]*\.json$|\.npmrc$|\.netrc$|\.pgpass$|[^/]*\.kdbx$)/i;
const DATA_OK = /^supabase\/migrations\/[^/]+\.sql$/i;

function fail(msg) {
  console.error(`\n✖ ${msg}`);
  process.exit(1);
}

function git(gitArgs, { allowFail = false } = {}) {
  // core.quotepath=false: แสดงชื่อไฟล์ภาษาไทยตามจริง ไม่ escape
  const r = spawnSync("git", ["-c", "core.quotepath=false", ...gitArgs], { encoding: "utf8" });
  if (r.status !== 0 && !allowFail) {
    fail(`git ${gitArgs.join(" ")}\n${(r.stderr || r.stdout || "").trim()}`);
  }
  // trimEnd, not trim: the first `git status --porcelain` line may start with a meaningful space (" M file")
  return { ok: r.status === 0, out: (r.stdout || "").trimEnd(), err: (r.stderr || "").trim() };
}

function step(text) {
  console.log(`\n▶ ${text}`);
}

function run(cmd) {
  // npm บน Windows เป็น .cmd ต้องผ่าน shell; คำสั่งคงที่ ไม่มี input จากผู้ใช้
  const r = spawnSync(cmd, { stdio: "inherit", shell: true });
  return r.status === 0;
}

async function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

function nextVersion(latest) {
  if (explicitVersion) return explicitVersion;
  if (!latest) return "v1.0.0";
  const m = latest.match(/^v(\d+)\.(\d+)\.(\d+)$/);
  if (!m) fail(`tag ล่าสุด "${latest}" ไม่ใช่รูปแบบ vX.Y.Z ให้ระบุเลขเอง เช่น npm run deploy -- v1.2.0 "ข้อความ"`);
  let [maj, min, pat] = m.slice(1).map(Number);
  if (bump === "major") { maj += 1; min = 0; pat = 0; }
  else if (bump === "minor") { min += 1; pat = 0; }
  else pat += 1;
  return `v${maj}.${min}.${pat}`;
}

/** ชื่อไฟล์แบบสั้น: route.ts / page.tsx ใส่ชื่อโฟลเดอร์ด้วยให้รู้ว่าอันไหน ([id] ตัดทิ้ง) */
function shortName(filePath) {
  const segs = filePath.split("/").filter((s) => s && !/^\[.*\]$/.test(s));
  const base = segs[segs.length - 1] || filePath;
  return /^(route|page|layout|index|loading|error)\.[cm]?[jt]sx?$/.test(base) && segs.length > 1
    ? `${segs[segs.length - 2]}/${base}`
    : base;
}

/** สร้างข้อความ commit จาก git status เช่น "v1.0.2: แก้ footer.tsx, software/route.ts · เพิ่ม video-response.ts +2" */
function autoMessage(version, statusLines) {
  const groups = { "เพิ่ม": [], "แก้": [], "ลบ": [] };
  for (const line of statusLines) {
    if (!line.trim()) continue;
    const code = line.slice(0, 2);
    const file = line.slice(3).replace(/^"|"$/g, "").split(" -> ").pop();
    const verb = code.includes("?") || code.includes("A") ? "เพิ่ม" : code.includes("D") ? "ลบ" : "แก้";
    const name = shortName(file);
    if (!groups[verb].includes(name)) groups[verb].push(name);
  }
  const MAX_NAMES = 4;
  let shown = 0;
  const parts = [];
  for (const [verb, names] of Object.entries(groups)) {
    if (!names.length) continue;
    const take = names.slice(0, Math.max(0, MAX_NAMES - shown));
    shown += take.length;
    const rest = names.length - take.length;
    parts.push(take.length ? `${verb} ${take.join(", ")}${rest ? ` +${rest}` : ""}` : `${verb} ${names.length} ไฟล์`);
  }
  return `${version}: ${parts.join(" · ")}`;
}

function versionGreater(a, b) {
  const pa = a.slice(1).split(".").map(Number);
  const pb = b.slice(1).split(".").map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] > pb[i];
  return false;
}

async function main() {
  if (DRY) console.log("(dry-run: จะไม่ commit / push / ติด tag จริง)");

  // ---- 1) ต้องอยู่บน main และ sync กับ GitHub ----
  const branch = git(["branch", "--show-current"]).out;
  if (branch !== "main") fail(`ต้องอยู่บน branch main (ตอนนี้: ${branch || "detached"})`);

  step("ดึงข้อมูลล่าสุดจาก GitHub");
  git(["fetch", "--tags", "--force", "origin", "main"]);
  const behind = Number(git(["rev-list", "--count", "HEAD..origin/main"]).out);

  // ---- 2) commit งานที่ค้าง ----
  const status = git(["status", "--porcelain", "--untracked-files=all"]).out;
  const files = status ? status.split("\n").map((l) => l.slice(3).replace(/^"|"$/g, "").split(" -> ").pop()) : [];
  const risky = files.filter((f) => SECRET_PATTERN.test(f) && !SECRET_OK.test(f));
  if (risky.length) fail(`มีไฟล์ที่อาจเป็นรหัสลับ ไม่ commit ให้:\n  ${risky.join("\n  ")}\nเพิ่มใน .gitignore หรือย้ายออกก่อน`);
  const newFiles = status ? status.split("\n").filter((l) => l[0] === "?" || l[0] === "A").map((l) => l.slice(3).replace(/^"|"$/g, "").split(" -> ").pop()) : [];
  const dataLike = newFiles.filter((f) => DATA_PATTERN.test(f) && !DATA_OK.test(f));
  if (dataLike.length) {
    fail(`มีไฟล์ใหม่ที่ดูเหมือนข้อมูลหรือ credential (repo นี้เป็น public):\n  ${dataLike.join("\n  ")}\n` +
      "ถ้าไม่ตั้งใจ: เพิ่มใน .gitignore หรือย้ายออก\nถ้าตั้งใจ: ตรวจเนื้อไฟล์แล้ว git add + git commit เอง แล้วค่อยรัน npm run deploy");
  }

  if (files.length) {
    console.log(`\nไฟล์ที่จะ commit (${files.length}):`);
    console.log(status.split("\n").map((l) => `  ${l}`).join("\n"));
  } else {
    console.log("\nไม่มีไฟล์ค้าง commit");
  }

  // ---- 3) เลขเวอร์ชัน ----
  const latest = git(["tag", "-l", "v*", "--sort=-v:refname"]).out.split("\n")[0] || "";
  const version = nextVersion(latest);
  if (latest && !versionGreater(version, latest)) {
    fail(`${version} ต้องสูงกว่า tag ล่าสุด ${latest} (server deploy เฉพาะเลขที่สูงที่สุด)`);
  }
  if (git(["rev-parse", "-q", "--verify", `refs/tags/${version}`], { allowFail: true }).ok) {
    fail(`มี tag ${version} อยู่แล้ว`);
  }

  const headTag = git(["tag", "--points-at", "HEAD", "-l", "v*"]).out;
  if (!files.length && behind === 0 && headTag) {
    console.log(`\ncommit ล่าสุดติด tag ${headTag.split("\n")[0]} ไปแล้ว ไม่มีอะไรต้อง deploy`);
    return;
  }

  // ไม่ได้ใส่ข้อความ commit มา: คิดให้จากไฟล์ที่เปลี่ยน แล้วให้กด Enter ใช้ได้เลย หรือพิมพ์ใหม่
  if (files.length && !message) {
    const suggested = autoMessage(version, status.split("\n"));
    if (!YES && !DRY && process.stdin.isTTY) {
      message = (await ask(`\nข้อความ commit [Enter = "${suggested}"]: `)) || suggested;
    } else {
      message = suggested;
    }
  }

  console.log(`\nสรุป: ${latest || "(ยังไม่มี tag)"} → ${version}${message ? `  "${message}"` : ""}`);
  if (behind > 0) console.log(`main บน GitHub มี ${behind} commit ใหม่ จะ pull --rebase ก่อน push`);
  if (!YES && !DRY) {
    // ไม่มีคีย์บอร์ดให้ตอบ (เช่นรันจากสคริปต์อื่น) = หยุด ไม่ push เอง ต้องใส่ -y ชัดๆ
    if (!process.stdin.isTTY) fail("ไม่มีคนยืนยัน: ถ้าตั้งใจให้รันเลยให้ใส่ -y");
    const ok = await ask("ดำเนินการต่อ? (y/N) ");
    if (!/^y(es)?$/i.test(ok)) fail("ยกเลิก");
  }

  // ---- 4) เช็คโค้ดในเครื่องก่อน (build ปล่อยให้ CI / server ทำ) ----
  if (!SKIP_CHECKS) {
    step("lint");
    if (!run("npm run lint")) fail("lint ไม่ผ่าน (แก้ก่อน หรือใช้ --skip-checks)");
    step("typecheck + test");
    if (!run("npm run check")) fail("typecheck/test ไม่ผ่าน (แก้ก่อน หรือใช้ --skip-checks)");
  }

  if (DRY) {
    console.log(`\n(dry-run) จะ: ${files.length ? "commit → " : ""}${behind ? "pull --rebase → " : ""}push main → tag ${version} → push tag`);
    return;
  }

  if (files.length) {
    step("commit");
    git(["add", "-A"]);
    git(["commit", "-m", message]);
  }

  if (behind > 0) {
    step("pull --rebase จาก GitHub");
    const r = git(["pull", "--rebase", "origin", "main"], { allowFail: true });
    if (!r.ok) fail(`rebase ชน (conflict) แก้ไฟล์แล้ว git rebase --continue ก่อนรันใหม่\n${r.err}`);
  }

  step("push main");
  git(["push", "origin", "main"]);

  step(`ติด tag ${version}`);
  const sha = git(["rev-parse", "--short", "HEAD"]).out;
  git(["tag", "-a", version, "-m", `${version}${message ? `: ${message}` : ""}`]);
  git(["push", "origin", version]);

  console.log(`
✔ ปล่อย ${version} (${sha}) แล้ว
  GitHub Checks: https://github.com/Top-Provider/TOP-WEB/actions
  server จะ deploy เองหลัง Checks ผ่าน (~5–15 นาที) ดูความคืบหน้าบน server:
    tail -f ~/top-web-deploy/deploy.log
  เสร็จแล้ว footer ของ https://staging.topprovider.co.th จะขึ้น ${version}`);
}

main().catch((e) => fail(e?.message || String(e)));
