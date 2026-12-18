"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ToastContainer, toast } from "@/components/ui/toast";

import { LayoutDashboard, LayoutGrid, Package, FolderTree, ExternalLink, LogOut, Menu, X, ChevronLeft, ChevronRight, Loader2, Users, Calendar, Building2, Handshake, Briefcase, FileText, ShieldCheck, UserCog, BookOpen, ScrollText, Search } from "lucide-react";

// Fonts (Inter + Noto Sans Thai) come from the root layout. Calling next/font in this client component gave the server and
// client different class hashes (hydration mismatch).

const HR_ALLOWED_PATHS = ["/admin/jobs", "/admin/job-templates", "/admin/users", "/admin/activities", "/admin/security", "/admin/help"] as const;

function isPathAllowedForRole(pathname: string, role: "admin" | "hr"): boolean {
  if (role === "admin") return true;
  return HR_ALLOWED_PATHS.some((allowed) => pathname === allowed || pathname.startsWith(`${allowed}/`));
}

const navigation = [
  { name: "แดชบอร์ด", href: "/admin", icon: LayoutDashboard, roles: ["admin"] as const },
  { name: "Master ลูกค้า", href: "/admin/customers", icon: Building2, roles: ["admin"] as const },
  { name: "โลโก้ Partner", href: "/admin/partners", icon: Handshake, roles: ["admin"] as const },
  { name: "จัดการสินค้า (Master)", href: "/admin/products", icon: Package, roles: ["admin"] as const },
  // { name: "จัดการโปรแกรม (Programs)", href: "/admin/programs", icon: Layers, roles: ["admin"] as const },
  { name: "การ์ดภาพรวมโซลูชัน", href: "/admin/solution-topics", icon: LayoutGrid, roles: ["admin"] as const },
  { name: "จัดการบุคลากร (Users)", href: "/admin/users", icon: Users, roles: ["admin", "hr"] as const },
  { name: "กิจกรรมบริษัท (Activities)", href: "/admin/activities", icon: Calendar, roles: ["admin", "hr"] as const },
  { name: "รับสมัครงาน (Jobs)", href: "/admin/jobs", icon: Briefcase, roles: ["admin", "hr"] as const },
  { name: "แม่แบบ JD (Templates)", href: "/admin/job-templates", icon: FileText, roles: ["admin", "hr"] as const },
  { name: "ข้อมูลหลัก (Master Data)", href: "/admin/categories", icon: FolderTree, roles: ["admin"] as const },
  { name: "บัญชีผู้ดูแลระบบ", href: "/admin/accounts", icon: UserCog, roles: ["admin"] as const },
  { name: "SEO (Google)", href: "/admin/seo", icon: Search, roles: ["admin"] as const },
  { name: "บันทึกกิจกรรม", href: "/admin/audit", icon: ScrollText, roles: ["admin"] as const },
  { name: "คู่มือการใช้งาน", href: "/admin/help", icon: BookOpen, roles: ["admin", "hr"] as const },
  { name: "บัญชีของฉัน (2FA)", href: "/admin/security", icon: ShieldCheck, roles: ["admin", "hr"] as const },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [displayUsername, setDisplayUsername] = useState("admin");
  const [userRole, setUserRole] = useState<"admin" | "hr">("admin");
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [recoveryLeft, setRecoveryLeft] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("admin_sidebar_collapsed");
      if (saved !== null) {
        setIsCollapsed(saved === "true");
      }
    } catch {}
  }, []);

  const toggleCollapsed = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("admin_sidebar_collapsed", String(next));
      } catch {}
      return next;
    });
  };

  const isLoginPage = pathname === "/admin/login";

  // Client layout, so the tab title is set here: "<page name> | แอดมิน TOP PROVIDER" instead of one title for every page.
  useEffect(() => {
    const current = navigation.find((item) => item.href === pathname);
    const pageName = isLoginPage ? "เข้าสู่ระบบ" : current?.name;
    document.title = pageName ? `${pageName} | แอดมิน TOP PROVIDER` : "แอดมิน TOP PROVIDER";
  }, [pathname, isLoginPage]);
  const isSecurityPage = pathname === "/admin/security";

  // ตรวจเซสชันครั้งเดียวตอนเข้าโซน admin (และเมื่อออกจาก/เข้าหน้า login)
  // ไม่ตรวจซ้ำทุกครั้งที่เปลี่ยนเมนู — ถ้าเซสชันหมดอายุ API จะตอบ 401 อยู่แล้ว
  React.useEffect(() => {
    if (isLoginPage) { setIsAuthenticated(false); setCheckingAuth(false); return; }
    let active = true;
    setCheckingAuth(true);
    fetch("/api/auth/session", { cache: "no-store" })
      .then(async res => { if (!res.ok) throw new Error("Unauthorized"); return res.json(); })
      .then(data => {
        if (!active) return;
        setIsAuthenticated(true);
        setDisplayUsername(data.user.username);
        setUserRole(data.user?.role === "hr" ? "hr" : "admin");
      })
      .catch(() => { if (active) { setIsAuthenticated(false); router.replace("/admin/login"); } })
      .finally(() => { if (active) setCheckingAuth(false); });
    return () => { active = false; };
  }, [isLoginPage, router]);

  // สิทธิ์ตามบทบาท: ตรวจทุกครั้งที่เปลี่ยนหน้า แต่ทำในเครื่อง ไม่ยิง API
  useEffect(() => {
    if (isAuthenticated && !isPathAllowedForRole(pathname, userRole)) {
      router.replace("/admin/jobs");
    }
  }, [isAuthenticated, pathname, userRole, router]);

  // เตือนเมื่อรหัสกู้คืน 2FA ใกล้หมด (ไม่ต้องแสดงในหน้า security เอง)
  // โหลดใหม่เมื่อออกจากหน้า security เพราะผู้ใช้อาจเพิ่งสร้างชุดรหัสใหม่
  useEffect(() => {
    if (!isAuthenticated || isSecurityPage) return;
    let active = true;
    fetch("/api/auth/totp", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (active && data) setRecoveryLeft(Number(data.recoveryCodesLeft)); })
      .catch(() => {});
    return () => { active = false; };
  }, [isAuthenticated, isSecurityPage]);
  // ถ้าเป็นหน้า login ให้แสดง children ธรรมดา โดยไม่มี Sidebar
  if (pathname === "/admin/login") {
    return <div>{children}</div>;
  }

  // กำลังตรวจสอบ Auth: แสดง Loading หน้าจอแอดมิน
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="relative w-12 h-12 mb-4 animate-pulse">
          <Image
            src="/images/logo.png"
            alt="Logo"
            fill
            className="object-contain"
          />
        </div>
        <div className="flex items-center gap-2 text-slate-300 text-xs font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
          <span>กำลังตรวจสอบสิทธิ์การเข้าใช้งานระบบแอดมิน...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isPathAllowedForRole(pathname, userRole)) {
    return null;
  }

  const visibleNavigation = navigation.filter((item) =>
    (item.roles as readonly string[]).includes(userRole)
  );

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      setIsAuthenticated(false);
      router.replace("/admin/login");
    } catch (e) {
      console.error(e);
      toast.error("ออกจากระบบไม่สำเร็จ กรุณาลองใหม่");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-slate-900 text-slate-100 flex flex-col justify-between transition-all duration-300 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0 w-64 shadow-2xl"
            : "-translate-x-full lg:translate-x-0"
        } ${isCollapsed ? "lg:w-20" : "lg:w-64"}`}
      >
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Logo & Header */}
          <div
            className={`h-16 flex items-center border-b border-slate-800 shrink-0 transition-all duration-300 ${
              isCollapsed ? "px-3 justify-center" : "px-5 justify-between"
            }`}
          >
            <Link
              href={userRole === "hr" ? "/admin/jobs" : "/admin"}
              className="flex items-center gap-3 overflow-hidden"
              title="TOP PROVIDER Back-Office"
            >
              <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-white/10 flex items-center justify-center p-1 shrink-0">
                <Image
                  src="/images/logo.png"
                  alt="Logo"
                  width={32}
                  height={32}
                  className="object-contain"
                />
              </div>
              {!isCollapsed && (
                <div className="whitespace-nowrap transition-opacity duration-200">
                  <span className="font-bold text-sm tracking-wide text-white block">
                    TOP PROVIDER
                  </span>
                  <span className="text-[10px] text-blue-400 font-medium block">
                    {userRole === "hr" ? "HR Portal" : "Back-Office Admin"}
                  </span>
                </div>
              )}
            </Link>

            {/* Mobile Close Button */}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </Button>

            {/* Desktop Collapse Button */}
            {!isCollapsed && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={toggleCollapsed}
                className="hidden lg:flex text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer rounded-lg"
                title="หุบเมนู (Collapse menu)"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Desktop Uncollapse Button when collapsed */}
          {isCollapsed && (
            <div className="hidden lg:flex justify-center py-2 border-b border-slate-800/60 shrink-0">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={toggleCollapsed}
                className="text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer rounded-lg"
                title="กางเมนูออก (Expand menu)"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Navigation Menu */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto admin-scrollbar">
            {!isCollapsed ? (
              <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                จัดการระบบ
              </p>
            ) : (
              <div className="h-1" />
            )}
            {visibleNavigation.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  title={item.name}
                  className={`relative flex items-center rounded-xl text-xs sm:text-sm font-medium transition-all ${
                    isCollapsed
                      ? "justify-center p-2.5"
                      : "gap-3 px-3 py-2"
                  } ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && (
                    <span className="truncate flex-1">{item.name}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-3 border-t border-slate-800 space-y-2 shrink-0 bg-slate-900">
          <Link
            href="/"
            target="_blank"
            title="ดูหน้าบ้าน (Storefront)"
            className={`flex items-center rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-all ${
              isCollapsed
                ? "justify-center p-3"
                : "justify-between px-3 py-2"
            }`}
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              {!isCollapsed && <span>ดูหน้าบ้าน (Storefront)</span>}
            </span>
          </Link>
          <Button
            variant="ghost"
            onClick={handleLogout}
            title="ออกจากระบบ"
            className={`w-full text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 h-9 cursor-pointer ${
              isCollapsed ? "justify-center p-0" : "justify-start gap-2"
            }`}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {!isCollapsed && <span>ออกจากระบบ</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                if (typeof window !== "undefined" && window.innerWidth < 1024) {
                  setSidebarOpen(!sidebarOpen);
                } else {
                  toggleCollapsed();
                }
              }}
              className="text-slate-600 hover:bg-slate-100 cursor-pointer rounded-lg"
              title={isCollapsed ? "กางเมนูออก" : "หุบเมนูเข้า"}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <h1 className="text-base sm:text-lg font-bold text-slate-800">
              ระบบจัดการหลังบ้าน (Back-Office)
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center uppercase">
                {displayUsername.charAt(0) || "A"}
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <span>{displayUsername}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      userRole === "hr"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {userRole}
                  </span>
                </span>
                {!displayUsername.includes("@") && (
                  <span className="text-[10px] text-slate-400 block">
                    {displayUsername}@topprovider.co.th
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full transition-all duration-300">
          {recoveryLeft !== null && recoveryLeft <= 3 && pathname !== "/admin/security" && (
            <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              <span>
                {recoveryLeft === 0 ? "รหัสกู้คืน 2FA หมดแล้ว" : `รหัสกู้คืน 2FA เหลือ ${recoveryLeft} รหัส`} หากมือถือหาย จะเข้าระบบเองไม่ได้
              </span>
              <Link href="/admin/security" className="font-semibold underline">สร้างชุดใหม่</Link>
            </div>
          )}
          <React.Suspense
            fallback={
              <div className="flex h-64 w-full items-center justify-center">
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  <span>กำลังโหลดข้อมูล...</span>
                </div>
              </div>
            }
          >
            {children}
          </React.Suspense>
        </main>
      </div>

      {/* Global Toast Notification System */}
      <ToastContainer />
    </div>
  );
}
