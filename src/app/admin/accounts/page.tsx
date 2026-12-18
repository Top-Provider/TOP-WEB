"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, ShieldCheck, ShieldAlert, KeyRound, RefreshCw, Ban, CheckCircle2, Loader2, Copy, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select, type SelectOption } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { AdminLoadingState } from "@/components/admin/admin-loading-state";

type Role = "admin" | "hr";
interface Account { id: number; username: string; role: Role; is_active: boolean; created_at: string; has_2fa: boolean; recovery_left: number; setup_pending: boolean }
interface Reveal { title: string; username: string; password?: string; setupCode?: string; note?: string }
type ConfirmAction = "deactivate" | "activate" | "delete";
type Dialog = null | { kind: "add" } | { kind: "edit"; account: Account } | { kind: "confirm"; account: Account; action: ConfirmAction };

const ROLE_OPTIONS: SelectOption[] = [
  { value: "admin", label: "Admin (ทุกส่วน)" },
  { value: "hr", label: "HR (บุคคล/สมัครงาน/กิจกรรม)" },
];
const CONFIRM_TEXT: Record<ConfirmAction, { title: string; body: string; button: string }> = {
  deactivate: { title: "ปิดการใช้งานบัญชี", body: "บัญชีจะถูกบังคับออกจากระบบทันทีและเข้าไม่ได้ 2FA ถูกล้าง เปิดกลับมาได้ภายหลังแต่ต้องตั้ง 2FA ใหม่", button: "ปิดการใช้งาน" },
  activate: { title: "เปิดการใช้งานบัญชี", body: "ระบบจะออก setup code ใหม่ให้ เจ้าตัวต้องตั้ง 2FA ใหม่ก่อนเข้าใช้งาน", button: "เปิดการใช้งาน" },
  delete: { title: "ลบบัญชีถาวร", body: "ลบแล้วกู้คืนไม่ได้ หากต้องการเก็บประวัติหรือเปิดกลับภายหลัง ให้ใช้ปิดการใช้งานแทน", button: "ลบถาวร" },
};

