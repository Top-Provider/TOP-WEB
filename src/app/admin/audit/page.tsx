"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ScrollText, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";

interface Event { id: number; at: string; actor_username: string | null; action: string; target: string | null; detail: Record<string, unknown> | null; ip: string | null }

const LABEL: Record<string, string> = {
  "login.success": "เข้าสู่ระบบสำเร็จ", "login.failed": "รหัสผ่านไม่ถูกต้อง", "mfa.failed": "Authenticator/รหัสกู้คืนไม่ถูกต้อง", "mfa.locked": "บัญชีถูกล็อกชั่วคราว",
  "mfa.enrolled": "ตั้งค่า 2FA", "totp.rotate": "เปลี่ยนมือถือ Authenticator", "recovery.regenerate": "สร้างรหัสกู้คืนชุดใหม่", "password.change": "เปลี่ยนรหัสผ่านตัวเอง",
  "account.create": "เพิ่มบัญชี", "account.delete": "ลบบัญชี", "account.deactivate": "ปิดใช้งานบัญชี", "account.activate": "เปิดใช้งานบัญชี", "account.set-role": "เปลี่ยน role",
  "account.reset-2fa": "รีเซ็ต 2FA", "account.reset-password": "รีเซ็ตรหัสผ่าน", "account.setup-code": "ออก setup code", "seo.update": "แก้ SEO หน้าเว็บ", "seo.create": "เพิ่มรายการ SEO", "seo.delete": "ลบรายการ SEO", "seo.reset": "คืนค่า SEO เริ่มต้น",
  "content.create": "เพิ่มข้อมูล", "content.update": "แก้ไขข้อมูล", "content.upsert": "เพิ่ม/แก้ไขข้อมูล", "content.delete": "ลบข้อมูล",
};
const WARN = new Set(["login.failed", "mfa.failed", "mfa.locked"]);

export default function AuditPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/audit?limit=300", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "โหลดไม่สำเร็จ");
      setEvents(data.events);
    } catch (error) { toast.error(error instanceof Error ? error.message : "โหลดไม่สำเร็จ"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return events;
    return events.filter((e) => [e.actor_username, e.target, LABEL[e.action] ?? e.action, e.action].some((v) => v?.toLowerCase().includes(q)));
  }, [events, filter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><ScrollText className="w-6 h-6 text-slate-700" /><h1 className="text-xl font-bold text-slate-900">บันทึกกิจกรรมความปลอดภัย</h1></div>
        <div className="flex gap-2">
          <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="ค้นหา ผู้ใช้ / เหตุการณ์" className="h-10 w-56" />
          <Button variant="outline" onClick={load} disabled={loading}><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />รีเฟรช</Button>
        </div>
      </div>
      <p className="text-xs text-slate-500">แสดง 300 รายการล่าสุด เก็บย้อนหลัง 1 ปี ไม่บันทึกรหัสผ่านหรือรหัสใดๆ IP จะแสดงเมื่อเซิร์ฟเวอร์ตั้งค่า TRUSTED_IP_HEADER</p>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500"><tr>{["เวลา", "ผู้ทำรายการ", "เหตุการณ์", "เป้าหมาย", "รายละเอียด", "IP"].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {shown.map((e) => (
              <tr key={e.id} className={WARN.has(e.action) ? "bg-rose-50/50" : ""}>
                <td className="px-3 py-2 whitespace-nowrap text-xs">{new Date(e.at).toLocaleString("th-TH")}</td>
                <td className="px-3 py-2 break-all">{e.actor_username ?? "-"}</td>
                <td className={`px-3 py-2 font-medium ${WARN.has(e.action) ? "text-rose-700" : ""}`}>{LABEL[e.action] ?? e.action}</td>
                <td className="px-3 py-2 break-all">{e.target ?? "-"}</td>
                <td className="px-3 py-2 text-xs text-slate-500">{e.detail ? Object.entries(e.detail).map(([k, v]) => `${k}: ${String(v)}`).join(", ") : "-"}</td>
                <td className="px-3 py-2 text-xs text-slate-500">{e.ip ?? "-"}</td>
              </tr>
            ))}
            {!loading && shown.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-xs text-slate-500">ยังไม่มีรายการ</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
