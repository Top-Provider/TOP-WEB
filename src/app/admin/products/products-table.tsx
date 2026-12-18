"use client";

import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AdminLoadingState } from "@/components/admin/admin-loading-state";
import { ChevronLeft, ChevronRight, Edit, FileText, Trash2 } from "lucide-react";
import type { ProductItem } from "./product-constants";

interface ProductsTableProps {
  isLoading: boolean;
  paginatedProducts: ProductItem[];
  safeCurrentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  onEdit: (product: ProductItem) => void;
  onDelete: (target: { id: number; name: string }) => void;
}

export function ProductsTable({
  isLoading,
  paginatedProducts,
  safeCurrentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  setCurrentPage,
  onEdit,
  onDelete,
}: ProductsTableProps) {
  return (
    <>
    {/* Products Table */}
    <Card className="rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3.5 px-4">รูปภาพ</th>
              <th className="py-3.5 px-4">ชื่อสินค้า & SKU</th>
              <th className="py-3.5 px-4">หมวดหมู่</th>
              <th className="py-3.5 px-4">ไฟล์เอกสาร</th>
              <th className="py-3.5 px-4">สถานะ</th>
              <th className="py-3.5 px-4 text-right sticky right-0 z-10 bg-slate-50 border-l border-slate-200/70 whitespace-nowrap">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {isLoading ? (
              <tr>
                <td colSpan={6}>
                  <AdminLoadingState label="กำลังโหลดข้อมูลสินค้า..." />
                </td>
              </tr>
            ) : paginatedProducts.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  ไม่พบข้อมูลสินค้า
                </td>
              </tr>
            ) : (
              paginatedProducts.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="relative w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                      <Image
                        src={
                          product.cover_image_url &&
                            product.cover_image_url !== "/images/printer-product.png"
                            ? product.cover_image_url
                            : "/images/logo.png"
                        }
                        alt={product.name}
                        fill
                        unoptimized
                        className="object-contain p-1"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900 text-sm">{product.name}</p>
                    <p className="text-slate-400 mt-0.5 text-xs">
                      {product.sku && product.sku !== "-" ? `SKU: ${product.sku}` : "ไม่มีรหัส"}
                      {" • "}
                      {product.brand && product.brand !== "-" ? `แบรนด์: ${product.brand}` : "ไม่ระบุแบรนด์"}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${product.product_type === "supply"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : product.product_type === "hardware"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : product.product_type === "network"
                                ? "bg-sky-50 text-sky-700 border-sky-200"
                                : "bg-indigo-50 text-indigo-700 border-indigo-200"
                          }`}
                      >
                        {product.product_type === "supply"
                          ? "Supply"
                          : product.product_type === "hardware"
                            ? "Hardware"
                            : product.product_type === "network"
                              ? "Network"
                              : "Printer"}
                      </span>
                      {product.sub_category && (
                        <span className="text-xs font-semibold text-slate-800">
                          {product.sub_category}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col gap-1">
                      {product.hasDatasheet && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-blue-600">
                          <FileText className="w-3 h-3" />
                          <span>Datasheet (EN)</span>
                        </span>
                      )}
                      {product.hasTor && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600">
                          <FileText className="w-3 h-3" />
                          <span>TOR (TH)</span>
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      เปิดแสดงผล
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right sticky right-0 z-10 bg-white border-l border-slate-100">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="bg-amber-50 text-amber-600 hover:bg-amber-100 hover:text-amber-700 border border-amber-200/70 rounded-lg"
                        onClick={() => onEdit(product)}
                        title="แก้ไข"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onDelete({ id: product.id, name: product.name })}
                        className="bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 border border-rose-200/70 rounded-lg"
                        title="ลบ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer (แสดงผลทีละ 10 รายการ) */}
      {!isLoading && totalItems > 0 && (
        <div className="py-3.5 px-4 sm:px-6 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <span>
              แสดง{" "}
              <strong className="font-semibold text-slate-800">
                {totalItems === 0 ? 0 : startIndex + 1}
              </strong>{" "}
              ถึง{" "}
              <strong className="font-semibold text-slate-800">{endIndex}</strong>{" "}
              จากทั้งหมด{" "}
              <strong className="font-semibold text-slate-800">{totalItems}</strong>{" "}
              รายการ (หน้าละ 10 รายการ)
            </span>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safeCurrentPage <= 1}
                className="h-8 px-2.5 rounded-lg text-xs font-medium border-slate-200 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white"
              >
                <ChevronLeft className="w-3.5 h-3.5 mr-0.5" />
                <span>ก่อนหน้า</span>
              </Button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => {
                    return (
                      p === 1 ||
                      p === totalPages ||
                      Math.abs(p - safeCurrentPage) <= 1
                    );
                  })
                  .reduce<(number | string)[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                      acc.push("...");
                    }
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    typeof item === "string" ? (
                      <span key={`ellipsis-${idx}`} className="px-1 text-slate-400">
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCurrentPage(item)}
                        className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer ${safeCurrentPage === item
                            ? "bg-[#0062FF] text-white shadow-xs shadow-blue-500/30"
                            : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                      >
                        {item}
                      </button>
                    )
                  )}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safeCurrentPage >= totalPages}
                className="h-8 px-2.5 rounded-lg text-xs font-medium border-slate-200 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white"
              >
                <span>ถัดไป</span>
                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
    </>
  );
}
