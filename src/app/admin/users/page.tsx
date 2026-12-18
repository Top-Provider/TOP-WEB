"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Users, UserPlus, Search, Edit2, Trash2, CheckCircle2, Briefcase, Mail, Phone, Building, RefreshCw, Eye, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Select, SelectOption } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { AdminLoadingState } from "@/components/admin/admin-loading-state";
import { toast } from "@/components/ui/toast";
import { fetchRecords, saveRecord } from "@/lib/crud";
import { UserFormModal } from "./user-form-modal";

import {
  type UserItem,
  type JobOption,
  PREFIX_TH_OPTIONS,
  PREFIX_EN_OPTIONS,
  DEFAULT_JOB_OPTIONS,
  DEFAULT_FORM,
} from "./user-constants";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [jobOptions, setJobOptions] = useState<JobOption[]>(DEFAULT_JOB_OPTIONS);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [jobFilter, setJobFilter] = useState<string>("all");
  const [homeOnlyFilter, setHomeOnlyFilter] = useState<boolean>(false);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [formData, setFormData] = useState<UserItem>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | string | null>(null);
  const [viewUser, setViewUser] = useState<UserItem | null>(null);

  // โหลดข้อมูลบุคลากร และตัวเลือก job จาก database
  const loadData = async () => {
    setLoading(true);
    try {
      const [records, options] = await Promise.all([
        fetchRecords<UserItem>({
          table: "TB_USERS",
          orderBy: "sort_order",
          orderDir: "asc",
        }),
        fetchRecords<{ value: string; label: string; display_order?: number; option_type?: string; is_active?: boolean }>({
          table: "TBM_PROGRAM_OPTIONS",
          orderBy: "display_order",
          orderDir: "asc",
        }),
      ]);

      if (Array.isArray(records)) {
        setUsers(records);
      }
      if (Array.isArray(options) && options.length > 0) {
        const jobOpts = options.filter(
          (opt) => opt.option_type === "job" && opt.is_active !== false
        );
        if (jobOpts.length > 0) {
          setJobOptions(
            jobOpts.map((opt) => ({
              value: opt.value,
              label: opt.label || opt.value,
            }))
          );
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[Load Users Error]:", msg);
      toast.error(`ไม่สามารถโหลดข้อมูลบุคลากรได้: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter & Search
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // 1. Status Filter
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "active"
          ? u.is_active
          : !u.is_active;
      if (!matchesStatus) return false;

      // 2. Job Filter
      if (jobFilter !== "all" && (u.job_role || "").toLowerCase() !== jobFilter.toLowerCase()) {
        return false;
      }

      // 3. Home Only Filter
      if (homeOnlyFilter && !u.show_on_home) {
        return false;
      }

      // 4. Search Filter
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      const fullNameTh = `${u.prefix_th || ""} ${u.first_name_th || ""} ${u.last_name_th || ""}`.toLowerCase();
      const fullNameEn = `${u.prefix_en || ""} ${u.first_name_en || ""} ${u.last_name_en || ""}`.toLowerCase();
      const pos = (u.position || "").toLowerCase();
      const dept = (u.department || "").toLowerCase();
      const role = (u.job_role || "").toLowerCase();
      const badge = (u.badge || "").toLowerCase();
      const mail = (u.email || "").toLowerCase();
      const tel = (u.phone || "").toLowerCase();

      return (
        fullNameTh.includes(term) ||
        fullNameEn.includes(term) ||
        pos.includes(term) ||
        dept.includes(term) ||
        role.includes(term) ||
        badge.includes(term) ||
        mail.includes(term) ||
        tel.includes(term)
      );
    });
  }, [users, searchTerm, statusFilter, jobFilter, homeOnlyFilter]);

  // Memoized Select Options for Form & Filter
  const prefixThOptions: SelectOption[] = useMemo(() => {
    const list = PREFIX_TH_OPTIONS.map((p) => ({ value: p, label: p }));
    if (formData.prefix_th && !PREFIX_TH_OPTIONS.includes(formData.prefix_th)) {
      return [{ value: formData.prefix_th, label: formData.prefix_th }, ...list];
    }
    return list;
  }, [formData.prefix_th]);

  const prefixEnOptions: SelectOption[] = useMemo(() => {
    const list = PREFIX_EN_OPTIONS.map((p) => ({ value: p, label: p }));
    if (formData.prefix_en && !PREFIX_EN_OPTIONS.includes(formData.prefix_en)) {
      return [{ value: formData.prefix_en, label: formData.prefix_en }, ...list];
    }
    return list;
  }, [formData.prefix_en]);


  const jobFilterOptions: SelectOption[] = useMemo(() => {
    return [
      { value: "all", label: "ทุกประเภทงาน (All Jobs)" },
      ...jobOptions.map((opt) => ({
        value: opt.value,
        label: `${opt.value} - ${opt.label.split(" - ")[1] || opt.label}`,
      })),
    ];
  }, [jobOptions]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData(DEFAULT_FORM);
    setShowModal(true);
  };

  const handleOpenEdit = (user: UserItem) => {
    setEditingId(user.id || null);
    setFormData({
      prefix_th: user.prefix_th || "นาย",
      first_name_th: user.first_name_th || "",
      last_name_th: user.last_name_th || "",
      position: user.position || "",
      prefix_en: user.prefix_en || "Mr.",
      first_name_en: user.first_name_en || "",
      last_name_en: user.last_name_en || "",
      email: user.email || "",
      phone: user.phone || "",
      avatar_url: user.avatar_url || "",
      department: user.department || "",
      job_role: user.job_role || "",
      badge: user.badge || "",
      bio: user.bio || "",
      sort_order: user.sort_order ?? 0,
      show_on_home: Boolean(user.show_on_home),
      is_active: user.is_active ?? true,
    });
    setShowModal(true);
  };

  // Image Upload helper (แปลงเป็น Base64)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("ขนาดไฟล์รูปภาพต้องไม่เกิน 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setFormData((prev) => ({ ...prev, avatar_url: base64 }));
    };
    reader.readAsDataURL(file);
  };

  // เมื่อเลือก job_role: แนะนำ badge หรือเปิด show_on_home ให้อัตโนมัติหากเป็นผู้บริหาร

  // บันทึกข้อมูล
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.first_name_th.trim() || !formData.last_name_th.trim()) {
      toast.error("กรุณากรอกชื่อและนามสกุลภาษาไทย");
      return;
    }
    if (!formData.position.trim()) {
      toast.error("กรุณาระบุตำแหน่งงาน");
      return;
    }

    setSaving(true);
    try {
      const payloadData: Record<string, unknown> = {
        prefix_th: formData.prefix_th.trim(),
        first_name_th: formData.first_name_th.trim(),
        last_name_th: formData.last_name_th.trim(),
        position: formData.position.trim(),
        prefix_en: formData.prefix_en.trim(),
        first_name_en: formData.first_name_en.trim(),
        last_name_en: formData.last_name_en.trim(),
        email: formData.email?.trim() || null,
        phone: formData.phone?.trim() || null,
        avatar_url: formData.avatar_url || null,
        department: formData.department?.trim() || null,
        job_role: formData.job_role?.trim() || null,
        badge: formData.badge?.trim() || null,
        bio: formData.bio?.trim() || null,
        sort_order: Number(formData.sort_order) || 0,
        show_on_home: Boolean(formData.show_on_home),
        is_active: formData.is_active,
      };

      if (editingId) {
        await saveRecord({
          table: "TB_USERS",
          action: "update",
          id: editingId,
          data: payloadData,
        });
        toast.success("แก้ไขข้อมูลบุคลากรเรียบร้อยแล้ว");
      } else {
        await saveRecord({
          table: "TB_USERS",
          action: "insert",
          data: payloadData,
        });
        toast.success("เพิ่มข้อมูลบุคลากรใหม่เรียบร้อยแล้ว");
      }

      setShowModal(false);
      await loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`บันทึกไม่สำเร็จ: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  // สลับสถานะ Active
  const handleToggleStatus = async (user: UserItem) => {
    if (!user.id) return;
    try {
      await saveRecord({
        table: "TB_USERS",
        action: "update",
        id: user.id,
        data: { is_active: !user.is_active },
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_active: !u.is_active } : u))
      );
      toast.success(
        `เปลี่ยนสถานะเป็น ${!user.is_active ? "กำลังปฏิบัติงาน" : "ปิดการใช้งาน"} เรียบร้อย`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`ไม่สามารถเปลี่ยนสถานะได้: ${msg}`);
    }
  };

  // สลับการแสดงผลหน้าแรก (Quick toggle show_on_home)
  const handleToggleHome = async (user: UserItem) => {
    if (!user.id) return;
    const nextVal = !user.show_on_home;
    try {
      await saveRecord({
        table: "TB_USERS",
        action: "update",
        id: user.id,
        data: { show_on_home: nextVal },
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, show_on_home: nextVal } : u))
      );
      toast.success(
        nextVal
          ? "เปิดการแสดงผลในหน้าแรก (Leadership Team) เรียบร้อย"
          : "ปิดการแสดงผลในหน้าแรกเรียบร้อย"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`ไม่สามารถแก้ไขได้: ${msg}`);
    }
  };

  // ลบข้อมูล
  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    setSaving(true);
    try {
      await saveRecord({
        table: "TB_USERS",
        action: "delete",
        id: deleteConfirmId,
      });
      toast.success("ลบข้อมูลบุคลากรเรียบร้อยแล้ว");
      setDeleteConfirmId(null);
      await loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`ไม่สามารถลบข้อมูลได้: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const activeCount = users.filter((u) => u.is_active).length;
  const homeCount = users.filter((u) => u.show_on_home).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Users className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              จัดการข้อมูลบุคลากร
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            บันทึกรายชื่อบุคลากร คำนำหน้า ชื่อ-นามสกุล ตำแหน่ง บทบาท (Job Role) และกำหนดการแสดงผลในหน้าแรก
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={loading}
            className="rounded-xl gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            รีเฟรช
          </Button>

          <Button
            onClick={handleOpenAdd}
            className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white h-10 px-5 text-sm font-semibold shadow-sm shadow-blue-600/20 gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            เพิ่มบุคลากรใหม่
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              บุคลากรทั้งหมด
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{users.length} คน</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
            <Users className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">
              กำลังปฏิบัติงาน (Active)
            </p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{activeCount} คน</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-purple-600 uppercase tracking-wider">
              แสดงผลในหน้าแรก (Leadership)
            </p>
            <p className="text-2xl font-bold text-purple-700 mt-1">{homeCount} คน</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
            <Star className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="ค้นหาชื่อ, นามสกุล, ตำแหน่ง, บทบาท, อีเมล..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 rounded-xl text-sm"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Job Role Filter */}
          <div className="w-56">
            <Select
              value={jobFilter}
              onChange={(val) => setJobFilter(val)}
              options={jobFilterOptions}
              placeholder="ทุกประเภทงาน (All Jobs)"
            />
          </div>

          {/* Toggle Home Only */}
          <button
            type="button"
            onClick={() => setHomeOnlyFilter((prev) => !prev)}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 border ${
              homeOnlyFilter
                ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            เฉพาะหน้าแรก
          </button>

          {/* Status Buttons */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(["all", "active", "inactive"] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st === "all" ? "ทั้งหมด" : st === "active" ? "ใช้งาน" : "ปิด"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table List */}
      <Card className="border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 w-12 text-center">#</th>
                <th className="py-3.5 px-4">บุคลากร (TH / EN)</th>
                <th className="py-3.5 px-4">ตำแหน่ง / แผนก / บทบาท</th>
                <th className="py-3.5 px-4 text-center">หน้าแรก</th>
                <th className="py-3.5 px-4">ข้อมูลติดต่อ</th>
                <th className="py-3.5 px-4 text-center">สถานะ</th>
                <th className="py-3.5 px-4 text-right sticky right-0 z-10 bg-slate-50 border-l border-slate-200/70 whitespace-nowrap">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7}>
                    <AdminLoadingState label="กำลังโหลดข้อมูลบุคลากร..." />
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="w-8 h-8 text-slate-300" />
                      <p className="font-medium text-slate-600">ไม่พบข้อมูลบุคลากร</p>
                      <p className="text-xs text-slate-400">
                        {searchTerm || jobFilter !== "all" || homeOnlyFilter
                          ? "ลองเปลี่ยนเงื่อนไขค้นหา หรือกดรีเซ็ตตัวกรอง"
                          : "กดปุ่ม 'เพิ่มบุคลากรใหม่' เพื่อเริ่มต้นบันทึกข้อมูล"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user, idx) => {
                  const fullNameTh = `${user.prefix_th || ""} ${user.first_name_th} ${user.last_name_th}`.trim();
                  const fullNameEn = `${user.prefix_en || ""} ${user.first_name_en || ""} ${user.last_name_en || ""}`.trim();
                  const initials = (user.first_name_th || "U").charAt(0);

                  const isExec = [
                    "CEO",
                    "MD",
                    "CIO",
                    "CFO",
                    "CTO",
                    "COO",
                    "VP",
                  ].includes((user.job_role || "").toUpperCase());

                  return (
                    <tr
                      key={user.id || idx}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-center text-xs text-slate-400 font-mono">
                        {idx + 1}
                      </td>

                      {/* Name & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {user.avatar_url ? (
                            <img
                              src={user.avatar_url}
                              alt={fullNameTh}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center border border-blue-200 flex-shrink-0">
                              {initials}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-slate-900 leading-tight">
                              {fullNameTh}
                            </p>
                            {fullNameEn && (
                              <p className="text-xs text-slate-400 mt-0.5 font-normal">
                                {fullNameEn}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Position, Department & Job Role */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{user.position}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          {user.job_role && (
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-bold tracking-wide ${
                                isExec
                                  ? "bg-purple-100 text-purple-700 border border-purple-200"
                                  : "bg-blue-50 text-blue-700 border border-blue-200"
                              }`}
                            >
                              {user.job_role}
                            </span>
                          )}

                          {user.badge && (
                            <span className="text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              {user.badge}
                            </span>
                          )}

                          {user.department && (
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Building className="w-3 h-3 text-slate-300" />
                              {user.department}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Show on Home */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleHome(user)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            user.show_on_home
                              ? "bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100"
                              : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                          }`}
                          title="คลิกเพื่อสลับการแสดงผลในหน้าแรก"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              user.show_on_home
                                ? "fill-purple-500 text-purple-500"
                                : "text-slate-400"
                            }`}
                          />
                          {user.show_on_home ? "หน้าแรก" : "ไม่แสดง"}
                        </button>
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-4 text-xs text-slate-600 space-y-0.5">
                        {user.email ? (
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <a
                              href={`mailto:${user.email}`}
                              className="hover:text-blue-600 hover:underline"
                            >
                              {user.email}
                            </a>
                          </div>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                        {user.phone && (
                          <div className="flex items-center gap-1.5 text-slate-500">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{user.phone}</span>
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(user)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            user.is_active
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                          }`}
                          title="คลิกเพื่อสลับสถานะ"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              user.is_active ? "bg-emerald-500" : "bg-slate-400"
                            }`}
                          />
                          {user.is_active ? "ปฏิบัติงาน" : "ปิดใช้งาน"}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right sticky right-0 z-10 bg-white border-l border-slate-100">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewUser(user)}
                            className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200/70 rounded-lg transition-colors"
                            title="ดูข้อมูลแบบเต็ม"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(user)}
                            className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200/70 rounded-lg transition-colors"
                            title="แก้ไข"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(user.id || null)}
                            className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors"
                            title="ลบ"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ========================================================================= */}
      {/* Modal: Form Add / Edit */}
      {/* ========================================================================= */}
      <UserFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        editingId={editingId}
        saving={saving}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSave}
        onImageUpload={handleImageUpload}
        prefixThOptions={prefixThOptions}
        prefixEnOptions={prefixEnOptions}
      />


      {/* ========================================================================= */}
      {/* Modal: View Full Details */}
      {/* ========================================================================= */}
      {viewUser && (
        <Modal
          isOpen={!!viewUser}
          onClose={() => setViewUser(null)}
          title="รายละเอียดบุคลากร"
          footer={
            <Button
              variant="outline"
              onClick={() => setViewUser(null)}
              className="rounded-xl px-6 h-10 text-sm font-medium cursor-pointer"
            >
              ปิด
            </Button>
          }
          maxWidth="md"
        >
          <div className="py-4 space-y-4 text-center">
            {viewUser.avatar_url ? (
              <img
                src={viewUser.avatar_url}
                alt={viewUser.first_name_th}
                className="w-24 h-24 rounded-full mx-auto object-cover border-2 border-blue-500 shadow"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-100 text-blue-700 text-3xl font-bold flex items-center justify-center mx-auto border-2 border-blue-200">
                {(viewUser.first_name_th || "U").charAt(0)}
              </div>
            )}

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {`${viewUser.prefix_th || ""} ${viewUser.first_name_th} ${viewUser.last_name_th}`}
              </h2>
              {viewUser.first_name_en && (
                <p className="text-sm text-slate-500 mt-0.5">
                  {`${viewUser.prefix_en || ""} ${viewUser.first_name_en} ${viewUser.last_name_en || ""}`}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                {viewUser.position}
              </span>
              {viewUser.job_role && (
                <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-bold border border-purple-200">
                  {viewUser.job_role}
                </span>
              )}
              {viewUser.show_on_home && (
                <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-semibold border border-amber-200 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  แสดงหน้าแรก
                </span>
              )}
            </div>

            {viewUser.bio && (
              <div className="bg-slate-50 p-3.5 rounded-xl text-left border border-slate-200/80">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  ประวัติ / ความเชี่ยวชาญ
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">{viewUser.bio}</p>
              </div>
            )}

            <div className="bg-slate-50 p-4 rounded-xl text-left text-xs space-y-2 border border-slate-200/80">
              <div className="flex justify-between">
                <span className="text-slate-500">สังกัด / แผนก:</span>
                <span className="font-medium text-slate-800">{viewUser.department || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ป้ายกำกับ (Badge):</span>
                <span className="font-medium text-slate-800">{viewUser.badge || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ลำดับการแสดงผล:</span>
                <span className="font-medium text-slate-800 font-mono">{viewUser.sort_order ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">อีเมล:</span>
                <span className="font-medium text-slate-800">{viewUser.email || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">เบอร์โทรศัพท์:</span>
                <span className="font-medium text-slate-800">{viewUser.phone || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">สถานะ:</span>
                <span
                  className={`font-semibold ${
                    viewUser.is_active ? "text-emerald-600" : "text-slate-400"
                  }`}
                >
                  {viewUser.is_active ? "กำลังปฏิบัติงาน" : "ปิดการใช้งาน"}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ========================================================================= */}
      {/* Modal: Confirm Delete */}
      {/* ========================================================================= */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="ยืนยันการลบข้อมูลบุคลากร"
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
              disabled={saving}
              className="rounded-xl px-5 h-10 text-sm font-medium cursor-pointer"
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleDelete}
              disabled={saving}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 h-10 text-sm font-semibold shadow-sm shadow-rose-600/20 cursor-pointer"
            >
              {saving ? "กำลังลบ..." : "ยืนยันลบ"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 py-1">
          คุณต้องการลบข้อมูลบุคลากรนี้ออกจากฐานข้อมูลใช่หรือไม่?
          การดำเนินการนี้ไม่สามารถยกเลิกได้
        </p>
      </Modal>
    </div>
  );
}
