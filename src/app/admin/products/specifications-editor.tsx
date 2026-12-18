"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, ChevronUp, GripVertical, Layers, X } from "lucide-react";
import type { ProductFormState } from "./product-constants";

interface SpecificationsEditorProps {
  formData: ProductFormState;
  draggableIndex: number | null;
  setDraggableIndex: (index: number | null) => void;
  draggedSpecIndex: number | null;
  setDraggedSpecIndex: (index: number | null) => void;
  dragOverSpecIndex: number | null;
  setDragOverSpecIndex: (index: number | null) => void;
  handleAddSpecRow: () => void;
  handleRemoveSpecRow: (index: number) => void;
  handleSpecChange: (index: number, field: "label" | "value", val: string) => void;
  handleReorderSpec: (fromIndex: number, toIndex: number) => void;
  handleMoveSpec: (index: number, direction: "up" | "down") => void;
}

export function SpecificationsEditor({ formData,
  draggableIndex,
  setDraggableIndex,
  draggedSpecIndex,
  setDraggedSpecIndex,
  dragOverSpecIndex,
  setDragOverSpecIndex,
  handleAddSpecRow,
  handleRemoveSpecRow,
  handleSpecChange,
  handleReorderSpec,
  handleMoveSpec,
 }: SpecificationsEditorProps) {
  return (
    <>
    {/* 5. รายการสเปกสินค้า (list) */}
    <div className="space-y-3 pt-3 border-t border-slate-100">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-blue-600" />
          <span>รายการสเปกสินค้า (SPECIFICATIONS)</span>
        </h4>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleAddSpecRow}
          className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
        >
          + เพิ่มแถวสเปก
        </Button>
      </div>

      <div className="space-y-2 max-h-60 sm:max-h-72 overflow-y-auto pr-1">
        {formData.specifications.length === 0 ? (
          <div className="py-3 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <p className="text-xs text-slate-400">ยังไม่มีรายการสเปก</p>
          </div>
        ) : (
          formData.specifications.map((spec, index) => {
            const isDragging = draggedSpecIndex === index;
            const isDragOver = dragOverSpecIndex === index && draggedSpecIndex !== index;

            return (
              <div
                key={index}
                draggable={draggableIndex === index}
                onDragStart={(e) => {
                  setDraggedSpecIndex(index);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", String(index));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragOverSpecIndex !== index) {
                    setDragOverSpecIndex(index);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverSpecIndex === index) {
                    setDragOverSpecIndex(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedSpecIndex !== null && draggedSpecIndex !== index) {
                    handleReorderSpec(draggedSpecIndex, index);
                  }
                  setDraggedSpecIndex(null);
                  setDragOverSpecIndex(null);
                  setDraggableIndex(null);
                }}
                onDragEnd={() => {
                  setDraggedSpecIndex(null);
                  setDragOverSpecIndex(null);
                  setDraggableIndex(null);
                }}
                className={`group flex items-start gap-1.5 p-1.5 rounded-xl transition-all border ${isDragging
                    ? "opacity-35 bg-blue-50/70 border-dashed border-blue-400 scale-[0.98]"
                    : isDragOver
                      ? "bg-blue-50/90 border-blue-500 shadow-sm"
                      : "border-transparent hover:bg-slate-50/80 hover:border-slate-200/60"
                  }`}
              >
                {/* Drag Handle */}
                <div
                  onMouseDown={() => setDraggableIndex(index)}
                  onMouseUp={() => setDraggableIndex(null)}
                  onTouchStart={() => setDraggableIndex(index)}
                  onTouchEnd={() => setDraggableIndex(null)}
                  className="w-6 h-9 flex items-center justify-center text-slate-300 group-hover:text-slate-600 cursor-grab active:cursor-grabbing shrink-0 select-none touch-none rounded-lg hover:bg-slate-100 transition-colors mt-0.5"
                  title="คลิกค้างแล้วลากเพื่อย้ายลำดับ"
                >
                  <GripVertical className="w-4 h-4" />
                </div>

                <Input
                  type="text"
                  placeholder="หัวข้อ (เว้นว่างได้)"
                  value={spec.label}
                  onChange={(e) => handleSpecChange(index, "label", e.target.value)}
                  className="w-1/3 min-h-[36px] h-9 text-xs rounded-lg bg-white"
                />
                <Textarea
                  rows={spec.value.includes("\n") ? Math.min(6, Math.max(2, spec.value.split("\n").length)) : 1}
                  placeholder="ค่าสเปก หรือกด Enter เพื่อขึ้นบรรทัดใหม่..."
                  value={spec.value}
                  onChange={(e) => handleSpecChange(index, "value", e.target.value)}
                  className="flex-1 min-h-[36px] text-xs rounded-lg bg-white py-2 px-3 leading-snug resize-y"
                />

                {/* Quick Move Up/Down buttons */}
                <div className="flex items-center shrink-0 opacity-40 group-hover:opacity-100 transition-opacity mt-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => handleMoveSpec(index, "up")}
                    className="w-6 h-7 flex items-center justify-center text-slate-400 hover:text-blue-600 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-slate-100 rounded cursor-pointer"
                    title="ย้ายขึ้น"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === formData.specifications.length - 1}
                    onClick={() => handleMoveSpec(index, "down")}
                    className="w-6 h-7 flex items-center justify-center text-slate-400 hover:text-blue-600 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-slate-100 rounded cursor-pointer"
                    title="ย้ายลง"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleRemoveSpecRow(index)}
                  className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0 mt-0.5"
                  title="ลบแถวสเปกนี้"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            );
          })
        )}
      </div>
    </div>
    </>
  );
}
