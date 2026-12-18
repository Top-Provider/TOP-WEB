export interface ProductFormState {
  name: string;
  sku: string;
  category_id: string;
  sub_category: string;
  brand: string;
  product_type: string;
  short_description: string;
  full_description: string;
  specifications: { label: string; value: string }[];
  bullet_points: string;
  cover_image_url: string;
  gallery_images: string[];
  compatible_products: string[];
  datasheet_en_url: string;
  tor_th_url: string;
  is_featured: boolean;
  is_active: boolean;
}

export const defaultFormState: ProductFormState = {
  name: "",
  sku: "",
  category_id: "Printing",
  sub_category: "Color Laser Printer",
  brand: "",
  product_type: "printer",
  short_description: "",
  full_description: "",
  specifications: [],
  bullet_points: "",
  cover_image_url: "",
  gallery_images: [],
  compatible_products: [],
  datasheet_en_url: "",
  tor_th_url: "",
  is_featured: false,
  is_active: true,
};


export const FILTER_CATEGORY_OPTIONS = [
  { value: "all", label: "ทุกหมวดหมู่ (All Categories)" },
  { value: "Printing", label: "หมวดหมู่: Printing & Supply" },
  { value: "Network", label: "หมวดหมู่: Network & Server" },
];

export const PRODUCT_TYPE_OPTIONS = [
  { value: "printer", label: "Printer (เครื่องพิมพ์)" },
  { value: "supply", label: "Supply (หมึกพิมพ์ / วัสดุสิ้นเปลือง)" },
  { value: "hardware", label: "Hardware (อุปกรณ์ฮาร์ดแวร์ทั่วไป)" },
  { value: "network", label: "Network (ระบบเครือข่าย)" },
];

export const FILTER_TYPE_OPTIONS = [
  { value: "all", label: "ทุกประเภท (All Products)" },
  { value: "printer", label: "เฉพาะ Printer (เครื่องพิมพ์)" },
  { value: "supply", label: "เฉพาะ Supply (หมึกพิมพ์)" },
  { value: "hardware", label: "เฉพาะ Hardware (ฮาร์ดแวร์)" },
  { value: "network", label: "เฉพาะ Network (เครือข่าย)" },
];

export const SUB_CATEGORY_PRINTER_OPTIONS = [
  { value: "Black & White Laser Printer", label: "Black & White Laser Printer" },
  { value: "Color Laser Printer", label: "Color Laser Printer" },
  { value: "Inkjet Printer", label: "Inkjet Printer" },
  { value: "Large Format Printer", label: "Large Format Printer" },
  { value: "Thermal Printer", label: "Thermal Printer" },
  { value: "Thermal Wristband Printer", label: "Thermal Wristband Printer" },
  { value: "Dot Matrix Printer", label: "Dot Matrix Printer" },
  { value: "Other", label: "อื่นๆ (กำหนดเอง)" },
];

export const SUB_CATEGORY_SUPPLY_OPTIONS = [
  { value: "Toner", label: "Toner" },
  { value: "Sticker", label: "Sticker" },
  { value: "Wristband", label: "Wristband" },
  { value: "Ribbon", label: "Ribbon" },
  { value: "Form", label: "Form" },
  { value: "Other", label: "อื่นๆ (กำหนดเอง)" },
];

export const SUB_CATEGORY_HARDWARE_OPTIONS = [
  { value: "Handheld Barcode Scanner", label: "Handheld Barcode Scanner" },
  { value: "Barcode Scanner", label: "Barcode Scanner" },
  { value: "Scanner", label: "Scanner" },
  { value: "UPS", label: "UPS" },
  { value: "Computer", label: "Computer" },
  { value: "Display", label: "Display" },
  { value: "Projector", label: "Projector" },
  { value: "Camera", label: "Camera" },
  { value: "Mobile", label: "Mobile" },
  { value: "Other", label: "อื่นๆ (กำหนดเอง)" },
];

export const SUB_CATEGORY_NETWORK_OPTIONS = [
  { value: "Server", label: "Server" },
  { value: "Storage", label: "Storage" },
  { value: "Other", label: "อื่นๆ (กำหนดเอง)" },
];

export const DEFAULT_BRAND_OPTIONS = [
  { value: "", label: "-- ไม่ระบุแบรนด์ (None / Generic) --" },
  { value: "Canon", label: "Canon" },
  { value: "HP", label: "HP" },
  { value: "Epson", label: "Epson" },
  { value: "Brother", label: "Brother" },
  { value: "Zebra", label: "Zebra" },
  { value: "TSC", label: "TSC" },
  { value: "Bixolon", label: "Bixolon" },
  { value: "Ricoh", label: "Ricoh" },
  { value: "Fujifilm", label: "Fujifilm" },
  { value: "Kyocera", label: "Kyocera" },
  { value: "Other", label: "อื่นๆ (กำหนดเอง)" },
];

export interface ProductItem {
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
  short_description?: string;
  full_description?: string;
  specifications?: { label: string; value: string }[];
  datasheet_en_url: string;
  tor_th_url: string;
  hasDatasheet: boolean;
  hasTor: boolean;
  is_active: boolean;
}

export function getFriendlyErrorMessage(err: unknown, fallback: string = "เกิดข้อผิดพลาดในการบันทึกข้อมูล"): string {
  if (!err) return fallback;
  const msg = err instanceof Error ? err.message : String(err);
  if (!msg) return fallback;

  const lower = msg.toLowerCase();
  if (lower.includes("value too long") || lower.includes("character varying")) {
    return "ข้อมูลที่ระบุมีความยาวเกินกำหนด กรุณาตรวจสอบหรือลดขนาดข้อความ";
  }
  if (lower.includes("duplicate key") || lower.includes("23505")) {
    return "มีข้อมูลนี้อยู่ในระบบแล้ว (ข้อมูลซ้ำ)";
  }
  if (lower.includes("could not find") || lower.includes("pgrst")) {
    return "ไม่พบข้อมูลในระบบ หรือตารางข้อมูลยังไม่พร้อมใช้งาน";
  }
  if (lower.includes("failed to fetch") || lower.includes("networkerror")) {
    return "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบอินเทอร์เน็ต";
  }
  // ซ่อนข้อความภาษาอังกฤษทางเทคนิค ให้แสดงภาษาไทยสุภาพ
  if (/^[a-zA-Z0-9_\s:,()."'{}\[\]-]+$/.test(msg) && msg.length > 20) {
    return fallback;
  }
  return msg;
}
