"use client";

import React from "react";
import { Calendar, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectOption } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { ImageUpload } from "@/components/ui/image-upload";
import { GalleryUpload } from "@/components/ui/gallery-upload";
import { VideoUpload } from "@/components/ui/video-upload";
import { Modal } from "@/components/ui/modal";
import type { ActivityItem } from "@/lib/activities";

interface ActivityFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingId: number | null;
  saving: boolean;
  formData: Omit<ActivityItem, "id">;
  setFormData: React.Dispatch<React.SetStateAction<Omit<ActivityItem, "id">>>;
  tagsInput: string;
  setTagsInput: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void | Promise<void>;
  categoryOptions: SelectOption[];
  customerOptions: SelectOption[];
}

/** Add / edit form for one company activity, opened from the activities admin page. */
export function ActivityFormModal({ isOpen, onClose, editingId, saving, formData, setFormData, tagsInput, setTagsInput, onSubmit, categoryOptions, customerOptions }: ActivityFormModalProps) {
  return (
      <Modal
        isOpen={isOpen}
        onClose={() => onClose()}
        title={editingId ? "แก้ไขข้อมูลกิจกรรม" : "เพิ่มกิจกรรมใหม่"}
        maxWidth="5xl"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => onClose()}
              disabled={saving}
              className="rounded-xl px-5 h-10 text-sm font-medium cursor-pointer"
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              form="activity-form"
              disabled={saving}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 h-10 text-sm font-semibold shadow-sm shadow-blue-600/20 cursor-pointer"
            >
              {saving ? "กำลังบันทึก..." : editingId ? "บันทึกการแก้ไข" : "เพิ่มกิจกรรม"}
            </Button>
          </>
        }
      >
        <form id="activity-form" onSubmit={onSubmit} className="space-y-4 py-2">
          {/* ข้อมูลพื้นฐาน */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              1. ข้อมูลกิจกรรม (Activity Information)
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ชื่อกิจกรรม (ภาษาไทย) <span className="text-red-500">*</span>
              </label>
              <Input
                required
                placeholder="เช่น TOP PROVIDER Annual Outing 2026 หรือ งานสัมมนาวิชาการ HealthTech"
                value={formData.title}
                onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                className="bg-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ชื่อกิจกรรม (ภาษาอังกฤษ)
              </label>
              <Input
                placeholder="e.g. Annual Outing & Team Building 2026"
                value={formData.title_en}
                onChange={(e) => setFormData((p) => ({ ...p, title_en: e.target.value }))}
                className="bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  หมวดหมู่กิจกรรม <span className="text-red-500">*</span>
                </label>
                <Select
                  value={formData.category}
                  onChange={(val) => setFormData((p) => ({ ...p, category: val }))}
                  options={categoryOptions}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  วันที่จัดกิจกรรม
                </label>
                <DatePicker
                  value={formData.event_date}
                  onChange={(val) => setFormData((p) => ({ ...p, event_date: val }))}
                  placeholder="เลือกวันที่จัดกิจกรรม..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ลำดับการแสดงผล (Sort Order)
                </label>
                <Input
                  type="number"
                  placeholder="0"
                  value={formData.sort_order}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))
                  }
                  className="bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ลูกค้า / โรงพยาบาล
              </label>
              <Select
                value={formData.customerId ? String(formData.customerId) : ""}
                onChange={(value) =>
                  setFormData((previous) => ({
                    ...previous,
                    customerId: value ? Number(value) : undefined,
                  }))
                }
                options={[{ value: "", label: "ไม่ระบุลูกค้า" }, ...customerOptions]}
                placeholder="เลือกลูกค้า..."
              />
              <p className="mt-1 text-[11px] text-slate-400">
                รายชื่อมาจากเมนู Master ลูกค้า
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                สถานที่จัดกิจกรรม (Location)
              </label>
              <Input
                placeholder="เช่น โรงแรมและรีสอร์ต อ่าวนาง จ.กระบี่, ศูนย์การประชุมแห่งชาติสิริกิติ์"
                value={formData.location}
                onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
                className="bg-white"
              />
            </div>
          </div>

          {/* รายละเอียดเนื้อหา */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                คำอธิบายย่อ (Short Description)
              </label>
              <Textarea
                rows={2}
                placeholder="สรุปไฮไลต์ของกิจกรรมสั้นๆ 1-2 บรรทัด สำหรับแสดงผลในการ์ดหน้ารวม..."
                value={formData.short_description}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, short_description: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                รายละเอียดเต็ม (Content / Story)
              </label>
              <Textarea
                rows={4}
                placeholder="รายละเอียดเรื่องราวกิจกรรม, บรรยากาศ, และผลลัพธ์ของกิจกรรม..."
                value={formData.content}
                onChange={(e) => setFormData((p) => ({ ...p, content: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ป้ายกำกับ (Tags) คั่นด้วยเครื่องหมายจุลภาค (,)
              </label>
              <Input
                placeholder="เช่น Team Building, Annual Outing, HealthTech, CSR"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="bg-white"
              />
            </div>
          </div>

          {/* รูปภาพหน้าปก (Cover Image) */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/80">
            <ImageUpload
              label="2. รูปภาพหน้าปกกิจกรรม (Cover Image)"
              description="คลิกเพื่อเลือกไฟล์ หรือลากรูปภาพมาวางที่นี่ (รองรับ JPG, PNG, WebP)"
              value={formData.cover_image_url || ""}
              onChange={(val) => setFormData((p) => ({ ...p, cover_image_url: val }))}
            />
          </div>

          {/* อัลบั้มรูปภาพกิจกรรม (Gallery Images) */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/80">
            <GalleryUpload
              label="3. อัลบั้มภาพกิจกรรม (Photo Gallery)"
              description="คลิกเพื่อเลือกไฟล์ หรือลากรูปภาพมาวางที่นี่ (เลือกได้หลายไฟล์พร้อมกัน)"
              images={formData.gallery_images || []}
              onChange={(imgs) => setFormData((p) => ({ ...p, gallery_images: imgs }))}
            />
          </div>

          {/* วิดีโอกิจกรรม (Video) */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/80">
            <VideoUpload
              label="4. วิดีโอกิจกรรม (Activity Video)"
              description="อัปโหลดไฟล์คลิป MP4, WebM (สูงสุด 50MB) หรือวางลิงก์ YouTube"
              value={formData.video_url || ""}
              onChange={(val) => setFormData((p) => ({ ...p, video_url: val }))}
            />
          </div>

          {/* สวิตช์เปิดใช้งาน & ปักหมุดไฮไลต์ */}
          <div className="pt-2 border-t border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  ปักหมุดกิจกรรมไฮไลต์ (Featured Activity)
                </p>
                <p className="text-[11px] text-slate-400">
                  แสดงเด่นที่ด้านบนสุดของหน้ากิจกรรม
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_featured}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, is_featured: e.target.checked }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  สถานะการแสดงผล (Active Status)
                </p>
                <p className="text-[11px] text-slate-400">
                  หากปิดการใช้งาน กิจกรรมนี้จะไม่ปรากฏบนหน้าเว็บไซต์
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, is_active: e.target.checked }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </form>
      </Modal>
  );
}
