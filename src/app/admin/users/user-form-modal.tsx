"use client";

import React from "react";
import { Star, Upload, User, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectOption } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { PREFIX_TH_TO_EN, type UserItem } from "./user-constants";

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingId: number | string | null;
  saving: boolean;
  formData: UserItem;
  setFormData: React.Dispatch<React.SetStateAction<UserItem>>;
  onSubmit: (e: React.FormEvent) => void | Promise<void>;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  prefixThOptions: SelectOption[];
  prefixEnOptions: SelectOption[];
}

/** Add / edit form for one staff member, opened from the users admin page. */
export function UserFormModal({ isOpen, onClose, editingId, saving, formData, setFormData, onSubmit, onImageUpload, prefixThOptions, prefixEnOptions }: UserFormModalProps) {
  return (
      <Modal
        isOpen={isOpen}
        onClose={() => onClose()}
        title={editingId ? "แก้ไขข้อมูลบุคลากร" : "เพิ่มบุคลากรใหม่"}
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
              form="user-form"
              disabled={saving}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 h-10 text-sm font-semibold shadow-sm shadow-blue-600/20 cursor-pointer"
            >
              {saving ? "กำลังบันทึก..." : editingId ? "บันทึกการแก้ไข" : "เพิ่มบุคลากร"}
            </Button>
          </>
        }
      >
        <form id="user-form" onSubmit={onSubmit} className="space-y-4">
          {/* ส่วนที่ 1: ข้อมูลภาษาไทย */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-blue-600" />
              1. ข้อมูลภาษาไทย (Thai Information)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {/* คำนำหน้า TH */}
              <div className="sm:col-span-1">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  คำนำหน้า (TH)
                </label>
                <Select
                  value={formData.prefix_th}
                  onChange={(val) =>
                    setFormData((p) => ({
                      ...p,
                      prefix_th: val,
                      prefix_en: PREFIX_TH_TO_EN[val] ?? p.prefix_en,
                    }))
                  }
                  options={prefixThOptions}
                  placeholder="เลือกคำนำหน้า..."
                />
              </div>

              {/* ชื่อ TH */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ชื่อ (TH) <span className="text-red-500">*</span>
                </label>
                <Input
                  required
                  placeholder="เช่น สมชาย"
                  value={formData.first_name_th}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, first_name_th: e.target.value }))
                  }
                  className="bg-white"
                />
              </div>

              {/* นามสกุล TH */}
              <div className="sm:col-span-1">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  นามสกุล (TH) <span className="text-red-500">*</span>
                </label>
                <Input
                  required
                  placeholder="เช่น ใจดี"
                  value={formData.last_name_th}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, last_name_th: e.target.value }))
                  }
                  className="bg-white"
                />
              </div>
            </div>
          </div>

          {/* ส่วนที่ 2: ข้อมูลภาษาอังกฤษ */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              2. ข้อมูลภาษาอังกฤษ (English Information)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {/* คำนำหน้า EN */}
              <div className="sm:col-span-1">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  คำนำหน้า (EN)
                </label>
                <Select
                  value={formData.prefix_en}
                  onChange={(val) =>
                    setFormData((p) => ({ ...p, prefix_en: val }))
                  }
                  options={prefixEnOptions}
                  placeholder="Select..."
                />
              </div>

              {/* ชื่อ EN */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ชื่อ (EN)
                </label>
                <Input
                  placeholder="e.g. Somchai"
                  value={formData.first_name_en}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, first_name_en: e.target.value }))
                  }
                  className="bg-white"
                />
              </div>

              {/* นามสกุล EN */}
              <div className="sm:col-span-1">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  นามสกุล (EN)
                </label>
                <Input
                  placeholder="e.g. Jaidee"
                  value={formData.last_name_en}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, last_name_en: e.target.value }))
                  }
                  className="bg-white"
                />
              </div>
            </div>
          </div>

          {/* ส่วนที่ 3: ตำแหน่งและสังกัด */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ตำแหน่งงาน <span className="text-red-500">*</span>
              </label>
              <Input
                required
                placeholder="เช่น ผู้จัดการทั่วไป, เภสัชกรชำนาญการ, Managing Director"
                value={formData.position}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, position: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                แผนก / หน่วยงาน
              </label>
              <Input
                placeholder="เช่น ฝ่ายบริหาร, ฝ่ายสารสนเทศทางการแพทย์"
                value={formData.department}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, department: e.target.value }))
                }
              />
            </div>
          </div>

          {/* กำหนดการแสดงผลหน้าแรก */}
          <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-200/80">
            {/* Show on Home Checkbox */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-purple-950 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-purple-600 fill-purple-600" />
                  แสดงผลในการ์ดหน้าแรก (Leadership Team)
                </p>
                <p className="text-[11px] text-slate-500">
                  หากเปิดไว้ รายชื่อจะปรากฏในส่วน &ldquo;คณะผู้บริหาร&rdquo; บนหน้าแรก
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.show_on_home}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, show_on_home: e.target.checked }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>

          {/* ส่วนที่ 5: ข้อมูลติดต่อ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                อีเมล (Email)
              </label>
              <Input
                type="email"
                placeholder="name@topprovider.co.th"
                value={formData.email}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                เบอร์โทรศัพท์ (Phone)
              </label>
              <Input
                type="tel"
                placeholder="02-xxx-xxxx หรือ 08x-xxx-xxxx"
                value={formData.phone}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, phone: e.target.value }))
                }
              />
            </div>
          </div>

          {/* ส่วนที่ 6: รูปโปรไฟล์ */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              รูปภาพประจำตัว (Avatar)
            </label>
            <div className="flex items-center gap-4">
              {formData.avatar_url ? (
                <div className="relative group">
                  <img
                    src={formData.avatar_url}
                    alt="Preview"
                    className="w-16 h-16 rounded-full object-cover border border-slate-300 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, avatar_url: "" }))}
                    className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full p-1 text-xs hover:bg-red-700 shadow"
                    title="ลบรูป"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                  <User className="w-6 h-6" />
                </div>
              )}

              <div className="flex-1 space-y-1.5">
                <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  อัปโหลดรูปภาพ
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onImageUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-slate-400">
                  รองรับไฟล์ PNG, JPG หรือ WebP ขนาดไม่เกิน 2MB
                </p>
              </div>
            </div>
          </div>

          {/* ส่วนที่ 7: สถานะการใช้งาน */}
          <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-900">
                สถานะการปฏิบัติงาน (Active Status)
              </p>
              <p className="text-xs text-slate-400">
                หากปิดการใช้งาน รายชื่อนี้จะไม่แสดงผลในระบบ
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
        </form>
      </Modal>
  );
}
