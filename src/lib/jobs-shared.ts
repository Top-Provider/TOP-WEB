export const JOB_DEPARTMENTS = [
  "Hr",
  "Accounting",
  "Purchase",
  "Warehouse",
  "Customer Service",
  "System",
  "Sale",
  "Marketing",
] as const;

export type JobDepartment = (typeof JOB_DEPARTMENTS)[number];

export interface PublicJob {
  jobId: number;
  title: string;
  department: JobDepartment;
  isUrgent: boolean;
  postedDate: string;
  location: string;
  salary: string;
  interviewType: string;
  workLocation: string;
  jobDescription: string;
  qualifications: string;
  responsibilities: string;
  isActive: boolean;
}

export const DEFAULT_JOB_POSTINGS: PublicJob[] = [
  {
    jobId: 1,
    title: "IT PROJECT COORDINATOR/BA",
    department: "System",
    isUrgent: true,
    postedDate: "29/08/2025",
    location: "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)",
    salary: "ตามที่ตกลง(ประสบการณ์ทำงาน)",
    interviewType: "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)",
    workLocation: "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)",
    jobDescription: "",
    qualifications: "",
    responsibilities: "",
    isActive: true,
  },
  {
    jobId: 2,
    title: "TA(Type2) IT System/Traning Assistant",
    department: "System",
    isUrgent: true,
    postedDate: "29/08/2025",
    location: "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)",
    salary: "ตามที่ตกลง(ประสบการณ์ทำงาน)",
    interviewType: "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)",
    workLocation: "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)",
    jobDescription: "",
    qualifications: "",
    responsibilities: "",
    isActive: true,
  },
  {
    jobId: 3,
    title: "TA(Type1) IT System/Traning Assistant",
    department: "System",
    isUrgent: true,
    postedDate: "29/08/2025",
    location: "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)",
    salary: "ตามที่ตกลง(ประสบการณ์ทำงาน)",
    interviewType: "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)",
    workLocation: "บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป (สำนักงานใหญ่)",
    jobDescription: "",
    qualifications: "",
    responsibilities: "",
    isActive: true,
  },
];

export function formatSalaryCommas(value: string): string {
  return value
    .replace(/(\d),(?=\d)/g, "$1")
    .replace(/\d+/g, (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ","));
}
