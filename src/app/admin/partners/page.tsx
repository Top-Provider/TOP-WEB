"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, Handshake, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { toast } from "@/components/ui/toast";
import { AdminLoadingState } from "@/components/admin/admin-loading-state";

interface Partner {
  partnerId: number;
  partnerName: string;
  logoUrl?: string | null;
  isActive: boolean;
  createdAt: string;
}

interface PartnerDraft {
  key: number;
  partnerName: string;
  logoUrl: string;
}

let nextDraftKey = 1;
const createEmptyDraft = (): PartnerDraft => ({
  key: nextDraftKey++,
  partnerName: "",
  logoUrl: "",
});

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Partner | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [partnerName, setPartnerName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [drafts, setDrafts] = useState<PartnerDraft[]>([createEmptyDraft()]);

  const loadPartners = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/partners", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "โหลดข้อมูล Partner ไม่สำเร็จ");
      setPartners(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "โหลดข้อมูล Partner ไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPartners();
  }, [loadPartners]);

  const filteredPartners = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("th");
    if (!keyword) return partners;
    return partners.filter((partner) =>
      partner.partnerName.toLocaleLowerCase("th").includes(keyword)
    );
  }, [partners, search]);

  const openCreate = () => {
    setEditing(null);
    setPartnerName("");
    setLogoUrl("");
    setDrafts([createEmptyDraft()]);
    setModalOpen(true);
  };

  const openEdit = (partner: Partner) => {
    setEditing(partner);
    setPartnerName(partner.partnerName);
    setLogoUrl(partner.logoUrl || "");
    setModalOpen(true);
  };

  const validDrafts = useMemo(
    () => drafts.filter((d) => d.partnerName.trim().length > 0),
    [drafts]
  );

  const submitPartner = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const trimmedName = partnerName.trim();
        if (!trimmedName) {
          toast.error("กรุณาระบุชื่อ Partner");
          setSaving(false);
          return;
        }
        const response = await fetch("/api/admin/partners", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            partnerId: editing.partnerId,
            partnerName: trimmedName,
            logoUrl: logoUrl.trim() || null,
          }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || "บันทึกข้อมูล Partner ไม่สำเร็จ");
        setPartners(result.data || []);
        setModalOpen(false);
        toast.success("แก้ไขข้อมูล Partner เรียบร้อยแล้ว");
      } else {
        if (validDrafts.length === 0) {
          toast.error("กรุณาระบุชื่อ Partner อย่างน้อย 1 รายการ");
          setSaving(false);
          return;
        }
        const items = validDrafts.map((d) => ({
          partnerName: d.partnerName.trim(),
          logoUrl: d.logoUrl.trim() || null,
        }));
        const response = await fetch("/api/admin/partners", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || "เพิ่มข้อมูล Partner ไม่สำเร็จ");
        setPartners(result.data || []);
        setModalOpen(false);
        const insertedCount = result.insertedCount ?? items.length;
        const skippedCount = result.skippedCount ?? 0;
        if (skippedCount > 0) {
          toast.success(`เพิ่ม Partner ใหม่ ${insertedCount} รายการ (ข้ามชื่อซ้ำ ${skippedCount} รายการ)`);
        } else {
          toast.success(`เพิ่ม Partner เรียบร้อยแล้ว ${insertedCount} รายการ`);
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "บันทึกข้อมูล Partner ไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const togglePartnerActive = async (partner: Partner) => {
    try {
      const response = await fetch("/api/admin/partners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerId: partner.partnerId,
          isActive: !partner.isActive,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "อัปเดตสถานะ Partner ไม่สำเร็จ");
      setPartners(result.data || []);
      toast.success(
        partner.isActive
          ? "ซ่อนโลโก้ Partner นี้จากหน้าแรกแล้ว"
          : "เปิดแสดงโลโก้ Partner นี้บนหน้าแรกแล้ว"
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "อัปเดตสถานะ Partner ไม่สำเร็จ");
    }
  };

  const deletePartner = async (partner: Partner) => {
    if (!window.confirm(`ต้องการลบ "${partner.partnerName}" ใช่หรือไม่?`)) return;
    try {
      const response = await fetch(`/api/admin/partners?id=${partner.partnerId}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "ลบข้อมูล Partner ไม่สำเร็จ");
      setPartners(result.data || []);
      toast.success("ลบข้อมูล Partner เรียบร้อยแล้ว");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ลบข้อมูล Partner ไม่สำเร็จ");
    }
  };

  const updateDraft = (key: number, patch: Partial<Omit<PartnerDraft, "key">>) => {
    setDrafts((prev) => prev.map((d) => (d.key === key ? { ...d, ...patch } : d)));
  };

  const addDraftRow = () => {
    setDrafts((prev) => [...prev, createEmptyDraft()]);
  };

  const removeDraftRow = (key: number) => {
    setDrafts((prev) => (prev.length > 1 ? prev.filter((d) => d.key !== key) : prev));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-600">
            MASTER PARTNERS
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            จัดการโลโก้ Partner
          </h1>
          <p className="text-xs text-slate-500">
            เพิ่ม แก้ไข และจัดการโลโก้ Partner เพื่อนำไปแสดงในแถบพาร์ทเนอร์หน้าแรก
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="h-9 rounded-full bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          เพิ่มโลโก้ Partner
        </Button>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อ Partner..."
              className="h-9 rounded-xl pl-9 text-xs"
            />
          </div>
          <p className="text-xs text-slate-500">
            ทั้งหมด {partners.length} รายการ (กำลังแสดงบนหน้าเว็บ{" "}
            {partners.filter((item) => item.isActive).length})
          </p>
        </div>

        {loading ? (
          <AdminLoadingState label="กำลังโหลดข้อมูล Partner..." className="py-16" />
        ) : filteredPartners.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-400">
            ยังไม่มีข้อมูล Partner ในระบบ กด &ldquo;เพิ่มโลโก้ Partner&rdquo; เพื่อเริ่มต้น
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-3">ID</th>
                  <th className="px-3 py-2.5">โลโก้</th>
                  <th className="px-3 py-2.5">ชื่อ Partner</th>
                  <th className="px-3 py-2.5">สถานะ</th>
                  <th className="py-2.5 pl-3 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPartners.map((partner) => (
                  <tr key={partner.partnerId} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-mono text-slate-400">
                      #{partner.partnerId}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex h-10 w-16 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1">
                        {partner.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={partner.logoUrl}
                            alt={partner.partnerName}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Handshake className="h-4 w-4 text-slate-300" />
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Handshake className="h-4 w-4 text-blue-600" />
                        <span>{partner.partnerName}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => togglePartnerActive(partner)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          partner.isActive
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {partner.isActive ? "กำลังแสดง" : "ปิดใช้งาน"}
                      </button>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(partner)}
                          title="แก้ไข"
                          aria-label={`แก้ไข ${partner.partnerName}`}
                          className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200/70 rounded-lg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePartner(partner)}
                          title="ลบ"
                          aria-label={`ลบ ${partner.partnerName}`}
                          className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "แก้ไขข้อมูล Partner" : "เพิ่มโลโก้ Partner ใหม่"}
        maxWidth={editing ? "lg" : "2xl"}
      >
        <form onSubmit={submitPartner} className="space-y-4">
          {editing ? (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  ชื่อ Partner
                </label>
                <Input
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="เช่น Dell Technologies, Fortinet, Cisco..."
                  className="h-10 rounded-xl text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  โลโก้ Partner
                </label>
                <ImageUpload
                  value={logoUrl}
                  onChange={setLogoUrl}
                  label="อัปโหลดโลโก้ Partner (PNG/SVG/JPG)"
                  allowUrl={false}
                />
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  รายการ Partner ที่ต้องการเพิ่ม ({validDrafts.length}/{drafts.length})
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addDraftRow}
                  className="h-7 rounded-full border-blue-200 px-3 text-[11px] font-semibold text-blue-600 hover:bg-blue-50"
                >
                  <Plus className="mr-1 h-3 w-3" />
                  เพิ่มอีก 1 รายการ
                </Button>
              </div>

              <div className="max-h-[56vh] space-y-3 overflow-y-auto pr-1">
                {drafts.map((draft, index) => (
                  <div
                    key={draft.key}
                    className="space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        รายการที่ {index + 1}
                      </span>
                      {drafts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeDraftRow(draft.key)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-medium text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          ลบแถว
                        </button>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-700">
                        ชื่อ Partner
                      </label>
                      <Input
                        value={draft.partnerName}
                        onChange={(e) =>
                          updateDraft(draft.key, { partnerName: e.target.value })
                        }
                        placeholder="เช่น Dell Technologies, Fortinet..."
                        className="h-9 rounded-xl bg-white text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-700">
                        โลโก้ Partner (ไม่บังคับ)
                      </label>
                      <ImageUpload
                        value={draft.logoUrl}
                        onChange={(val) => updateDraft(draft.key, { logoUrl: val })}
                        label="อัปโหลดโลโก้ Partner"
                        allowUrl={false}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              className="h-9 rounded-xl text-xs"
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="h-9 rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  กำลังบันทึก...
                </>
              ) : editing ? (
                "บันทึก"
              ) : (
                `บันทึกทั้งหมด (${validDrafts.length} รายการ)`
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
