"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { UploadCloud, X } from "lucide-react";
import type { ProductFormState } from "./product-constants";

interface GalleryEditorProps {
  formData: ProductFormState;
  newGalleryUrl: string;
  setNewGalleryUrl: (value: string) => void;
  handleAddGalleryImages: (files: FileList | null) => void;
  handleAddGalleryUrl: () => void;
  handleRemoveGalleryImage: (index: number) => void;
}

export function GalleryEditor({ formData,
  newGalleryUrl,
  setNewGalleryUrl,
  handleAddGalleryImages,
  handleAddGalleryUrl,
  handleRemoveGalleryImage,
 }: GalleryEditorProps) {
  return (
    <>
    {/* รูปภาพเพิ่มเติม (Gallery Images) */}
    <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-bold text-slate-800">
            รูปภาพเพิ่มเติม (เพิ่มกี่รูปก็ได้)
          </label>
          <p className="text-[11px] text-slate-500">
            อัปโหลดรูปภาพจากเครื่องหลายรูปพร้อมกัน หรือวาง URL รูปภาพ
          </p>
        </div>
        <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 shrink-0">
          {formData.gallery_images.length} รูปภาพ
        </span>
      </div>

      {/* Upload Controls */}
      <div className="flex flex-col sm:flex-row items-center gap-2.5">
        <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl border border-slate-300 shadow-2xs transition-colors shrink-0">
          <UploadCloud className="w-4 h-4 text-blue-600" />
          <span>เลือกรูปจากเครื่อง (หลายรูป)</span>
          <input
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => handleAddGalleryImages(e.target.files)}
          />
        </label>

        <div className="flex items-center gap-2 w-full">
          <Input
            type="text"
            placeholder="หรือวาง URL รูปภาพ..."
            value={newGalleryUrl}
            onChange={(e) => setNewGalleryUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddGalleryUrl();
              }
            }}
            className="h-9 text-xs rounded-xl bg-white"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAddGalleryUrl}
            className="h-9 text-xs rounded-xl shrink-0 bg-white hover:bg-blue-50 text-blue-700 border-blue-200 cursor-pointer"
          >
            + เพิ่ม URL
          </Button>
        </div>
      </div>

      {/* Gallery Thumbnails Grid */}
      {formData.gallery_images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-2">
          {formData.gallery_images.map((imgUrl, idx) => (
            <div
              key={idx}
              className="group relative aspect-square rounded-xl bg-white border border-slate-200 overflow-hidden shadow-2xs"
            >
              <Image
                src={imgUrl}
                alt={`Gallery ${idx + 1}`}
                fill
                unoptimized
                className="object-contain p-1"
              />
              <button
                type="button"
                onClick={() => handleRemoveGalleryImage(idx)}
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity hover:scale-110 shadow-xs cursor-pointer"
                title="ลบรูปภาพนี้"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
    </>
  );
}
