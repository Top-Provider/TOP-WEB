"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Search, Pencil, ExternalLink, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/components/ui/toast";

interface Override { title: string; description: string; keywords: string; ogImage: string; noIndex: boolean }
interface Page { path: string; label: string; custom: boolean; defaults: { title: string; description: string; keywords: string; image: string }; override: Override | null }
const EMPTY: Override = { title: "", description: "", keywords: "", ogImage: "", noIndex: false };

function Counter({ value, ideal, max }: { value: string; ideal: number; max: number }) {
  const over = value.length > ideal;
  return <span className={`text-[11px] ${value.length > max ? "text-rose-600" : over ? "text-amber-600" : "text-slate-400"}`}>{value.length}/{ideal} ตัวอักษร (แนะนำไม่เกิน)</span>;
}

export default function SeoPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Page | null>(null);
  const [form, setForm] = useState<Override>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [newPath, setNewPath] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [deleting, setDeleting] = useState<Page | null>(null);

  const call = async (method: string, body?: unknown) => {
    const res = await fetch("/api/admin/seo", { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "ดำเนินการไม่สำเร็จ");
    return data;
  };
  const load = useCallback(async () => {
    try { setPages((await call("GET")).pages); }
    catch (error) { toast.error(error instanceof Error ? error.message : "โหลดไม่สำเร็จ"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  // The form starts from what the page uses right now: the saved value, or else the built-in default.
  const open = (page: Page) => {
    const o = page.override;
    setIsNew(false); setEditing(page);
    setForm({ title: o?.title || page.defaults.title, description: o?.description || page.defaults.description, keywords: o?.keywords || page.defaults.keywords, ogImage: o?.ogImage || page.defaults.image, noIndex: o?.noIndex ?? false });
  };
  // A field left equal to its default is not saved as an override, so later changes to the default still apply.
  const payload = (page: Page): Override => ({
    title: form.title.trim() === page.defaults.title ? "" : form.title,
    description: form.description.trim() === page.defaults.description ? "" : form.description,
    keywords: form.keywords.trim() === page.defaults.keywords ? "" : form.keywords,
    ogImage: form.ogImage.trim() === page.defaults.image ? "" : form.ogImage,
    noIndex: form.noIndex,
  });
  const openNew = () => {
    setIsNew(true); setNewPath("/"); setNewLabel(""); setForm(EMPTY);
    setEditing({ path: "", label: "เพิ่มหน้าใหม่", custom: true, defaults: { title: "", description: "", keywords: "", image: "" }, override: null });
  };
  const run = async (task: () => Promise<void>, done: string) => {
    setSaving(true);
    try { await task(); toast.success(done); setEditing(null); await load(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "ดำเนินการไม่สำเร็จ"); }
    finally { setSaving(false); }
  };
  const set = <K extends keyof Override>(key: K, value: Override[K]) => setForm((f) => ({ ...f, [key]: value }));

  const shownTitle = form.title.trim() || editing?.defaults.title || "";
  const shownDescription = form.description.trim() || editing?.defaults.description || "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2"><Search className="w-6 h-6 text-blue-600" /><h1 className="text-xl font-bold text-slate-900">SEO (การค้นหาบน Google)</h1></div>
        <Button onClick={openNew}><Plus className="w-4 h-4" />เพิ่มหน้า</Button>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed">
        แก้ชื่อหน้า คำอธิบาย และรูปที่แสดงเมื่อแชร์ลิงก์ของแต่ละหน้า เว้นช่องว่างไว้ = ใช้ค่าเริ่มต้นของระบบ การเปลี่ยนแปลงขึ้นบนเว็บภายในไม่กี่นาที ส่วน Google จะอัปเดตผลค้นหาเองภายในไม่กี่วันถึงไม่กี่สัปดาห์
      </p>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500"><tr>{["หน้า", "ชื่อที่ใช้อยู่", "สถานะ", ""].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {pages.map((page) => (
              <tr key={page.path}>
                <td className="px-3 py-2"><div className="font-medium text-slate-800">{page.label}{page.custom && <span className="ml-2 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700">กำหนดเอง</span>}</div><div className="font-mono text-[11px] text-slate-400">{page.path}</div></td>
                <td className="px-3 py-2 text-slate-700 max-w-xs truncate">{page.override?.title || page.defaults.title || "-"}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {page.override?.noIndex ? <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">ไม่ให้ค้นหา</span>
                    : page.override ? <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">แก้ไขแล้ว</span>
                    : <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">ค่าเริ่มต้น</span>}
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <a
                      href={page.path}
                      target="_blank"
                      rel="noreferrer"
                      title="เปิดหน้า"
                      aria-label={`เปิดหน้า ${page.label}`}
                      className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200/70 rounded-lg transition-colors inline-flex items-center justify-center"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => open(page)}
                      title="แก้ไข"
                      aria-label={`แก้ไข ${page.label}`}
                      className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200/70 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {page.custom && (
                      <button
                        type="button"
                        onClick={() => setDeleting(page)}
                        title="ลบ"
                        aria-label={`ลบ ${page.label}`}
                        className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!loading && pages.length === 0 && <tr><td colSpan={4} className="px-3 py-8 text-center text-xs text-slate-500">ไม่มีข้อมูล</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={isNew ? "เพิ่มหน้า SEO" : `SEO: ${editing?.label ?? ""}`} description={isNew ? "ใช้กับหน้าที่มีอยู่ในเว็บแล้ว และจะถูกเพิ่มใน sitemap" : editing?.path} maxWidth="2xl"
        footer={editing && (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            {!isNew && !editing.custom ? <Button variant="ghost" disabled={saving || !editing.override} onClick={() => run(() => call("DELETE", { path: editing.path }), "กลับไปใช้ค่าเริ่มต้นแล้ว")}>ใช้ค่าเริ่มต้น</Button> : <span />}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditing(null)} disabled={saving}>ยกเลิก</Button>
              <Button disabled={saving} onClick={() => run(() => call("PUT", isNew ? { path: newPath.trim(), label: newLabel.trim(), isNew: true, ...form } : { path: editing.path, ...payload(editing) }), isNew ? "เพิ่มแล้ว" : "บันทึกแล้ว")}>{saving ? "กำลังบันทึก..." : "บันทึก"}</Button>
            </div>
          </div>
        )}>
        {editing && (
          <div className="space-y-4">
            {isNew && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">เลือกหน้า</span>
                  <Select value="__custom" onChange={(value) => { const page = pages.find((p) => p.path === value); if (page) open(page); }}
                    options={[{ value: "__custom", label: "ระบุเอง (หน้าอื่นที่ไม่อยู่ในรายการ)" }, ...pages.map((p) => ({ value: p.path, label: `${p.label} (${p.path})`, badge: "มีรายการแล้ว" }))]} />
                  <span className="text-[11px] text-slate-400">เลือกหน้าที่มีรายการอยู่แล้วเพื่อไปแก้ไข หรือเลือก &quot;ระบุเอง&quot; เพื่อเพิ่มหน้าใหม่</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">ชื่อเรียกในหลังบ้าน</span>
                    <Input value={newLabel} maxLength={80} placeholder="เช่น หน้าโปรโมชัน" onChange={(e) => setNewLabel(e.target.value)} /></label>
                  <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">ที่อยู่หน้า (Path)</span>
                    <Input value={newPath} maxLength={200} className="font-mono" placeholder="/promotion" onChange={(e) => setNewPath(e.target.value)} /></label>
                </div>
              </div>
            )}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] text-slate-500">ตัวอย่างบน Google</div>
              <div className="truncate text-base text-blue-700">{shownTitle}</div>
              <div className="text-xs text-emerald-700">topprovider.co.th{isNew ? newPath : editing.path === "/" ? "" : editing.path}</div>
              <div className="line-clamp-2 text-xs text-slate-600">{shownDescription}</div>
            </div>
            <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">ชื่อหน้า (Title)</span>
              <Input value={form.title} maxLength={120} placeholder={editing.defaults.title} onChange={(e) => set("title", e.target.value)} />
              <Counter value={form.title} ideal={60} max={120} /></label>
            <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">คำอธิบาย (Description)</span>
              <Textarea value={form.description} maxLength={320} rows={3} placeholder={editing.defaults.description} onChange={(e) => set("description", e.target.value)} />
              <Counter value={form.description} ideal={160} max={320} /></label>
            <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">คำค้น (Keywords) คั่นด้วยจุลภาค</span>
              <Input value={form.keywords} maxLength={300} placeholder={editing.defaults.keywords || "เช่น ระบบ HIS, โปรแกรมโรงพยาบาล"} onChange={(e) => set("keywords", e.target.value)} />
              <span className="text-[11px] text-slate-400">Google แทบไม่ใช้ช่องนี้ ชื่อหน้าและคำอธิบายสำคัญกว่า</span></label>
            <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-700">รูปตอนแชร์ลิงก์ (Facebook / LINE)</span>
              <Input value={form.ogImage} maxLength={500} placeholder={editing.defaults.image || "/images/Top Office.jpg"} onChange={(e) => set("ogImage", e.target.value)} />
              <span className="text-[11px] text-slate-400">ลิงก์รูปที่ขึ้นต้นด้วย / (รูปในเว็บ) หรือ https:// ขนาดแนะนำ 1200×630</span></label>
            <label className="flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50/50 p-3 text-xs text-slate-700">
              <input type="checkbox" className="mt-0.5" checked={form.noIndex} onChange={(e) => set("noIndex", e.target.checked)} />
              <span><b>ไม่ให้ Google แสดงหน้านี้ในผลค้นหา</b> ใช้เมื่อไม่อยากให้หน้านี้ถูกค้นเจอ หน้านี้จะหายจาก sitemap ด้วย</span>
            </label>
          </div>
        )}
      </Modal>
      <ConfirmDialog isOpen={!!deleting} onClose={() => setDeleting(null)} itemName={deleting?.label} isLoading={saving}
        description="ลบรายการ SEO นี้ออกจากรายการและ sitemap (ตัวหน้าเว็บจริงไม่ถูกลบ)"
        onConfirm={async () => { if (!deleting) return; const target = deleting; setSaving(true); try { await call("DELETE", { path: target.path }); toast.success("ลบแล้ว"); setDeleting(null); await load(); } catch (error) { toast.error(error instanceof Error ? error.message : "ลบไม่สำเร็จ"); } finally { setSaving(false); } }} />
    </div>
  );
}
