export interface UserItem {
  id?: number | string;
  prefix_th: string;
  first_name_th: string;
  last_name_th: string;
  position: string;
  prefix_en: string;
  first_name_en: string;
  last_name_en: string;
  email?: string;
  phone?: string;
  avatar_url?: string;
  department?: string;
  job_role?: string;
  badge?: string;
  bio?: string;
  sort_order?: number;
  show_on_home?: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface JobOption {
  value: string;
  label: string;
}

export const PREFIX_TH_OPTIONS = [
  "นาย",
  "นาง",
  "นางสาว",
  "นพ.",
  "พญ.",
  "ทพ.",
  "ทพญ.",
  "ภก.",
  "ภญ.",
  "ดร.",
  "ศ.ดร.",
  "รศ.ดร.",
  "ผศ.ดร.",
  "อาจารย์",
];

export const PREFIX_EN_OPTIONS = [
  "Mr.",
  "Mrs.",
  "Ms.",
  "Dr.",
  "MD",
  "Prof.",
  "Assoc. Prof.",
  "Asst. Prof.",
];

export const PREFIX_TH_TO_EN: Record<string, string> = {
  "นาย": "Mr.",
  "นาง": "Mrs.",
  "นางสาว": "Ms.",
  "นพ.": "MD",
  "พญ.": "MD",
  "ดร.": "Dr.",
  "ศ.ดร.": "Prof.",
  "รศ.ดร.": "Assoc. Prof.",
  "ผศ.ดร.": "Asst. Prof.",
};

export const DEFAULT_JOB_OPTIONS: JobOption[] = [
  { value: "CEO", label: "CEO - ประธานเจ้าหน้าที่บริหาร (Chief Executive Officer)" },
  { value: "MD", label: "MD - กรรมการผู้จัดการ (Managing Director)" },
  { value: "CIO", label: "CIO - ประธานเจ้าหน้าที่ฝ่ายสารสนเทศ (Chief Information Officer)" },
  { value: "CFO", label: "CFO - ประธานเจ้าหน้าที่ฝ่ายการเงิน (Chief Financial Officer)" },
  { value: "CTO", label: "CTO - ประธานเจ้าหน้าที่ฝ่ายเทคโนโลยี (Chief Technology Officer)" },
  { value: "COO", label: "COO - ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ (Chief Operating Officer)" },
  { value: "VP", label: "VP - รองกรรมการผู้จัดการ / รองประธาน (Vice President)" },
  { value: "DEV", label: "DEV - นักพัฒนาระบบ (Software Developer / Engineer)" },
  { value: "FRONTDEV", label: "FRONTDEV - นักพัฒนาระบบส่วนหน้า (Frontend Developer)" },
  { value: "BACKDEV", label: "BACKDEV - นักพัฒนาระบบส่วนหลัง (Backend Developer)" },
  { value: "IMP", label: "IMP - ผู้เชี่ยวชาญการติดตั้งระบบ (System Implementer)" },
  { value: "เซลล์", label: "เซลล์ - ฝ่ายขายและการตลาด (Sales & Marketing)" },
  { value: "จัดซื้อ", label: "จัดซื้อ - ฝ่ายจัดซื้อและพัสดุ (Procurement & Purchasing)" },
  { value: "hr", label: "HR - ฝ่ายทรัพยากรบุคคล (Human Resources)" },
  { value: "บัญชี", label: "บัญชี - ฝ่ายบัญชีและการเงิน (Accounting & Finance)" },
];

export const DEFAULT_FORM: UserItem = {
  prefix_th: "นาย",
  first_name_th: "",
  last_name_th: "",
  position: "",
  prefix_en: "Mr.",
  first_name_en: "",
  last_name_en: "",
  email: "",
  phone: "",
  avatar_url: "",
  department: "",
  job_role: "",
  badge: "",
  bio: "",
  sort_order: 0,
  show_on_home: false,
  is_active: true,
};
