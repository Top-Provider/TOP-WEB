# Auto deploy (staging server)

server ดึงโค้ดเอง ไม่ต้องเก็บ SSH key หรือรหัสใดๆ ไว้ใน GitHub

## วิธี deploy

ติด tag รูปแบบ `v*` บน commit ที่อยู่ใน `main` แล้ว push tag:

```bash
git checkout main && git pull
git tag v1.0.1
git push origin v1.0.1
```

ภายใน ~2–5 นาทีหลัง GitHub Actions "Checks" ผ่าน server จะ deploy เอง (build บน server อีกหลายนาที)

- deploy เฉพาะ tag ที่ **เลขเวอร์ชันสูงสุด** เท่านั้น
- tag ต้องอยู่บน `main` และ Checks ต้องผ่าน ไม่งั้นข้าม
- ถ้า fail จะไม่ลองซ้ำเอง: แก้โค้ดแล้วออก tag ใหม่ (เช่น `v1.0.2`) หรือสั่ง `--retry`
- อยากย้อนเวอร์ชัน: ติด tag ใหม่ที่สูงกว่าบน commit เก่า (เช่น `v1.0.3` บน commit ของ v1.0.1)

## สิ่งที่สคริปต์ทำ (`deploy/auto-deploy.sh`, cron ทุก 2 นาที)

1. `git fetch` tag + main จาก GitHub
2. เช็ค Checks ของ commit ผ่าน GitHub API (repo เป็น public ไม่ต้องใช้ token)
3. แตกโค้ดเป็น `~/top-web-deploy/releases/<tag>` แล้ว `docker compose build` (เว็บเดิมยังทำงาน)
4. backup claim-db (`~/bin/backup-claim-db.sh`)
5. รันไฟล์ใน `supabase/migrations/` ที่ยังไม่เคยรัน (บันทึกในตาราง `public.deploy_migrations`)
6. สลับ `~/top-web` (symlink) ไป release ใหม่ แล้ว `docker compose up -d`
7. เช็ค `http://127.0.0.1:3100/` ถ้าไม่ตอบใน 60 วิ → rollback ไป release เดิม
   (migration ไม่ถูกย้อน จึงควรเขียน migration แบบเพิ่มอย่างเดียว เช่น `IF NOT EXISTS`)
8. เก็บ release + image ล่าสุดไว้ 3 ชุด

## บน server

| ที่อยู่ | คือ |
|---|---|
| `~/bin/top-web-auto-deploy.sh` | สคริปต์ที่ cron เรียก (copy จาก `deploy/auto-deploy.sh`) |
| `~/top-web` | symlink ไป release ที่ใช้งานอยู่ |
| `~/top-web-deploy/shared/` | `deploy.env`, `tunnel.env`, `.env` (แก้ค่าที่นี่ที่เดียว) |
| `~/top-web-deploy/deploy.log` | log การ deploy |

คำสั่งที่ใช้บ่อย:

```bash
~/bin/top-web-auto-deploy.sh --status          # ดูเวอร์ชันที่รันอยู่ / tag ที่ fail
tail -n 30 ~/top-web-deploy/deploy.log          # ดู log
~/bin/top-web-auto-deploy.sh --retry v1.0.1    # ให้ลอง tag ที่ fail ใหม่
```

แก้ค่าใน `deploy.env` แล้วต้อง recreate container เอง:
`cd ~/top-web && docker compose up -d --force-recreate web`

ถ้าแก้ตัวสคริปต์ใน repo ต้อง copy ไปทับ `~/bin/top-web-auto-deploy.sh` เอง (สคริปต์ไม่อัปเดตตัวเอง โดยตั้งใจ)
