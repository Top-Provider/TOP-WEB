"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Smartphone, RefreshCw, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";

async function call(url: string, method: string, payload?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: payload ? JSON.stringify(payload) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "ดำเนินการไม่สำเร็จ");
  return data;
}
const fmt = (value: string | null) => (value ? new Date(value).toLocaleString("th-TH") : "-");

export default function SecurityPage() {
  const [enrolledAt, setEnrolledAt] = useState<string | null>(null);
  const [codesLeft, setCodesLeft] = useState(0);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [codes, setCodes] = useState<string[]>([]);
  const [rotate, setRotate] = useState<{ mfaToken: string; qr: string; secret: string } | null>(null);
  const [newCode, setNewCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const load = useCallback(async () => {
    const data = await call("/api/auth/totp", "GET");
    setEnrolledAt(data.enrolledAt); setCodesLeft(data.recoveryCodesLeft);
  }, []);
  useEffect(() => { load().catch(() => toast.error("โหลดข้อมูลไม่สำเร็จ")); }, [load]);

  const act = async (task: () => Promise<void>) => {
    setBusy(true);
    try { await task(); await load(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "ดำเนินการไม่สำเร็จ"); }
    finally { setBusy(false); }
  };
  const needsProof = () => {
    if (!password || !/^\d{6}$/.test(code)) { toast.error("กรอกรหัสผ่านและ Authenticator code ปัจจุบันก่อน"); return true; }
    return false;
  };
  const startRotate = () => { if (needsProof()) return; return act(async () => {
    const data = await call("/api/auth/totp/rotate", "POST", { step: "options", password, code });
    setRotate({ mfaToken: data.mfaToken, qr: data.qr, secret: data.secret }); setPassword(""); setCode("");
  }); };
  const finishRotate = () => act(async () => {
    await call("/api/auth/totp/rotate", "POST", { step: "verify", mfaToken: rotate!.mfaToken, code: newCode });
    setRotate(null); setNewCode(""); toast.success("เปลี่ยนเครื่อง Authenticator แล้ว");
  });
  const regenerate = () => { if (needsProof()) return; return act(async () => {
    const data = await call("/api/auth/totp/recovery", "POST", { password, code });
    setCodes(data.recoveryCodes); setPassword(""); setCode("");
  }); };

  const changePassword = () => {
    if (!password) { toast.error("กรอกรหัสผ่านปัจจุบันก่อน"); return; }
    return act(async () => {
    if (newPassword.length < 12) throw new Error("รหัสผ่านใหม่ต้องยาวอย่างน้อย 12 ตัวอักษร");
    await call("/api/auth/password", "POST", { password, newPassword });
    setNewPassword(""); setPassword(""); toast.success("เปลี่ยนรหัสผ่านแล้ว อุปกรณ์อื่นถูกออกจากระบบ");
  }); };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-2"><ShieldCheck className="w-6 h-6 text-emerald-600" /><h1 className="text-xl font-bold text-slate-900">บัญชีของฉัน: ความปลอดภัย (2FA)</h1></div>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-800">ยืนยันตัวตนก่อนเปลี่ยนแปลง</h2>
        <p className="text-xs text-slate-600">กรอกรหัสผ่านและ Authenticator code (เลข 6 หลักจากแอป) ปัจจุบัน (รหัสแต่ละตัวใช้ได้ครั้งเดียว หากเพิ่งใช้ รอรหัสถัดไป)</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="รหัสผ่านปัจจุบัน" className="h-10" />
          <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="Authenticator code" className="h-10 sm:w-40 font-mono" />
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-800">แอป Authenticator</h2>
        <div className="flex items-center gap-3"><Smartphone className="w-4 h-4 text-blue-600" /><p className="text-sm">เปิดใช้งานเมื่อ {fmt(enrolledAt)}</p></div>
        {!rotate ? (
          <Button variant="outline" disabled={busy} onClick={startRotate}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}<span>เปลี่ยนมือถือ / ตั้งค่าใหม่</span></Button>
        ) : (
          <div className="space-y-3 text-center">
            <p className="text-sm text-slate-700">สแกน QR ด้วยแอปบนเครื่องใหม่ แล้วกรอก Authenticator code เพื่อยืนยัน (เครื่องเก่าจะใช้ไม่ได้หลังยืนยัน)</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={rotate.qr} alt="QR code Authenticator ใหม่" width={220} height={220} className="mx-auto rounded-xl border border-slate-200" />
            <p className="text-[11px] text-slate-500">คีย์: <span className="font-mono select-all break-all">{rotate.secret}</span></p>
            <div className="flex gap-2 justify-center">
              <Input value={newCode} onChange={(e) => setNewCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="000000" className="h-10 w-40 text-center font-mono" />
              <Button disabled={busy || newCode.length !== 6} onClick={finishRotate}>ยืนยัน</Button>
              <Button variant="ghost" disabled={busy} onClick={() => { setRotate(null); setNewCode(""); }}>ยกเลิก</Button>
            </div>
          </div>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-800">เปลี่ยนรหัสผ่าน</h2>
        <p className="text-xs text-slate-600">ใช้รหัสผ่านปัจจุบันจากช่องยืนยันด้านบน (ไม่ต้องกรอก Authenticator code) แล้วกรอกรหัสผ่านใหม่อย่างน้อย 12 ตัวอักษร</p>
        <div className="flex gap-2">
          <Input type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="รหัสผ่านใหม่" className="h-10" />
          <Button variant="outline" disabled={busy} onClick={changePassword} className="shrink-0">เปลี่ยนรหัสผ่าน</Button>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-800">รหัสกู้คืน</h2>
        <p className="text-xs text-slate-600">เหลือที่ยังไม่ได้ใช้ {codesLeft} รหัส การสร้างชุดใหม่จะทำให้ชุดเดิมใช้ไม่ได้</p>
        <Button variant="outline" disabled={busy} onClick={regenerate}><RefreshCw className="w-4 h-4" /><span>สร้างรหัสกู้คืนชุดใหม่</span></Button>
        {codes.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-rose-700">บันทึกไว้ตอนนี้ จะไม่แสดงอีก</p>
            <ul className="grid grid-cols-2 gap-2 font-mono text-xs bg-slate-50 border border-slate-200 rounded-xl p-3">{codes.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        )}
      </section>
    </div>
  );
}
