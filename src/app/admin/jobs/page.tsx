"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Flame,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select, type SelectOption } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { AdminLoadingState } from "@/components/admin/admin-loading-state";
import {
  formatSalaryCommas,
  JOB_DEPARTMENTS,
  type JobDepartment,
  type PublicJob,
} from "@/lib/jobs-shared";
import { JOB_TEMPLATES, type JobTemplate } from "@/lib/job-templates";

const DEFAULT_ORG_LOCATION = "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)";
const DEFAULT_SALARY = "ตามที่ตกลง(ประสบการณ์ทำงาน)";

function getTodayIso(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function toIsoDate(value: string): string {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`;
  }
  return getTodayIso();
}

function toDisplayDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return iso;
}

const DEPARTMENT_OPTIONS: SelectOption[] = JOB_DEPARTMENTS.map((dept) => ({
  value: dept,
  label: dept,
}));

interface JobFormValues {
  title: string;
  department: JobDepartment;
  isUrgent: boolean;
  isActive: boolean;
  postedDateIso: string;
  salary: string;
  location: string;
  interviewType: string;
  workLocation: string;
  jobDescription: string;
  qualifications: string;
  responsibilities: string;
}

interface JobDraft extends JobFormValues {
  key: number;
}

let nextDraftKey = 1;
function createEmptyJobDraft(): JobDraft {
  return {
    key: nextDraftKey++,
    title: "",
    department: "System",
    isUrgent: false,
    isActive: true,
    postedDateIso: getTodayIso(),
    salary: DEFAULT_SALARY,
    location: DEFAULT_ORG_LOCATION,
    interviewType: DEFAULT_ORG_LOCATION,
    workLocation: DEFAULT_ORG_LOCATION,
    jobDescription: "",
    qualifications: "",
    responsibilities: "",
  };
}

const SALARY_MODE_OPTIONS: SelectOption[] = [
  { value: "negotiable", label: DEFAULT_SALARY },
  { value: "custom", label: "ระบุจำนวนเงินเอง" },
];

const INTERVIEW_TYPE_OPTIONS: SelectOption[] = [
  { value: "ออนไลน์", label: "ออนไลน์" },
  { value: DEFAULT_ORG_LOCATION, label: `บริษัท — ${DEFAULT_ORG_LOCATION}` },
];

function JobFieldsForm({
  values,
  onChange,
  templates,
}: {
  values: JobFormValues;
  onChange: (patch: Partial<JobFormValues>) => void;
  templates: JobTemplate[];
}) {
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const isNegotiableSalary = values.salary === DEFAULT_SALARY;

  const templateOptions: SelectOption[] = useMemo(
    () =>
      templates.map((tpl) => ({
        value: tpl.id,
        label: tpl.label,
        badge: tpl.department,
      })),
    [templates]
  );

  const applyTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tpl = templates.find((item) => item.id === templateId);
    if (!tpl) return;
    onChange({
      title: tpl.title,
      department: tpl.department,
      jobDescription: tpl.jobDescription,
      qualifications: tpl.qualifications,
      responsibilities: tpl.responsibilities,
    });
    toast.success(`ดึงแม่แบบ "${tpl.label}" เรียบร้อยแล้ว`);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-xs font-semibold text-blue-800">
            เลือกจากแม่แบบ JD (Template)
          </label>
          <Link
            href="/admin/job-templates"
            className="text-[11px] font-semibold text-[#0052CC] hover:underline"
          >
            จัดการแม่แบบ JD →
          </Link>
        </div>
        <Select
          value={selectedTemplateId}
          onChange={applyTemplate}
          options={templateOptions}
          placeholder="เลือกแม่แบบตำแหน่งงาน (ไม่บังคับ)..."
          triggerClassName="bg-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          ชื่อตำแหน่งงาน <span className="text-rose-500">*</span>
        </label>
        <Input
          required
          value={values.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="เช่น IT PROJECT COORDINATOR/BA"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            แผนก
          </label>
          <Select
            value={values.department}
            onChange={(val) => onChange({ department: val as JobDepartment })}
            options={DEPARTMENT_OPTIONS}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            วันที่ประกาศ
          </label>
          <DatePicker
            value={values.postedDateIso}
            onChange={(val) => onChange({ postedDateIso: val })}
            placeholder="เลือกวันที่ประกาศ"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-1">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={values.isUrgent}
            onChange={(e) => onChange({ isUrgent: e.target.checked })}
            className="w-4 h-4 rounded border-slate-300 text-[#0066FF]"
          />
          <span>รับสมัครด่วน (แสดงในแท็บ ด่วน)</span>
        </label>

        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => onChange({ isActive: true })}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              values.isActive
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            เปิดรับสมัคร
          </button>
          <button
            type="button"
            onClick={() => onChange({ isActive: false })}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              !values.isActive
                ? "bg-slate-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            ปิดรับ (ได้คนแล้ว)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            เงินเดือน / ค่าตอบแทน
          </label>
          <Select
            value={isNegotiableSalary ? "negotiable" : "custom"}
            onChange={(mode) =>
              onChange({
                salary: mode === "negotiable" ? DEFAULT_SALARY : "",
              })
            }
            options={SALARY_MODE_OPTIONS}
          />
          {!isNegotiableSalary && (
            <div className="relative">
              <Input
                value={values.salary}
                onChange={(e) =>
                  onChange({ salary: formatSalaryCommas(e.target.value) })
                }
                placeholder="เช่น 25,000 - 35,000"
                className="pr-12"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                บาท
              </span>
            </div>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            สถานที่
          </label>
          <Input
            value={values.location}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder={DEFAULT_ORG_LOCATION}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            ลักษณะการสัมภาษณ์ / สถานที่สัมภาษณ์
          </label>
          <Select
            value={values.interviewType}
            onChange={(val) => onChange({ interviewType: val })}
            options={
              INTERVIEW_TYPE_OPTIONS.some((o) => o.value === values.interviewType) || !values.interviewType
                ? INTERVIEW_TYPE_OPTIONS
                : [{ value: values.interviewType, label: values.interviewType }, ...INTERVIEW_TYPE_OPTIONS]
            }
            placeholder="เลือกลักษณะการสัมภาษณ์..."
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            สถานที่ทำงาน
          </label>
          <Input
            value={values.workLocation}
            onChange={(e) => onChange({ workLocation: e.target.value })}
            placeholder={DEFAULT_ORG_LOCATION}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          รายละเอียดงาน (Job Description / JD)
        </label>
        <Textarea
          rows={3}
          value={values.jobDescription}
          onChange={(e) => onChange({ jobDescription: e.target.value })}
          placeholder="อธิบายภาพรวมของตำแหน่งงาน ลักษณะงานหลัก หรือขอบเขตความรับผิดชอบ..."
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          คุณสมบัติผู้สมัคร (ใส่ทีละบรรทัดได้)
        </label>
        <Textarea
          rows={3}
          value={values.qualifications}
          onChange={(e) => onChange({ qualifications: e.target.value })}
          placeholder="- วุฒิปริญญาตรี สาขาที่เกี่ยวข้อง&#10;- มีประสบการณ์ด้านการประสานงานหรือระบบโรงพยาบาล..."
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          หน้าที่ความรับผิดชอบ (ไม่บังคับ)
        </label>
        <Textarea
          rows={2}
          value={values.responsibilities}
          onChange={(e) => onChange({ responsibilities: e.target.value })}
          placeholder="- ประสานงานกับทีมพัฒนาและลูกค้าโรงพยาบาล..."
        />
      </div>
    </div>
  );
}

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [templates, setTemplates] = useState<JobTemplate[]>(JOB_TEMPLATES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PublicJob | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PublicJob | null>(null);

  const [editValues, setEditValues] = useState<JobFormValues>(() =>
    createEmptyJobDraft()
  );
  const [drafts, setDrafts] = useState<JobDraft[]>(() => [
    createEmptyJobDraft(),
  ]);

  const filterDeptOptions: SelectOption[] = useMemo(
    () => [
      { value: "all", label: `ทุกแผนก (${jobs.length})` },
      ...DEPARTMENT_OPTIONS,
    ],
    [jobs.length]
  );

  const filterStatusOptions: SelectOption[] = useMemo(() => {
    const activeCount = jobs.filter((j) => j.isActive).length;
    const closedCount = jobs.length - activeCount;
    return [
      { value: "all", label: `ทุกสถานะ (${jobs.length})` },
      { value: "active", label: `เปิดรับสมัคร (${activeCount})` },
      { value: "closed", label: `ปิดรับ (ได้คนแล้ว) (${closedCount})` },
    ];
  }, [jobs]);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/jobs", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "โหลดข้อมูลตำแหน่งงานไม่สำเร็จ");
      }
      setJobs(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "โหลดข้อมูลตำแหน่งงานไม่สำเร็จ"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
    fetch("/api/admin/job-templates", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          const active = json.data
            .filter((t: { isActive?: boolean }) => t.isActive !== false)
            .map((t: { templateId: number; templateKey?: string; label: string; title: string; department: JobDepartment; jobDescription?: string; qualifications?: string; responsibilities?: string }) => ({
              id: t.templateKey || String(t.templateId),
              label: t.label,
              title: t.title,
              department: t.department,
              jobDescription: t.jobDescription || "",
              qualifications: t.qualifications || "",
              responsibilities: t.responsibilities || "",
            }));
          if (active.length > 0) setTemplates(active);
        }
      })
      .catch(() => {
        // Fallback to static JOB_TEMPLATES
      });
  }, [loadJobs]);

  const filteredJobs = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("th");
    return jobs.filter((job) => {
      if (filterDept !== "all" && job.department !== filterDept) {
        return false;
      }
      if (filterStatus === "active" && !job.isActive) return false;
      if (filterStatus === "closed" && job.isActive) return false;
      if (!keyword) return true;
      return (
        job.title.toLocaleLowerCase("th").includes(keyword) ||
        job.department.toLocaleLowerCase("th").includes(keyword) ||
        job.jobDescription.toLocaleLowerCase("th").includes(keyword) ||
        job.qualifications.toLocaleLowerCase("th").includes(keyword)
      );
    });
  }, [jobs, search, filterDept, filterStatus]);

  const openCreate = () => {
    setEditing(null);
    setDrafts([createEmptyJobDraft()]);
    setModalOpen(true);
  };

  const openEdit = (job: PublicJob) => {
    setEditing(job);
    setEditValues({
      title: job.title,
      department: job.department,
      isUrgent: job.isUrgent,
      isActive: job.isActive,
      postedDateIso: toIsoDate(job.postedDate),
      salary:
        job.salary && job.salary !== DEFAULT_SALARY
          ? formatSalaryCommas(job.salary.replace(/\s*บาท\s*$/, "").trim())
          : DEFAULT_SALARY,
      location: job.location || DEFAULT_ORG_LOCATION,
      interviewType: job.interviewType || DEFAULT_ORG_LOCATION,
      workLocation: job.workLocation || DEFAULT_ORG_LOCATION,
      jobDescription: job.jobDescription || "",
      qualifications: job.qualifications || "",
      responsibilities: job.responsibilities || "",
    });
    setModalOpen(true);
  };

  const updateDraft = (key: number, patch: Partial<JobFormValues>) => {
    setDrafts((prev) =>
      prev.map((d) => (d.key === key ? { ...d, ...patch } : d))
    );
  };

  const addDraftRow = () => {
    setDrafts((prev) => [...prev, createEmptyJobDraft()]);
  };

  const removeDraftRow = (key: number) => {
    setDrafts((prev) =>
      prev.length > 1 ? prev.filter((d) => d.key !== key) : prev
    );
  };

  const formatSalaryForSave = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return DEFAULT_SALARY;
    if (trimmed === DEFAULT_SALARY || trimmed.endsWith("บาท")) return trimmed;
    return `${trimmed} บาท`;
  };

  const toApiPayload = (values: JobFormValues) => ({
    title: values.title.trim(),
    department: values.department,
    isUrgent: values.isUrgent,
    isActive: values.isActive,
    postedDate: toDisplayDate(values.postedDateIso),
    salary: formatSalaryForSave(values.salary),
    location: values.location.trim(),
    interviewType: values.interviewType.trim(),
    workLocation: values.workLocation.trim(),
    jobDescription: values.jobDescription.trim(),
    qualifications: values.qualifications.trim(),
    responsibilities: values.responsibilities.trim(),
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (editing) {
      if (!editValues.title.trim()) {
        toast.error("กรุณาระบุชื่อตำแหน่งงาน");
        return;
      }
    } else {
      const hasEmptyTitle = drafts.some((d) => !d.title.trim());
      if (hasEmptyTitle) {
        toast.error("กรุณาระบุชื่อตำแหน่งงานให้ครบทุกรายการ");
        return;
      }
    }

    setSaving(true);
    try {
      const payload = editing
        ? { jobId: editing.jobId, ...toApiPayload(editValues) }
        : { items: drafts.map(toApiPayload) };

      const response = await fetch("/api/admin/jobs", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "บันทึกข้อมูลตำแหน่งงานไม่สำเร็จ");
      }

      setJobs(result.data || []);
      setModalOpen(false);
      toast.success(
        editing
          ? "อัปเดตตำแหน่งงานเรียบร้อยแล้ว"
          : `เพิ่ม ${drafts.length} ตำแหน่งงานเรียบร้อยแล้ว`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "บันทึกข้อมูลตำแหน่งงานไม่สำเร็จ"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (job: PublicJob) => {
    try {
      const response = await fetch("/api/admin/jobs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job.jobId,
          isActive: !job.isActive,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "อัปเดตสถานะไม่สำเร็จ");
      }
      setJobs(result.data || []);
      toast.success(
        !job.isActive
          ? "เปิดรับสมัครตำแหน่งนี้แล้ว"
          : "เปลี่ยนสถานะเป็น ปิดรับ (ได้คนแล้ว) เรียบร้อย"
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "อัปเดตสถานะไม่สำเร็จ");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/jobs?id=${deleteTarget.jobId}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "ลบตำแหน่งงานไม่สำเร็จ");
      }
      setJobs(result.data || []);
      setDeleteTarget(null);
      toast.success("ลบตำแหน่งงานเรียบร้อยแล้ว");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ลบตำแหน่งงานไม่สำเร็จ");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <AdminLoadingState label="กำลังโหลดข้อมูลตำแหน่งงาน..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-[#0066FF]" />
            จัดการตำแหน่งงาน (Jobs)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            เพิ่ม แก้ไข หรือปิดรับสมัครตำแหน่งงานและระบุคุณสมบัติที่จะแสดงบนหน้า /jobs
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="bg-[#0066FF] hover:bg-blue-700 text-white rounded-xl h-10 px-4 gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มตำแหน่งงาน</span>
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 z-10" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อตำแหน่ง แผนก หรือคุณสมบัติ..."
            className="pl-10 rounded-xl"
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            value={filterDept}
            onChange={setFilterDept}
            options={filterDeptOptions}
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            value={filterStatus}
            onChange={setFilterStatus}
            options={filterStatusOptions}
          />
        </div>
      </div>

      {/* Job List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {filteredJobs.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-sm">
            ยังไม่มีตำแหน่งงานในระบบ กดปุ่ม &ldquo;เพิ่มตำแหน่งงาน&rdquo; เพื่อเริ่มต้น
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredJobs.map((job) => (
              <div
                key={job.jobId}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {job.isUrgent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
                        <Flame className="w-3 h-3" />
                        ด่วน
                      </span>
                    )}
                    <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#0066FF]">
                      {job.department}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(job)}
                      title="คลิกเพื่อสลับสถานะ เปิดรับสมัคร / ปิดรับ (ได้คนแล้ว)"
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors cursor-pointer ${
                        job.isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70"
                          : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70"
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {job.isActive ? "เปิดรับสมัคร" : "ปิดรับ (ได้คนแล้ว)"}
                    </button>
                    {job.postedDate && (
                      <span className="text-xs text-slate-400">
                        ประกาศ: {job.postedDate}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 truncate">
                    {job.title}
                  </h3>

                  {job.qualifications && (
                    <p className="text-xs text-slate-500 line-clamp-2">
                      คุณสมบัติ: {job.qualifications}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(job)}
                    title="แก้ไข"
                    aria-label={`แก้ไข ${job.title}`}
                    className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200/70 rounded-lg transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(job)}
                    title="ลบ"
                    aria-label={`ลบ ${job.title}`}
                    className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create (Multi-Row List) / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={
          editing
            ? "แก้ไขตำแหน่งงาน"
            : `เพิ่มตำแหน่งงานใหม่ (${drafts.length} รายการ)`
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setModalOpen(false)}
              className="rounded-xl"
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              form="job-modal-form"
              disabled={saving}
              className="bg-[#0066FF] hover:bg-blue-700 text-white rounded-xl gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {editing
                  ? "บันทึกการแก้ไข"
                  : `บันทึกทั้งหมด (${drafts.length} ตำแหน่ง)`}
              </span>
            </Button>
          </>
        }
      >
        <form id="job-modal-form" onSubmit={handleSubmit} className="space-y-4 text-sm">
          {editing ? (
            <JobFieldsForm
              values={editValues}
              onChange={(patch) =>
                setEditValues((prev) => ({ ...prev, ...patch }))
              }
              templates={templates}
            />
          ) : (
            <div className="space-y-4">
              {drafts.map((draft, index) => (
                <div
                  key={draft.key}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                    <span className="text-xs font-bold text-[#0066FF]">
                      ตำแหน่งที่ {index + 1}
                    </span>
                    {drafts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDraftRow(draft.key)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>ลบแถว</span>
                      </button>
                    )}
                  </div>

                  <JobFieldsForm
                    values={draft}
                    onChange={(patch) => updateDraft(draft.key, patch)}
                    templates={templates}
                  />
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                onClick={addDraftRow}
                className="w-full rounded-xl border-dashed border-blue-300 text-[#0066FF] hover:bg-blue-50/60 gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มตำแหน่งในรายการ</span>
              </Button>
            </div>
          )}
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="ยืนยันการลบตำแหน่งงาน"
        description="คุณต้องการลบประกาศรับสมัครงานนี้ใช่หรือไม่?"
        itemName={deleteTarget?.title}
        isLoading={deleting}
      />
    </div>
  );
}
