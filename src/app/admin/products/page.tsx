"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { ImageUpload } from "@/components/ui/image-upload";
import { PdfUpload } from "@/components/ui/pdf-upload";
import { toast } from "@/components/ui/toast";
import { saveRecord, fetchRecords } from "@/lib/crud";
import { Plus, Search, FileText, Loader2, Sparkles, Image as ImageIcon, CheckCircle2, AlertCircle } from "lucide-react";

import {
  type ProductFormState,
  type ProductItem,
  defaultFormState,
  FILTER_CATEGORY_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  FILTER_TYPE_OPTIONS,
  SUB_CATEGORY_PRINTER_OPTIONS,
  SUB_CATEGORY_SUPPLY_OPTIONS,
  SUB_CATEGORY_HARDWARE_OPTIONS,
  SUB_CATEGORY_NETWORK_OPTIONS,
  DEFAULT_BRAND_OPTIONS,
  getFriendlyErrorMessage,
} from "./product-constants";
import { ProductsTable } from "./products-table";
import { SpecificationsEditor } from "./specifications-editor";
import { GalleryEditor } from "./gallery-editor";
import { CompatibleProductsPicker } from "./compatible-products-picker";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [statusModal, setStatusModal] = useState<{
    isOpen: boolean;
    type: "success" | "error";
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });
  const [formData, setFormData] = useState<ProductFormState>(defaultFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [compatInput, setCompatInput] = useState("");
  const [isCompatDropdownOpen, setIsCompatDropdownOpen] = useState(false);
  const compatDropdownRef = useRef<HTMLDivElement>(null);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [brandOptions, setBrandOptions] = useState(DEFAULT_BRAND_OPTIONS);
  const [isCustomBrand, setIsCustomBrand] = useState(false);
  const [printerCategoryOptions, setPrinterCategoryOptions] = useState(SUB_CATEGORY_PRINTER_OPTIONS);
  const [supplyCategoryOptions, setSupplyCategoryOptions] = useState(SUB_CATEGORY_SUPPLY_OPTIONS);
  const [hardwareCategoryOptions, setHardwareCategoryOptions] = useState(SUB_CATEGORY_HARDWARE_OPTIONS);
  const [networkCategoryOptions, setNetworkCategoryOptions] = useState(SUB_CATEGORY_NETWORK_OPTIONS);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [draggableIndex, setDraggableIndex] = useState<number | null>(null);
  const [draggedSpecIndex, setDraggedSpecIndex] = useState<number | null>(null);
  const [dragOverSpecIndex, setDragOverSpecIndex] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedType, selectedCategory]);

  // Click outside to close compatible products dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        compatDropdownRef.current &&
        !compatDropdownRef.current.contains(e.target as Node)
      ) {
        setIsCompatDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter compatible products list live by query (name, sku, brand, sub-category)
  const filteredCompatProducts = useMemo(() => {
    const defaultType = formData.product_type === "printer" ? "supply" : "printer";
    const q = compatInput.trim().toLowerCase();

    if (!q) {
      return products.filter((p) => p.product_type === defaultType);
    }

    return products.filter((p) => {
      const matchName = p.name?.toLowerCase().includes(q);
      const matchSku = p.sku && p.sku !== "-" && p.sku.toLowerCase().includes(q);
      const matchBrand = p.brand && p.brand !== "-" && p.brand.toLowerCase().includes(q);
      const matchSub = p.sub_category?.toLowerCase().includes(q);
      return matchName || matchSku || matchBrand || matchSub;
    });
  }, [products, formData.product_type, compatInput]);

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      errors.name = "กรุณากรอกชื่อสินค้า";
    }
    if (!formData.product_type?.trim()) {
      errors.product_type = "กรุณาเลือกประเภทสินค้า";
    }

    setFormErrors(errors);

    const errorKeys = Object.keys(errors);
    if (errorKeys.length > 0) {
      const firstKey = errorKeys[0];
      const elementMap: Record<string, string> = {
        name: "product-name-input",
        product_type: "product-type-select",
      };

      const targetId = elementMap[firstKey];
      if (targetId) {
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            const focusable =
              el.tagName === "INPUT" || el.tagName === "TEXTAREA"
                ? el
                : el.querySelector("input, select, button");
            if (focusable && "focus" in focusable) {
              (focusable as HTMLElement).focus();
            } else {
              el.focus();
            }
          }
        }, 150);
      }

      toast.warning(errors[firstKey], "กรุณากรอกข้อมูลที่จำเป็น");
      return false;
    }

    return true;
  };

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      type ProductRecord = {
        id: number;
        name: string;
        sku: string;
        category_id: string;
        sub_category: string;
        brand: string;
        product_type: string;
        cover_image_url: string;
        gallery_images?: string[];
        compatible_products?: string[];
        bullet_points?: string[];
        datasheet_en_url: string;
        tor_th_url: string;
        short_description?: string;
        full_description?: string;
        specifications?: { label: string; value: string }[];
        is_active: boolean;
      };

      // ดึงจากตารางรวม TB_PRODUCTS
      const records = await fetchRecords<ProductRecord>({
        table: "TB_PRODUCTS",
        orderBy: "id",
        orderDir: "desc",
        select: "id,name,sku,category_id,sub_category,brand,product_type,cover_image_url,compatible_products,bullet_points,datasheet_en_url,tor_th_url,is_active",
      }).catch(() => []);

      if (records && Array.isArray(records)) {
        setProducts(
          records.map((r) => ({
            id: r.id,
            name: r.name,
            sku: r.sku,
            category_id: r.category_id,
            sub_category: r.sub_category,
            brand: r.brand,
            product_type: r.product_type || "printer",
            cover_image_url: r.cover_image_url || "/images/logo.png",
            gallery_images: r.gallery_images || [],
            compatible_products: (r.compatible_products && r.compatible_products.length > 0) ? r.compatible_products : (r.bullet_points || []),
            short_description: r.short_description || "",
            full_description: r.full_description || "",
            specifications: r.specifications || [],
            datasheet_en_url: r.datasheet_en_url || "",
            tor_th_url: r.tor_th_url || "",
            hasDatasheet: Boolean(r.datasheet_en_url),
            hasTor: Boolean(r.tor_th_url),
            is_active: r.is_active ?? true,
          }))
        );
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.log("Could not load from API:", err);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadBrandOptions = async () => {
    try {
      const res = await fetch("/api/admin/brands");
      const json = await res.json();
      if (json && json.success && Array.isArray(json.brands) && json.brands.length > 0) {
        const hasNone = json.brands.some((b: { value: string }) => b.value === "");
        const formatted = hasNone
          ? json.brands
          : [{ value: "", label: "-- ไม่ระบุแบรนด์ (None / Generic) --" }, ...json.brands];
        setBrandOptions(formatted);
      }
    } catch (err) {
      console.log("Could not load brand options from API:", err);
    }
  };

  const loadProgramOptions = async () => {
    try {
      const res = await fetch("/api/admin/program-options");
      const json = await res.json();
      if (json && json.success) {
        if (Array.isArray(json.printerCategories) && json.printerCategories.length > 0) {
          setPrinterCategoryOptions([
            ...json.printerCategories,
            { value: "Other", label: "อื่นๆ (กำหนดเอง)" },
          ]);
        }
        if (Array.isArray(json.supplyCategories) && json.supplyCategories.length > 0) {
          setSupplyCategoryOptions([
            ...json.supplyCategories,
            { value: "Other", label: "อื่นๆ (กำหนดเอง)" },
          ]);
        }
        if (Array.isArray(json.hardwareCategories) && json.hardwareCategories.length > 0) {
          setHardwareCategoryOptions([
            ...json.hardwareCategories,
            { value: "Other", label: "อื่นๆ (กำหนดเอง)" },
          ]);
        }
        if (Array.isArray(json.networkCategories) && json.networkCategories.length > 0) {
          setNetworkCategoryOptions([
            ...json.networkCategories,
            { value: "Other", label: "อื่นๆ (กำหนดเอง)" },
          ]);
        }
      }
    } catch (err) {
      console.log("Could not load program options from API:", err);
    }
  };

  useEffect(() => {
    Promise.all([
      loadProducts(),
      loadBrandOptions(),
      loadProgramOptions(),
    ]);
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setIsCustomBrand(false);
    setFormData(defaultFormState);
    setCompatInput("");
    setIsCompatDropdownOpen(false);
    setNewGalleryUrl("");
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleAddCompatible = (valueToAdd: string) => {
    const trimmed = valueToAdd.trim();
    if (!trimmed) return;
    if (!formData.compatible_products.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        compatible_products: [...prev.compatible_products, trimmed],
      }));
    }
    setCompatInput("");
    setIsCompatDropdownOpen(false);
  };

  const handleRemoveCompatible = (itemToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      compatible_products: prev.compatible_products.filter((item) => item !== itemToRemove),
    }));
  };

  const handleAddGalleryImages = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setFormData((prev) => ({
            ...prev,
            gallery_images: [...prev.gallery_images, e.target?.result as string],
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddGalleryUrl = () => {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed) return;
    setFormData((prev) => ({
      ...prev,
      gallery_images: [...prev.gallery_images, trimmed],
    }));
    setNewGalleryUrl("");
  };

  const handleRemoveGalleryImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images.filter((_, i) => i !== index),
    }));
  };

  const handleAddSpecRow = () => {
    setFormData({
      ...formData,
      specifications: [...formData.specifications, { label: "", value: "" }],
    });
  };

  const handleRemoveSpecRow = (index: number) => {
    setFormData({
      ...formData,
      specifications: formData.specifications.filter((_, i) => i !== index),
    });
  };

  const handleSpecChange = (index: number, field: "label" | "value", val: string) => {
    const updated = [...formData.specifications];
    updated[index][field] = val;
    setFormData({ ...formData, specifications: updated });
  };

  const handleReorderSpec = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    setFormData((prev) => {
      const updated = [...prev.specifications];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      return { ...prev, specifications: updated };
    });
  };

  const handleMoveSpec = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= formData.specifications.length) return;
    handleReorderSpec(index, targetIndex);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!validateForm()) {
      setStatusModal({
        isOpen: true,
        type: "error",
        title: "ข้อมูลไม่ครบถ้วน",
        message: "กรุณาระบุข้อมูลที่จำเป็น (*) เช่น ชื่อสินค้า และประเภทสินค้า ให้ครบถ้วน",
      });
      return;
    }

    setIsSaving(true);

    try {
      const trimmedSku = formData.sku?.trim() || "";
      const trimmedBrand = formData.brand?.trim() || "";
      const rawSlug = trimmedSku || formData.name;
      const cleanSlug = rawSlug
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
      const slug = cleanSlug || `product-${Date.now()}`;

      const payload = {
        name: formData.name.trim(),
        sku: trimmedSku,
        slug: slug,
        category_id:
          formData.product_type === "network"
            ? "Network"
            : formData.category_id || "Printing",
        sub_category: formData.sub_category,
        brand: trimmedBrand,
        product_type: formData.product_type || "printer",
        short_description: formData.short_description || formData.full_description?.slice(0, 150) || "",
        full_description: formData.full_description,
        specifications: formData.specifications.filter((s) => s.label.trim() || s.value.trim()),
        bullet_points: formData.compatible_products || [],
        cover_image_url: formData.cover_image_url || "/images/logo.png",
        gallery_images: formData.gallery_images,
        compatible_products: formData.compatible_products,
        datasheet_en_url: formData.datasheet_en_url,
        tor_th_url: formData.tor_th_url,
        is_active: formData.is_active,
      };

      // บันทึกผ่านตารางรวม TB_PRODUCTS
      await saveRecord({
        table: "TB_PRODUCTS",
        action: editingId ? "update" : "insert",
        id: editingId || undefined,
        data: payload,
      });

      await loadProducts();
      setIsModalOpen(false);
      setStatusModal({
        isOpen: true,
        type: "success",
        title: "บันทึกข้อมูลสำเร็จ",
        message: editingId
          ? `อัปเดตข้อมูลสินค้า "${formData.name}" เรียบร้อยแล้ว`
          : `เพิ่มสินค้าใหม่ "${formData.name}" ลงในระบบเรียบร้อยแล้ว`,
      });
    } catch (err: unknown) {
      setStatusModal({
        isOpen: true,
        type: "error",
        title: "บันทึกข้อมูลไม่สำเร็จ",
        message: getFriendlyErrorMessage(err, "เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง"),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setIsDeleting(true);
      await saveRecord({
        table: "TB_PRODUCTS",
        action: "delete",
        id: deleteTarget.id,
      });
      await loadProducts();
      setStatusModal({
        isOpen: true,
        type: "success",
        title: "ลบสินค้าสำเร็จ",
        message: `ลบสินค้า "${deleteTarget.name}" ออกจากระบบเรียบร้อยแล้ว`,
      });
      setDeleteTarget(null);
    } catch (err: unknown) {
      setStatusModal({
        isOpen: true,
        type: "error",
        title: "ลบสินค้าไม่สำเร็จ",
        message: getFriendlyErrorMessage(err, "เกิดข้อผิดพลาดในการลบสินค้า"),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      selectedCategory === "all" || p.category_id === selectedCategory;
    const matchesType =
      selectedType === "all" || p.product_type === selectedType;
    return matchesSearch && matchesCat && matchesType;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedProducts = filtered.slice(startIndex, endIndex);

  const handleOpenEdit = async (product: ProductItem) => {
    setEditingId(product.id);
    const isCustom = !!product.brand && product.brand !== "-" && !brandOptions.some(o => o.value === product.brand && o.value !== "Other");
    setIsCustomBrand(isCustom);
    setFormData({
      ...defaultFormState,
      name: product.name,
      sku: product.sku === "-" ? "" : (product.sku || ""),
      category_id: product.category_id,
      sub_category: product.sub_category,
      brand: product.brand === "-" ? "" : (product.brand || ""),
      product_type: product.product_type || "printer",
      short_description: product.short_description || "",
      full_description: product.full_description || "",
      specifications: product.specifications || [],
      cover_image_url: product.cover_image_url,
      gallery_images: product.gallery_images || [],
      compatible_products: product.compatible_products || [],
      datasheet_en_url: product.datasheet_en_url || "",
      tor_th_url: product.tor_th_url || "",
    });
    setCompatInput("");
    setNewGalleryUrl("");
    setFormErrors({});
    setIsModalOpen(true);

    // โหลดรายละเอียดเต็มเฉพาะตอนกดแก้ไข (On-demand)
    try {
      const fullItems = await fetchRecords<Record<string, unknown>>({
        table: "TB_PRODUCTS",
        id: product.id,
      });
      if (fullItems && fullItems[0]) {
        const fi = fullItems[0];
        setFormData((prev) => ({
          ...prev,
          short_description: typeof fi.short_description === "string" ? fi.short_description : "",
          full_description: typeof fi.full_description === "string" ? fi.full_description : "",
          specifications: Array.isArray(fi.specifications) ? (fi.specifications as { label: string; value: string }[]) : [],
          gallery_images: Array.isArray(fi.gallery_images) ? (fi.gallery_images as string[]) : [],
          cover_image_url: typeof fi.cover_image_url === "string" && fi.cover_image_url ? fi.cover_image_url : prev.cover_image_url,
        }));
      }
    } catch (e) {
      console.log("Could not fetch full details:", e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            จัดการ Master สินค้า
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            รายการสินค้า, เครื่องพิมพ์, หมึกพิมพ์, สเปกสินค้า, และไฟล์เอกสาร Datasheet / TOR
          </p>
        </div>

        <Button
          onClick={handleOpenAdd}
          className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white h-10 px-5 text-sm font-semibold shadow-sm shadow-blue-600/20 gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มสินค้าใหม่</span>
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs relative z-30 overflow-visible">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            placeholder="ค้นหาชื่อสินค้า, SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs rounded-xl"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
          <div className="w-full sm:w-52">
            <Select
              value={selectedType}
              onChange={(val) => setSelectedType(val)}
              options={FILTER_TYPE_OPTIONS}
            />
          </div>
          <div className="w-full sm:w-52">
            <Select
              value={selectedCategory}
              onChange={(val) => setSelectedCategory(val)}
              options={FILTER_CATEGORY_OPTIONS}
            />
          </div>
        </div>
      </Card>

      <ProductsTable
        isLoading={isLoading}
        paginatedProducts={paginatedProducts}
        safeCurrentPage={safeCurrentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        setCurrentPage={setCurrentPage}
        onEdit={handleOpenEdit}
        onDelete={setDeleteTarget}
      />

      {/* ========================================================================= */}
      {/* POPUP MODAL: ฟอร์มเพิ่ม / แก้ไขสินค้า Master Product                        */}
      {/* ========================================================================= */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? "แก้ไขข้อมูลสินค้า" : "เพิ่มสินค้าใหม่ (Master Product)"}
        description="กรอกข้อมูลสเปก รูปภาพ และลิงก์ดาวน์โหลด Datasheet / TOR"
        maxWidth="5xl"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={isSaving}
              className="rounded-xl px-5 h-10 text-sm font-medium cursor-pointer"
            >
              ยกเลิก
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSaving}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 h-10 text-sm font-semibold shadow-sm shadow-blue-600/20 cursor-pointer flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <span>บันทึกข้อมูลสินค้า</span>
              )}
            </Button>
          </>
        }
      >
        <form
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
            // ป้องกันการเผลอกด Enter ขณะพิมพ์แล้วฟอร์มส่งข้อมูลหรือเด้งปิดอัตโนมัติ
            if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
              e.preventDefault();
            }
          }}
          noValidate
          className="space-y-6"
        >
          {/* ข้อมูลพื้นฐาน */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ข้อมูลทั่วไป (General Info)</span>
            </h4>

            {/* 1. ชื่อสินค้า & 2. รหัสสินค้า */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ชื่อสินค้า <span className="text-rose-500 font-bold">*</span>
                </label>
                <Input
                  id="product-name-input"
                  type="text"
                  required
                  placeholder="เช่น Canon LBP-654CX"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: "" }));
                  }}
                  className={`h-10 text-xs sm:text-sm rounded-xl transition-all ${formErrors.name ? "border-rose-500 ring-2 ring-rose-200 bg-rose-50/30" : ""
                    }`}
                />
                {formErrors.name && (
                  <p className="text-[11px] text-rose-500 font-medium mt-1">
                    {formErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>รหัสสินค้า (SKU / Model)</span>
                  <span className="text-slate-400 font-normal text-[11px]">ไม่บังคับ</span>
                </label>
                <Input
                  id="product-sku-input"
                  type="text"
                  placeholder="เช่น LBP-654CX หรือเว้นว่างได้"
                  value={formData.sku}
                  onChange={(e) => {
                    setFormData({ ...formData, sku: e.target.value });
                    if (formErrors.sku) setFormErrors((prev) => ({ ...prev, sku: "" }));
                  }}
                  className="h-10 text-xs sm:text-sm rounded-xl font-mono transition-all"
                />
              </div>
            </div>

            {/* 3. ประเภท (select) & 4. แบรนด์ (select) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ประเภท <span className="text-rose-500 font-bold">*</span>
                </label>
                <Select
                  id="product-type-select"
                  value={formData.product_type}
                  onChange={(val) => {
                    setFormData((prev) => {
                      let nextSub = prev.sub_category;
                      if (val === "hardware" && !SUB_CATEGORY_HARDWARE_OPTIONS.some((o) => o.value === prev.sub_category)) {
                        nextSub = "Handheld Barcode Scanner";
                      } else if (val === "network" && !SUB_CATEGORY_NETWORK_OPTIONS.some((o) => o.value === prev.sub_category)) {
                        nextSub = "Server";
                      } else if (val === "supply" && !SUB_CATEGORY_SUPPLY_OPTIONS.some((o) => o.value === prev.sub_category)) {
                        nextSub = "Toner";
                      } else if (val === "printer" && !SUB_CATEGORY_PRINTER_OPTIONS.some((o) => o.value === prev.sub_category)) {
                        nextSub = "Color Laser Printer";
                      }
                      return {
                        ...prev,
                        product_type: val,
                        sub_category: nextSub,
                      };
                    });
                    if (formErrors.product_type) setFormErrors((prev) => ({ ...prev, product_type: "" }));
                  }}
                  options={PRODUCT_TYPE_OPTIONS}
                  className={formErrors.product_type ? "ring-2 ring-rose-300 rounded-xl" : ""}
                />
                {formErrors.product_type && (
                  <p className="text-[11px] text-rose-500 font-medium mt-1">
                    {formErrors.product_type}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>แบรนด์</span>
                  <span className="text-slate-400 font-normal text-[11px]">ไม่บังคับ</span>
                </label>
                <Select
                  id="product-brand-input"
                  value={
                    isCustomBrand
                      ? "Other"
                      : brandOptions.some((o) => o.value === formData.brand)
                        ? formData.brand
                        : formData.brand
                          ? "Other"
                          : ""
                  }
                  onChange={(val) => {
                    if (val === "Other") {
                      setIsCustomBrand(true);
                      setFormData({ ...formData, brand: "" });
                    } else {
                      setIsCustomBrand(false);
                      setFormData({ ...formData, brand: val });
                    }
                  }}
                  options={brandOptions}
                />
                {(isCustomBrand ||
                  (formData.brand !== "" &&
                    !brandOptions.some((o) => o.value === formData.brand && o.value !== "Other"))) && (
                    <Input
                      type="text"
                      placeholder="พิมพ์ระบุชื่อแบรนด์..."
                      value={formData.brand}
                      onChange={(e) => {
                        setFormData({ ...formData, brand: e.target.value });
                      }}
                      className="h-8 text-xs rounded-xl mt-1.5"
                    />
                  )}
              </div>
            </div>

            {/* หมวดหมู่ย่อย (Sub-Category) */}
            <div className="pt-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                หมวดหมู่ย่อย (Sub-Category)
              </label>
              {(() => {
                const subOptions =
                  formData.product_type === "supply"
                    ? supplyCategoryOptions
                    : formData.product_type === "hardware"
                      ? hardwareCategoryOptions
                      : formData.product_type === "network"
                        ? networkCategoryOptions
                        : printerCategoryOptions;
                const isPreset = subOptions.some((o) => o.value === formData.sub_category);
                return (
                  <div className="space-y-1.5">
                    <Select
                      value={isPreset ? formData.sub_category : "Other"}
                      onChange={(val) => {
                        if (val === "Other") {
                          setFormData({ ...formData, sub_category: "" });
                        } else {
                          setFormData({ ...formData, sub_category: val });
                        }
                      }}
                      options={subOptions}
                    />
                    {(!isPreset || formData.sub_category === "") && (
                      <Input
                        type="text"
                        placeholder="พิมพ์ระบุหมวดหมู่ย่อย..."
                        value={formData.sub_category}
                        onChange={(e) => setFormData({ ...formData, sub_category: e.target.value })}
                        className="h-8 text-xs rounded-xl"
                      />
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

          <SpecificationsEditor
            formData={formData}
            draggableIndex={draggableIndex}
            setDraggableIndex={setDraggableIndex}
            draggedSpecIndex={draggedSpecIndex}
            setDraggedSpecIndex={setDraggedSpecIndex}
            dragOverSpecIndex={dragOverSpecIndex}
            setDragOverSpecIndex={setDragOverSpecIndex}
            handleAddSpecRow={handleAddSpecRow}
            handleRemoveSpecRow={handleRemoveSpecRow}
            handleSpecChange={handleSpecChange}
            handleReorderSpec={handleReorderSpec}
            handleMoveSpec={handleMoveSpec}
          />

          {/* 6. รูปภาพ (เพิ่มกี่รูปก็ได้) */}
          <div className="space-y-4 pt-3 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
              <span>รูปภาพ (เพิ่มกี่รูปก็ได้)</span>
            </h4>

            {/* รูปภาพหลัก (Cover Image) */}
            <ImageUpload
              value={formData.cover_image_url}
              onChange={(val) => setFormData({ ...formData, cover_image_url: val })}
              label="รูปภาพหลัก (Cover Image)"
              description="เลือกไฟล์จากเครื่อง (PNG, JPG, WebP) หรือใส่ URL"
            />

            <GalleryEditor
              formData={formData}
              newGalleryUrl={newGalleryUrl}
              setNewGalleryUrl={setNewGalleryUrl}
              handleAddGalleryImages={handleAddGalleryImages}
              handleAddGalleryUrl={handleAddGalleryUrl}
              handleRemoveGalleryImage={handleRemoveGalleryImage}
            />
          </div>

          {/* 7. เอกสาร Datasheet (EN) เพิ่มไฟล์ & 8. เอกสารคุณสมบัติเฉพาะ TOR (TH) เพิ่มไฟล์ */}
          <div className="space-y-4 pt-3 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-emerald-600" />
              <span>เอกสารดาวน์โหลด (PDF)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <PdfUpload
                value={formData.datasheet_en_url}
                onChange={(val) => setFormData({ ...formData, datasheet_en_url: val })}
                label="เอกสาร Datasheet (EN)"
                description="คลิกเลือกไฟล์ PDF หรือลากไฟล์มาวาง"
              />

              <PdfUpload
                value={formData.tor_th_url}
                onChange={(val) => setFormData({ ...formData, tor_th_url: val })}
                label="เอกสารคุณสมบัติเฉพาะ TOR (TH)"
                description="คลิกเลือกไฟล์ PDF หรือลากไฟล์มาวาง"
              />
            </div>
          </div>

          <CompatibleProductsPicker
            formData={formData}
            products={products}
            filteredCompatProducts={filteredCompatProducts}
            compatDropdownRef={compatDropdownRef}
            compatInput={compatInput}
            setCompatInput={setCompatInput}
            isCompatDropdownOpen={isCompatDropdownOpen}
            setIsCompatDropdownOpen={setIsCompatDropdownOpen}
            handleAddCompatible={handleAddCompatible}
            handleRemoveCompatible={handleRemoveCompatible}
          />

          {/* 10. คำอธิบายอื่นๆ (textarea) */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                คำอธิบายอื่นๆ (Description / Notes)
              </label>
              <Textarea
                rows={3}
                placeholder="ระบุคำอธิบายเพิ่มเติม ข้อมูลสินค้า เงื่อนไขการรับประกัน หรือรายละเอียดอื่นๆ..."
                value={formData.full_description}
                onChange={(e) => setFormData({ ...formData, full_description: e.target.value })}
                className="text-xs sm:text-sm rounded-xl leading-relaxed"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Popup Alert แจ้งเตือนผลลัพธ์การบันทึก (สำเร็จ / ไม่สำเร็จ) */}
      <Modal
        isOpen={statusModal.isOpen}
        onClose={() => setStatusModal((prev) => ({ ...prev, isOpen: false }))}
        title={statusModal.type === "success" ? "แจ้งเตือนการทำรายการ" : "เกิดข้อผิดพลาด"}
        maxWidth="sm"
        footer={
          <Button
            type="button"
            onClick={() => setStatusModal((prev) => ({ ...prev, isOpen: false }))}
            className={`w-full h-10 rounded-xl text-white text-sm font-semibold cursor-pointer ${statusModal.type === "success"
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-slate-800 hover:bg-slate-900"
              }`}
          >
            ตกลง
          </Button>
        }
      >
        <div className="py-2 text-center space-y-4">
          <div className="flex justify-center">
            {statusModal.type === "success" ? (
              <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm animate-in zoom-in-50 duration-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-sm animate-in zoom-in-50 duration-200">
                <AlertCircle className="w-8 h-8" />
              </div>
            )}
          </div>

          <div className="space-y-1.5 px-2">
            <h3
              className={`text-base font-bold ${statusModal.type === "success" ? "text-slate-900" : "text-rose-700"
                }`}
            >
              {statusModal.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {statusModal.message}
            </p>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        title="ยืนยันการลบสินค้า"
        itemName={deleteTarget?.name}
        description="คุณแน่ใจหรือไม่ว่าต้องการลบสินค้านี้ออกจากระบบ? การดำเนินการนี้ไม่สามารถย้อนกลับได้"
        confirmText="ยืนยันการลบ"
        cancelText="ยกเลิก"
        isLoading={isDeleting}
        variant="danger"
      />
    </div>
  );
}
