"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, User, ArrowRight, AlertCircle, Loader2, Eye, EyeOff, ShieldCheck, Smartphone } from "lucide-react";

export default function AdminLoginForm({ codeOnlyEnabled }: { codeOnlyEnabled: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        router.replace(data.user?.role === "hr" ? "/admin/jobs" : "/admin");
      })
      .catch(() => {});
  }, [router]);
  const [step, setStep] = useState<"password" | "mfa" | "recovery" | "enroll" | "enroll-scan" | "codes">("password");
  const [mfaToken, setMfaToken] = useState("");
  const [code, setCode] = useState("");
  const [setupCode, setSetupCode] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [useRecovery, setUseRecovery] = useState(false);
  const [codeOnly, setCodeOnly] = useState(false);
  const [openEnroll, setOpenEnroll] = useState(false);
  const [enroll, setEnroll] = useState<{ qr: string; secret: string } | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newCodes, setNewCodes] = useState<string[]>([]);
  const [savedCodes, setSavedCodes] = useState(false);
  const goHome = (role?: string) => { router.replace(role === "hr" ? "/admin/jobs" : "/admin"); router.refresh(); };
  const post = async (url: string, payload: unknown) => {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "ดำเนินการไม่สำเร็จ");
    return data;
  };
  const run = async (task: () => Promise<void>) => {
    setLoading(true); setErrorMessage(null);
    try { await task(); }
    catch (error) { setErrorMessage(error instanceof Error ? error.message : "ดำเนินการไม่สำเร็จ"); }
    finally { setLoading(false); }
  };
  const submit = (task: () => Promise<void>) => (e: React.FormEvent) => { e.preventDefault(); return run(task); };
  const handleLogin = submit(async () => {
    const data = await post("/api/auth/login", {
      username: username.trim(), ...(codeOnly ? {} : { password }),
      ...(codeOnly ? { code: code.trim() } : {}),
    });
    if (data.user) { goHome(data.user.role); return; }
    if (data.step === "mfa") { setPassword(""); setMfaToken(data.mfaToken); setCode(""); setStep("mfa"); return; }
    // No second factor on this account yet: continue with first-time setup.
    setPassword(""); setCode(""); setRecoveryCode(""); setMfaToken(data.mfaToken); setOpenEnroll(!!data.openEnrollment);
    if (data.openEnrollment) {
      // Admin-created account inside its enrollment window: no setup code needed, go straight to the QR code.
      const options = await post("/api/auth/mfa/enroll/options", { mfaToken: data.mfaToken });
      setEnroll({ qr: options.qr, secret: options.secret }); setStep("enroll-scan");
    } else setStep("enroll");
  });
  const handleCode = submit(async () => {
    const data = await post("/api/auth/mfa/verify", { mfaToken, code: code.trim() });
    goHome(data.user?.role);
  });
  const handleRecovery = submit(async () => {
    const data = await post("/api/auth/mfa/verify", { mfaToken, recoveryCode });
    goHome(data.user?.role);
  });
  const handleSetupCode = submit(async () => {
    const data = await post("/api/auth/mfa/enroll/options", { mfaToken, setupCode });
    setEnroll({ qr: data.qr, secret: data.secret }); setStep("enroll-scan");
  });
  const handleEnrollVerify = submit(async () => {
    if (newPassword.length < 12) throw new Error("รหัสผ่านใหม่ต้องยาวอย่างน้อย 12 ตัวอักษร");
    if (newPassword !== confirmPassword) throw new Error("รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน");
    const data = await post("/api/auth/mfa/enroll/verify", { mfaToken, code: code.trim(), newPassword });
    setNewCodes(data.recoveryCodes); setCode(""); setNewPassword(""); setConfirmPassword(""); setStep("codes");
  });
  const backToPassword = () => { setStep("password"); setErrorMessage(null); setMfaToken(""); setSetupCode(""); setRecoveryCode(""); setUseRecovery(false); setCodeOnly(false); setCode(""); setNewPassword(""); setConfirmPassword(""); setEnroll(null); setOpenEnroll(false); };
  const codeInput = (
    <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code"
      pattern="\d{6}" maxLength={6} autoFocus required placeholder="000000" className="h-12 text-center text-xl tracking-[0.4em] font-mono" />
  );
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 selection:bg-blue-600 selection:text-white relative overflow-hidden">
      {/* Background Glow effects */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Box using UI Card */}
      <Card className="w-full max-w-md shadow-2xl shadow-black/40 border border-slate-100 relative z-10 p-2 sm:p-4">
        {/* Brand Header */}
        <CardHeader className="text-center space-y-2 items-center">
          <div className="inline-flex p-3 rounded-2xl bg-blue-50 border border-blue-100/80 mb-2">
            <div className="relative h-7 w-20">
              <Image
                src="/images/logo.png"
                alt="TOP PROVIDER"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900 tracking-tight">
            เข้าสู่ระบบแอดมิน
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            TOP PROVIDER SYSTEM • Back-Office Management
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error Alert */}
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700 animate-in fade-in-50">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {/* Login Form using UI Input & Button */}
          {step === "password" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                ชื่อผู้ใช้งาน (Username)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 z-10" />
                <Input
                  type="text"
                  required
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="เช่น admin"
                  className="pl-10 h-11 text-xs sm:text-sm font-mono"
                />
              </div>
            </div>

            {!codeOnly && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  รหัสผ่าน (Password)
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 z-10" />
                <Input
                  type={showPassword ? "text" : "password"}
                  required={!codeOnly}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 pr-10 h-11 text-xs sm:text-sm"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 z-10"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            )}

            {codeOnly && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {useRecovery && !codeOnly ? "รหัสกู้คืน (ใช้ได้ครั้งเดียว)" : "Authenticator code (เลข 6 หลักจากแอป)"}
              </label>
              {useRecovery && !codeOnly ? (
                <Input value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value)} placeholder="XXXXX-XXXXX" autoComplete="off" className="h-11 font-mono" />
              ) : (
                <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code"
                  maxLength={6} placeholder="000000" required={codeOnly} className="h-11 text-center text-lg tracking-[0.4em] font-mono" />
              )}
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                <span>{codeOnly ? "ใช้ได้เฉพาะบัญชีที่ตั้ง 2FA แล้ว" : "บัญชีใหม่ที่ยังไม่ตั้ง 2FA เว้นว่างได้"}</span>
                {!codeOnly && (
                  <button type="button" className="text-blue-600 hover:underline" onClick={() => { setUseRecovery(!useRecovery); setCode(""); setRecoveryCode(""); }}>
                    {useRecovery ? "← ใช้รหัสจากแอป" : "ไม่มีมือถือ? ใช้รหัสกู้คืน"}
                  </button>
                )}
              </div>
            </div>
            )}

            {/* Code-only sign-in is a server setting (ADMIN_CODE_ONLY_LOGIN); without it the tab is hidden. */}
            {codeOnlyEnabled && (
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              {([[false, "รหัสผ่าน"], [true, "เลข 6 หลัก"]] as const).map(([mode, label]) => (
                <button key={label} type="button" onClick={() => { setCodeOnly(mode); setUseRecovery(false); setCode(""); setRecoveryCode(""); setErrorMessage(null); }}
                  className={`rounded-lg px-2 py-2 transition ${codeOnly === mode ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>{label}</button>
              ))}
            </div>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full text-xs sm:text-sm shadow-lg shadow-blue-600/30"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังเข้าสู่ระบบ...</span>
                </>
              ) : (
                <>
                  <span>เข้าสู่ระบบ</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>
          )}

          {step === "mfa" && (
            <form onSubmit={handleCode} className="space-y-4 text-center">
              <Smartphone className="w-10 h-10 text-blue-600 mx-auto" />
              <p className="text-sm text-slate-700">กรอก Authenticator code (เลข 6 หลักจากแอปในมือถือของคุณ)</p>
              {codeInput}
              <Button type="submit" size="lg" disabled={loading || code.length !== 6} className="w-full text-xs sm:text-sm">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "ยืนยัน"}
              </Button>
              <button type="button" className="text-xs text-slate-500 hover:underline" onClick={() => { setStep("recovery"); setErrorMessage(null); }}>ไม่มีมือถือ? ใช้รหัสกู้คืนแทน</button>
              <div><button type="button" className="text-xs text-blue-600 hover:underline" onClick={backToPassword}>← กลับ</button></div>
            </form>
          )}

          {step === "recovery" && (
            <form onSubmit={handleRecovery} className="space-y-4">
              <label className="block text-xs font-semibold text-slate-700">รหัสกู้คืน (ใช้ได้ครั้งเดียว)</label>
              <Input value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value)} placeholder="XXXXX-XXXXX" autoComplete="off" required className="h-11 font-mono" />
              <Button type="submit" size="lg" disabled={loading} className="w-full text-xs sm:text-sm">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "ยืนยัน"}</Button>
              <button type="button" className="text-xs text-blue-600 hover:underline" onClick={() => { setStep("mfa"); setErrorMessage(null); }}>← ใช้รหัสจากแอป</button>
            </form>
          )}

          {step === "enroll" && (
            <form onSubmit={handleSetupCode} className="space-y-4">
              <p className="text-sm text-slate-700">บัญชีนี้ต้องตั้งค่า 2FA ก่อนใช้งาน กรอกรหัสตั้งค่าที่ผู้ดูแลระบบมอบให้ (ใช้ได้ครั้งเดียว)</p>
              <Input value={setupCode} onChange={(e) => setSetupCode(e.target.value)} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" required className="h-11 font-mono" />
              <Button type="submit" size="lg" disabled={loading} className="w-full text-xs sm:text-sm">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "ต่อไป"}</Button>
              <button type="button" className="text-xs text-blue-600 hover:underline" onClick={backToPassword}>← กลับ</button>
            </form>
          )}

          {step === "enroll-scan" && enroll && (
            <form onSubmit={handleEnrollVerify} className="space-y-4 text-center">
              <p className="text-sm text-slate-700">1) เปิดแอป Authenticator (Google/Microsoft Authenticator ฯลฯ) แล้วสแกน QR นี้</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={enroll.qr} alt="QR code สำหรับตั้งค่า Authenticator" width={220} height={220} className="mx-auto rounded-xl border border-slate-200" />
              <p className="text-[11px] text-slate-500">สแกนไม่ได้? กรอกคีย์นี้เอง: <span className="font-mono select-all break-all">{enroll.secret}</span></p>
              <p className="text-sm text-slate-700">2) กรอก Authenticator code (เลข 6 หลักที่แอปแสดง) เพื่อยืนยัน</p>
              {codeInput}
              <div className="space-y-2 text-left">
                <p className="text-sm text-slate-700 text-center">3) ตั้งรหัสผ่านใหม่ของคุณเอง (แทนรหัสที่ได้รับจากผู้ดูแลระบบ)</p>
                <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password"
                  minLength={12} maxLength={256} required placeholder="รหัสผ่านใหม่ อย่างน้อย 12 ตัวอักษร" className="h-11 text-xs sm:text-sm" />
                <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password"
                  minLength={12} maxLength={256} required placeholder="ยืนยันรหัสผ่านใหม่อีกครั้ง" className="h-11 text-xs sm:text-sm" />
              </div>
              <Button type="submit" size="lg" disabled={loading || code.length !== 6 || newPassword.length < 12 || !confirmPassword} className="w-full text-xs sm:text-sm">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "ยืนยันและเปิดใช้ 2FA"}</Button>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    setCode("");
                    setEnroll(null);
                    if (openEnroll) backToPassword(); else setStep("enroll");
                  }}
                  className="text-xs text-blue-600 hover:underline cursor-pointer"
                >
                  ← ย้อนกลับ
                </button>
                <button
                  type="button"
                  onClick={backToPassword}
                  className="text-xs text-slate-500 hover:text-slate-700 hover:underline cursor-pointer"
                >
                  กลับหน้าเข้าสู่ระบบ
                </button>
              </div>
            </form>
          )}

          {step === "codes" && (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-slate-800">เก็บรหัสกู้คืนเหล่านี้ไว้ในที่ปลอดภัย</p>
              <p className="text-xs text-slate-600">ใช้เข้าสู่ระบบเมื่อไม่มีมือถือ (แต่ละรหัสใช้ได้ครั้งเดียว) และจะแสดงเพียงครั้งนี้เท่านั้น</p>
              <ul className="grid grid-cols-2 gap-2 font-mono text-xs bg-slate-50 border border-slate-200 rounded-xl p-3">
                {newCodes.map((code) => <li key={code}>{code}</li>)}
              </ul>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input type="checkbox" checked={savedCodes} onChange={(e) => setSavedCodes(e.target.checked)} /> ฉันบันทึกรหัสกู้คืนแล้ว
              </label>
              <Button size="lg" disabled={!savedCodes} onClick={() => goHome()} className="w-full text-xs sm:text-sm">เข้าสู่ระบบแอดมิน</Button>
            </div>
          )}
        </CardContent>

        {/* Security badge and Return Link */}
        <CardFooter className="pt-2 border-t border-slate-100 flex flex-col items-center gap-3">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Secured Admin Access</span>
          </div>

          <Link
            href="/"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          >
            ← กลับไปหน้าเว็บไซต์หลัก
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
