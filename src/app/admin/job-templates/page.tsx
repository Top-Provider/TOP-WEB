"use client";

import React, { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { FileText, Loader2, Pencil, Plus, Search, Trash2, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select, type SelectOption } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { AdminLoadingState } from "@/components/admin/admin-loading-state";
import { JOB_DEPARTMENTS, type JobDepartment } from "@/lib/jobs-shared";

interface JobTemplateItem {
  templateId: number;
  templateKey: string;
  label: string;
  title: string;
  department: JobDepartment;
  jobDescription: string;
  qualifications: string;
  responsibilities: string;
  isActive: boolean;
}

interface TemplateFormState {
  label: string;
  title: string;
  department: JobDepartment;
  jobDescription: string;
  qualifications: string;
  responsibilities: string;
  isActive: boolean;
}

const EMPTY_FORM: TemplateFormState = {
  label: "",
  title: "",
  department: "System",
  jobDescription: "",
  qualifications: "",
  responsibilities: "",
  isActive: true,
};

const DEPARTMENT_OPTIONS: SelectOption[] = JOB_DEPARTMENTS.map((dept) => ({
  value: dept,
  label: dept,
}));

export default function AdminJobTemplatesPage() {
  const [templates, setTemplates] = useState<JobTemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<JobTemplateItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobTemplateItem | null>(null);
  const [form, setForm] = useState<TemplateFormState>(EMPTY_FORM);

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/job-templates", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "ไม่สามารถโหลดข้อมูลแม่แบบ JD ได้");
      }
      setTemplates(json.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "โหลดข้อมูลแม่แบบ JD ไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  const filteredTemplates = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("th");
    return templates.filter((item) => {
      if (filterDept !== "all" && item.department !== filterDept) return false;
      if (!keyword) return true;
      return (
        item.label.toLocaleLowerCase("th").includes(keyword) ||
        item.title.toLocaleLowerCase("th").includes(keyword) ||
        item.jobDescription.toLocaleLowerCase("th").includes(keyword)
      );
    });
  }, [templates, search, filterDept]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: JobTemplateItem) => {
    setEditing(item);
    setForm({
      label: item.label,
      title: item.title,
      department: item.department,
      jobDescription: item.jobDescription,
      qualifications: item.qualifications,
      responsibilities: item.responsibilities,
      isActive: item.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.label.trim() || !form.title.trim()) {
      toast.error("กรุณาระบุชื่อแม่แบบและชื่อตำแหน่งงาน");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/job-templates", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editing
            ? {
                templateId: editing.templateId,
                templateKey: editing.templateKey,
                ...form,
              }
            : form
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "บันทึกแม่แบบไม่สำเร็จ");
      }
      setTemplates(json.data || []);
      setModalOpen(false);
      toast.success(editing ? "แก้ไขแม่แบบ JD เรียบร้อยแล้ว" : "เพิ่มแม่แบบ JD เรียบร้อยแล้ว");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "บันทึกแม่แบบไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/job-templates?id=${deleteTarget.templateId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "ลบแม่แบบไม่สำเร็จ");
      }
      setTemplates(json.data || []);
      setDeleteTarget(null);
      toast.success("ลบแม่แบบ JD เรียบร้อยแล้ว");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ลบแม่แบบไม่สำเร็จ");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-slate-200/80">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0052CC] flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              แม่แบบ JD (Job Description Templates)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              จัดการแม่แบบรายละเอียดงาน คุณสมบัติ และหน้าที่ความรับผิดชอบ เพื่อดึงไปใช้ตอนลงประกาศรับสมัครงาน
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/admin/jobs">
            <Button type="button" variant="outline" className="gap-1.5">
              <span>ไปหน้ารับสมัครงาน</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Button type="button" onClick={openCreate}>
            <Plus className="w-4 h-4" />
            <span>เพิ่มแม่แบบ JD</span>
          </Button>
        </div>
      </Card>

      <Card className="p-4 sm:p-5 border-slate-200/80">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อแม่แบบ, ชื่อตำแหน่ง หรือรายละเอียดงาน..."
              className="pl-10"
            />
          </div>
          <div className="w-full sm:w-52">
            <Select
              value={filterDept}
              onChange={setFilterDept}
              options={[
                { value: "all", label: "ทุกแผนก" },
                ...DEPARTMENT_OPTIONS,
              ]}
            />
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden border-slate-200/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">ชื่อแม่แบบ</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">ชื่อตำแหน่งเริ่มต้น</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">แผนก</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">รายละเอียดงาน (JD)</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">สถานะ</th>
                <th className="px-4 py-3.5 text-right font-semibold whitespace-nowrap">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6}>
                    <AdminLoadingState label="กำลังโหลดแม่แบบ JD..." />
                  </td>
                </tr>
              ) : filteredTemplates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-xs text-slate-500">
                    ไม่พบแม่แบบ JD ที่ตรงกับเงื่อนไข
                  </td>
                </tr>
              ) : (
                filteredTemplates.map((item) => (
                  <tr key={item.templateId} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                      {item.label}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                      {item.title}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Badge variant="outline" className="bg-blue-50 text-[#0052CC] border-blue-100">
                        {item.department}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 max-w-md">
                      <p className="line-clamp-2">{item.jobDescription || "-"}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {item.isActive ? (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                          ใช้งานอยู่
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-slate-100 text-slate-600">
                          ปิดใช้งาน
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title="แก้ไข"
                          aria-label={`แก้ไข ${item.label}`}
                          className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200/70 rounded-lg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          title="ลบ"
                          aria-label={`ลบ ${item.label}`}
                          className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? `แก้ไขแม่แบบ JD: ${editing.label}` : "เพิ่มแม่แบบ JD ใหม่"}
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ชื่อแม่แบบ <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                placeholder="เช่น IT Support, Frontend Developer"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                แผนก
              </label>
              <Select
                value={form.department}
                onChange={(val) => setForm((f) => ({ ...f, department: val as JobDepartment }))}
                options={DEPARTMENT_OPTIONS}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ชื่อตำแหน่งงานเริ่มต้น <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="เช่น IT Support / Frontend Developer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              รายละเอียดงาน (Job Description / JD)
            </label>
            <Textarea
              rows={3}
              value={form.jobDescription}
              onChange={(e) => setForm((f) => ({ ...f, jobDescription: e.target.value }))}
              placeholder="อธิบายภาพรวมของตำแหน่งงาน..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              คุณสมบัติผู้สมัคร
            </label>
            <Textarea
              rows={4}
              value={form.qualifications}
              onChange={(e) => setForm((f) => ({ ...f, qualifications: e.target.value }))}
              placeholder="- วุฒิการศึกษา..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              หน้าที่ความรับผิดชอบ
            </label>
            <Textarea
              rows={4}
              value={form.responsibilities}
              onChange={(e) => setForm((f) => ({ ...f, responsibilities: e.target.value }))}
              placeholder="- ดูแลและพัฒนาระบบ..."
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>เปิดใช้งานแม่แบบนี้ในหน้ารับสมัครงาน</span>
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="ghost" disabled={saving} onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editing ? "บันทึกการแก้ไข" : "บันทึกแม่แบบ"}</span>
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="ยืนยันการลบแม่แบบ JD"
        description={`คุณต้องการลบแม่แบบ "${deleteTarget?.label ?? ""}" ออกจากระบบใช่หรือไม่? (ประกาศงานที่สร้างไว้แล้วจะไม่ได้รับผลกระทบ)`}
        confirmText="ลบแม่แบบ"
        isLoading={deleting}
      />
    </div>
  );
}
