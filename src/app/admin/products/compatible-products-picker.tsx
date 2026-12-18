"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link as LinkIcon, Plus, Search, X } from "lucide-react";
import type { ProductFormState, ProductItem } from "./product-constants";

interface CompatibleProductsPickerProps {
  formData: ProductFormState;
  products: ProductItem[];
  filteredCompatProducts: ProductItem[];
  compatDropdownRef: React.RefObject<HTMLDivElement | null>;
  compatInput: string;
  setCompatInput: (value: string) => void;
  isCompatDropdownOpen: boolean;
  setIsCompatDropdownOpen: (open: boolean) => void;
  handleAddCompatible: (value: string) => void;
  handleRemoveCompatible: (item: string) => void;
}

export function CompatibleProductsPicker({ formData,
  products,
  filteredCompatProducts,
  compatDropdownRef,
  compatInput,
  setCompatInput,
  isCompatDropdownOpen,
  setIsCompatDropdownOpen,
  handleAddCompatible,
  handleRemoveCompatible,
 }: CompatibleProductsPickerProps) {
  return (
    <>
    {/* 9. ใช้กับ Product ตัวอื่นได้ไหม (list) */}
    <div className="space-y-3 pt-3 border-t border-slate-100">
      <div>
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <LinkIcon className="w-3.5 h-3.5 text-blue-600" />
          <span>ใช้กับ Product ตัวอื่นได้ไหม (Compatible Products)</span>
        </h4>
        <p className="text-[11px] text-slate-500 mt-0.5">
          {formData.product_type === "printer"
            ? "เลือกหมึกพิมพ์ที่เข้ากับรุ่นนี้ (เพิ่มได้หลายอัน หรือพิมพ์ระบุรุ่นเพิ่ม)"
            : "เลือกเครื่องพิมพ์ที่เข้ากับหมึกพิมพ์รุ่นนี้ (เพิ่มได้หลายอัน หรือพิมพ์ระบุรุ่นเพิ่ม)"}
        </p>
      </div>

      {/* Searchable Picker for Compatible Products */}
      <div className="relative z-40" ref={compatDropdownRef}>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder={
                formData.product_type === "printer"
                  ? "พิมพ์ค้นหาหมึกพิมพ์ (Supply) ในระบบ เช่น ชื่อ, รุ่น, SKU หรือพิมพ์ระบุเอง..."
                  : "พิมพ์ค้นหาเครื่องพิมพ์ (Printer) ในระบบ เช่น ชื่อ, รุ่น, SKU หรือพิมพ์ระบุเอง..."
              }
              value={compatInput}
              onChange={(e) => {
                setCompatInput(e.target.value);
                setIsCompatDropdownOpen(true);
              }}
              onFocus={() => setIsCompatDropdownOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (compatInput.trim()) {
                    handleAddCompatible(compatInput.trim());
                  }
                }
              }}
              className="pl-9.5 pr-8 h-10 text-xs rounded-xl"
            />
            {compatInput && (
              <button
                type="button"
                onClick={() => setCompatInput("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                title="ล้างข้อความ"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() => {
              if (compatInput.trim()) {
                handleAddCompatible(compatInput.trim());
              }
            }}
            disabled={!compatInput.trim()}
            className="h-10 px-4 text-xs rounded-xl shrink-0 cursor-pointer disabled:opacity-50"
          >
            + เพิ่ม
          </Button>
        </div>

        {/* Dropdown Popover */}
        {isCompatDropdownOpen && (
          <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl border border-slate-200/90 shadow-2xl z-50 max-h-72 overflow-y-auto divide-y divide-slate-100 animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="px-3.5 py-2 bg-slate-50/95 flex items-center justify-between text-[11px] text-slate-500 font-semibold sticky top-0 backdrop-blur-xs z-10 border-b border-slate-100">
              <span>
                {formData.product_type === "printer"
                  ? "รายการหมึกพิมพ์ (Supply) ในระบบ"
                  : "รายการเครื่องพิมพ์ (Printer) ในระบบ"}
                {" ("}
                {filteredCompatProducts.length} รายการ{")"}
              </span>
              <span className="text-[10px] text-slate-400">คลิกที่รายการเพื่อเพิ่มทันที</span>
            </div>

            {filteredCompatProducts.length > 0 ? (
              <div className="divide-y divide-slate-100/70">
                {filteredCompatProducts.map((p) => {
                  const itemLabel = p.name;
                  const isAdded =
                    formData.compatible_products.includes(itemLabel) ||
                    formData.compatible_products.includes(p.name);

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        if (!isAdded) {
                          handleAddCompatible(itemLabel);
                        }
                      }}
                      disabled={isAdded}
                      className={`w-full text-left px-3.5 py-2 flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${isAdded
                          ? "bg-slate-50/70 opacity-50 cursor-not-allowed"
                          : "hover:bg-blue-50/70"
                        }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-lg border border-slate-200 bg-white p-0.5 shrink-0 flex items-center justify-center overflow-hidden">
                          <img
                            src={p.cover_image_url || "/images/logo.png"}
                            alt={p.name}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = "/images/logo.png";
                            }}
                          />
                        </div>
                        <p className="font-medium text-slate-800 leading-snug line-clamp-2">
                          {p.name}
                        </p>
                      </div>

                      <span
                        className={`text-[11px] font-semibold shrink-0 ${isAdded ? "text-slate-400" : "text-blue-600"
                          }`}
                      >
                        {isAdded ? "เลือกแล้ว" : "+ เพิ่ม"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                ไม่พบข้อมูลสินค้าที่ตรงกับคำค้นหา
              </div>
            )}

            {/* Option to add custom text if user typed something */}
            {compatInput.trim() && (
              <div className="p-2 bg-slate-50 border-t border-slate-100 sticky bottom-0">
                <button
                  type="button"
                  onClick={() => handleAddCompatible(compatInput.trim())}
                  className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มข้อความ &ldquo;{compatInput.trim()}&rdquo; เป็นรุ่นที่ใช้ร่วมกัน</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Badges / Chips list */}
      {formData.compatible_products.length > 0 ? (
        <div className="flex flex-wrap gap-2 p-3 bg-slate-50/80 rounded-xl border border-slate-200/70">
          {formData.compatible_products.map((item, idx) => {
            const rawCP = item.trim().toLowerCase();
            const cleanCP = rawCP.replace(/\s*[\(\[][^\)\]]*[\)\]]/g, "").trim();
            const bracketMatches = Array.from(rawCP.matchAll(/[\(\[]([^\)\]]+)[\)\]]/g))
              .map((m) => m[1].trim().toLowerCase())
              .filter(Boolean);

            const matched = products.find((p) => {
              const pName = (p.name || "").trim().toLowerCase();
              const pSku = (p.sku || "").trim().toLowerCase();
              if (!pName && !pSku) return false;

              if (pName && (rawCP === pName || cleanCP === pName)) return true;
              if (pSku && (rawCP === pSku || cleanCP === pSku || bracketMatches.includes(pSku))) return true;
              if (pSku && pSku.length >= 3 && pSku !== "-" && rawCP.includes(pSku)) return true;
              if (pName && pName.length >= 3 && (rawCP.includes(pName) || (cleanCP.length >= 3 && pName.includes(cleanCP)))) return true;

              return false;
            });
            return (
              <span
                key={idx}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-white text-blue-800 border border-blue-200 shadow-2xs group"
              >
                <div className="w-6 h-6 rounded-md border border-slate-200 bg-white p-0.5 shrink-0 flex items-center justify-center overflow-hidden">
                  <img
                    src={
                      matched?.cover_image_url && matched.cover_image_url !== "/images/printer-product.png"
                        ? matched.cover_image_url
                        : "/images/logo.png"
                    }
                    alt={item}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/images/logo.png";
                    }}
                  />
                </div>
                <span className="leading-snug">{item}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveCompatible(item)}
                  className="text-slate-400 hover:text-rose-600 ml-1 transition-colors cursor-pointer"
                  title="ลบรายการนี้"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            );
          })}
        </div>
      ) : (
        <div className="text-[11px] text-slate-400 italic py-1">
          ยังไม่ได้ระบุสินค้าที่ใช้ร่วมกัน (สามารถเลือกจากรายการด้านบนหรือพิมพ์ระบุได้)
        </div>
      )}
    </div>
    </>
  );
}