async function call(method: string, payload?: unknown) {
  const res = await fetch("/api/admin/accounts", { method, headers: { "Content-Type": "application/json" }, body: payload ? JSON.stringify(payload) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "ดำเนินการไม่สำเร็จ");
  return data;
}
const fmtDate = (value: string) => new Date(value).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" });

function CopyField({ label, value }: { label: string; value: string }) {
  return (
    <Card className="flex flex-row items-center justify-between gap-2 border-slate-200 bg-white px-3.5 py-2.5 shadow-none">
      <div className="min-w-0">
        <p className="text-[11px] text-slate-500">{label}</p>
        <p className="font-mono text-sm select-all break-all text-slate-900">{value}</p>
      </div>
      <Button type="button" variant="ghost" size="icon-xs" title="คัดลอก" onClick={() => navigator.clipboard.writeText(value).then(() => toast.success("คัดลอกแล้ว"))}>
        <Copy className="w-4 h-4" />
      </Button>
    </Card>
  );
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [meId, setMeId] = useState(0);
  const [minutes, setMinutes] = useState(30);
  const [hours, setHours] = useState(4);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("hr");

  const load = useCallback(async () => {
    try {
      const data = await call("GET");
      setAccounts(data.accounts);
      setMeId(data.meId);
      setMinutes(data.setupCodeMinutes); setHours(data.enrollmentHours);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load().catch(() => toast.error("โหลดรายชื่อบัญชีไม่สำเร็จ")); }, [load]);

  const open = (next: Dialog, preset?: Role) => { setDialog(next); setReveal(null); setPassword(""); setShowPassword(false); setEmail(""); setRole(preset ?? "hr"); };
  const close = () => { setDialog(null); setReveal(null); setPassword(""); setShowPassword(false); };
  const proofReady = () => {
    if (!password) { toast.error("กรอกรหัสผ่านของคุณก่อน"); return false; }
    return true;
  };
  const submit = async (task: () => Promise<void>, keepOpen = false) => {
    if (!proofReady()) return;
    setBusy(true);
    try { await task(); setPassword(""); await load(); if (!keepOpen) close(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "ดำเนินการไม่สำเร็จ"); }
    finally { setBusy(false); }
  };
  const patch = (account: Account, action: string, extra: Record<string, unknown> = {}) =>
    submit(async () => {
      const data = await call("PATCH", { id: account.id, action, ...extra, password });
      if (data.password || data.setupCode) setReveal({ title: "ข้อมูลที่แสดงครั้งเดียว", username: account.username, password: data.password, setupCode: data.setupCode });
      else toast.success("บันทึกแล้ว");
      if (action === "set-role") setDialog({ kind: "edit", account: { ...account, role: extra.role as Role } });
    }, true);
  const create = (e: React.FormEvent) => { e.preventDefault(); return submit(async () => {
    const data = await call("POST", { username: email, role, password });
    setReveal({ title: "สร้างบัญชีแล้ว", username: data.username, password: data.password, note: `ให้ผู้ใช้เข้าสู่ระบบด้วยอีเมลและรหัสผ่านนี้ภายใน ${hours} ชั่วโมง ระบบจะให้สแกน QR เพื่อตั้ง 2FA และตั้งรหัสผ่านใหม่เอง (รหัสนี้จะใช้ไม่ได้อีก) หากเกินเวลา ให้กด แก้ไข > ออก setup code` });
  }, true); };
  const confirm = (account: Account, action: ConfirmAction) => submit(async () => {
    if (action === "delete") { await call("DELETE", { id: account.id, password }); toast.success("ลบบัญชีแล้ว"); return; }
    const data = await call("PATCH", { id: account.id, action, password });
    if (data.setupCode) { setReveal({ title: "เปิดใช้งานแล้ว", username: account.username, setupCode: data.setupCode }); return; }
    toast.success("ดำเนินการแล้ว");
  }, action === "activate");

  const proofFields = (hint?: string) => (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-2">
      <p className="text-xs font-semibold text-slate-700">ยืนยันตัวตนของคุณ</p>
      <div className="relative">
        <Input type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="รหัสผ่านของคุณ" className="h-10 bg-white pr-10" />
        <Button type="button" variant="ghost" size="icon-xs" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </Button>
      </div>
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
  const revealBlock = reveal && (
    <div role="alert" className="space-y-3">
      <Card className="border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 shadow-none">
        <p className="font-bold">{reveal.title}: {reveal.username}</p>
        <p className="mt-1">แสดงครั้งเดียว ส่งให้เจ้าตัวตัวต่อตัว ไม่ส่งทางแชตหรืออีเมล ปิดหน้าต่างแล้วจะดูอีกไม่ได้</p>
      </Card>
      {reveal.password && <CopyField label="รหัสผ่านเริ่มต้น (ส่งให้ผู้ใช้โดยตรง ผู้ใช้เปลี่ยนเองได้ที่เมนู บัญชีของฉัน)" value={reveal.password} />}
      {reveal.note && <p className="text-xs text-slate-600">{reveal.note}</p>}
      {reveal.setupCode && <CopyField label={`Setup code ตั้ง 2FA ครั้งแรก (ใช้ได้ครั้งเดียว หมดอายุใน ${minutes} นาที)`} value={reveal.setupCode} />}
      <div className="flex justify-end"><Button onClick={close}>รับทราบ ปิดหน้าต่าง</Button></div>
    </div>
  );
  const editing = dialog?.kind === "edit" ? dialog.account : null;
  const confirming = dialog?.kind === "confirm" ? dialog : null;

  return (
    <div className="space-y-6">
      <Card className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-slate-200/80">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">บัญชีผู้ดูแลระบบ (Admin / HR)</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              จัดการบัญชีผู้ใช้งานหลังบ้าน สิทธิ์การเข้าถึง และสถานะการยืนยันตัวตนแบบ 2FA
            </p>
          </div>
        </div>
        <Button onClick={() => open({ kind: "add" })} className="shrink-0">
          <Plus className="w-4 h-4" />
          <span>เพิ่มผู้ใช้</span>
        </Button>
      </Card>

      <Card className="overflow-hidden border-slate-200/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Username (อีเมล)</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Role</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">สถานะ</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">2FA</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">สร้างเมื่อ</th>
                <th className="px-4 py-3.5 text-right font-semibold whitespace-nowrap">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6}>
                    <AdminLoadingState label="กำลังโหลดรายชื่อบัญชี..." />
                  </td>
                </tr>
              ) : accounts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-xs text-slate-500">
                    ยังไม่มีบัญชีในระบบ
                  </td>
                </tr>
              ) : (
                accounts.map((a) => (
                  <tr key={a.id} className={a.is_active ? "hover:bg-slate-50/60 transition-colors" : "bg-slate-50/70 text-slate-500"}>
                    <td className="px-4 py-3.5 font-medium text-slate-800 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span>{a.username}</span>
                        {a.id === meId && (
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 text-[11px]">
                            คุณ
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Badge
                        variant="outline"
                        className={
                          a.role === "admin"
                            ? "bg-slate-100 text-slate-800 border-slate-200 uppercase text-[11px] font-semibold"
                            : "bg-indigo-50 text-indigo-700 border-indigo-200 uppercase text-[11px] font-semibold"
                        }
                      >
                        {a.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {a.is_active ? (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                          ใช้งานอยู่
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="border-rose-200">
                          ปิดใช้งาน
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {!a.is_active ? (
                        <span className="text-slate-400">-</span>
                      ) : a.has_2fa ? (
                        <Badge variant="outline" className="bg-emerald-50/70 text-emerald-700 border-emerald-200">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>เปิดอยู่ (รหัสกู้คืน {a.recovery_left})</span>
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>ยังไม่ตั้ง{a.setup_pending ? " • รอผู้ใช้ตั้งค่า" : ""}</span>
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">{fmtDate(a.created_at)}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => open({ kind: "edit", account: a }, a.role)}
                          title="แก้ไข"
                          aria-label={`แก้ไข ${a.username}`}
                          className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200/70 rounded-lg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {a.id !== meId && (a.is_active ? (
                          <button
                            type="button"
                            onClick={() => open({ kind: "confirm", account: a, action: "deactivate" })}
                            title="ปิดใช้งาน"
                            aria-label={`ปิดใช้งาน ${a.username}`}
                            className="p-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200/80 rounded-lg transition-colors cursor-pointer"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => open({ kind: "confirm", account: a, action: "activate" })}
                            title="เปิดใช้งาน"
                            aria-label={`เปิดใช้งาน ${a.username}`}
                            className="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200/70 rounded-lg transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        ))}
                        {a.id !== meId && (
                          <button
                            type="button"
                            onClick={() => open({ kind: "confirm", account: a, action: "delete" })}
                            title="ลบ"
                            aria-label={`ลบ ${a.username}`}
                            className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="text-[11px] text-slate-500">
        2FA ตั้งแทนกันไม่ได้ เพราะคีย์ต้องอยู่ในมือถือของเจ้าตัว: เพิ่มผู้ใช้แล้วส่งรหัสผ่านเริ่มต้นให้เจ้าตัว เขาจะ login ตั้งรหัสผ่านใหม่ สแกน QR และตั้ง 2FA เอง
      </p>

      <Modal isOpen={dialog?.kind === "add"} onClose={close} title="เพิ่มผู้ใช้" maxWidth="md" description="ระบบสร้างรหัสผ่านเริ่มต้นให้ ผู้ใช้ login แล้วตั้ง 2FA เอง">
        {reveal ? revealBlock : (
          <form onSubmit={create} autoComplete="off" className="space-y-3">
            {/* Absorb browser password-manager autofill so the new user email stays blank and copy-pasteable */}
            <input type="text" name="fake_username" autoComplete="username" tabIndex={-1} aria-hidden="true" className="sr-only" />
            <input type="password" name="fake_password" autoComplete="current-password" tabIndex={-1} aria-hidden="true" className="sr-only" />
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">อีเมล (ใช้เป็น username)</label>
              <Input
                type="text"
                inputMode="email"
                name="new-account-identifier"
                required
                pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
                title="กรุณากรอกอีเมลให้ถูกต้อง เช่น name@company.com"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                autoCapitalize="none"
                className="h-10"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
              <Select value={role} onChange={(val) => setRole(val as Role)} options={ROLE_OPTIONS} />
            </div>
            {proofFields()}
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="ghost" onClick={close}>ยกเลิก</Button>
              <Button type="submit" disabled={busy}>
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>เพิ่มผู้ใช้</span>
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal isOpen={!!editing} onClose={close} title="แก้ไขบัญชี" maxWidth="md" description={editing?.username}>
        {reveal ? revealBlock : editing && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
              <Select value={role} disabled={editing.id === meId} onChange={(val) => setRole(val as Role)} options={ROLE_OPTIONS} />
              {editing.id === meId && <p className="mt-1 text-[11px] text-slate-500">เปลี่ยน role ของตัวเองไม่ได้</p>}
            </div>
            {proofFields()}
            <div className="flex flex-wrap gap-2">
              <Button disabled={busy || editing.id === meId || role === editing.role} onClick={() => patch(editing, "set-role", { role })}>บันทึก role</Button>
              {editing.is_active && !editing.has_2fa && (
                <Button variant="outline" disabled={busy} onClick={() => patch(editing, "setup-code")}>
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>ออก setup code</span>
                </Button>
              )}
              {editing.is_active && editing.has_2fa && editing.id !== meId && (
                <Button variant="outline" disabled={busy} onClick={() => patch(editing, "reset-2fa")}>
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>รีเซ็ต 2FA</span>
                </Button>
              )}
              {editing.is_active && editing.id !== meId && (
                <Button variant="outline" disabled={busy} onClick={() => patch(editing, "reset-password")}>
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>รีเซ็ตรหัสผ่าน</span>
                </Button>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              รีเซ็ต 2FA / รหัสผ่านจะบังคับบัญชีนั้นออกจากระบบทันที และออกรหัสใหม่ให้แสดงครั้งเดียว ชื่อ username แก้ไม่ได้ หากต้องการเปลี่ยนอีเมลให้เพิ่มบัญชีใหม่แล้วปิดบัญชีเก่า
            </p>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!confirming} onClose={close} title={confirming ? CONFIRM_TEXT[confirming.action].title : ""} maxWidth="md" description={confirming?.account.username}>
        {reveal ? revealBlock : confirming && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700">{CONFIRM_TEXT[confirming.action].body}</p>
            {proofFields()}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={close}>ยกเลิก</Button>
              <Button
                variant={confirming.action === "delete" ? "destructive" : "default"}
                disabled={busy}
                onClick={() => confirm(confirming.account, confirming.action)}
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{CONFIRM_TEXT[confirming.action].button}</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
