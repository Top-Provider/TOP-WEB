"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Banknote,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Flame,
  Loader2,
  Mail,
  MapPin,
  PhoneCall,
  Search,
  Send,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  DEFAULT_JOB_POSTINGS,
  formatSalaryCommas,
  JOB_DEPARTMENTS,
  type PublicJob,
} from "@/lib/jobs-shared";
import { TurnstileWidget, type TurnstileHandle } from "@/components/turnstile-widget";

const APPLICATION_FORM_URL =
  "https://drive.google.com/file/d/1OpoQ1FpBXSR97lpl88wCnsSfchJIGh9X/view";

const DEPARTMENTS = ["ด่วน", ...JOB_DEPARTMENTS] as const;

type DepartmentTab = (typeof DEPARTMENTS)[number];

export function JobsView({ initialJobs, turnstileSiteKey }: { initialJobs?: PublicJob[]; turnstileSiteKey?: string | null }) {
  const jobs = initialJobs ?? DEFAULT_JOB_POSTINGS;
  const [activeTab, setActiveTab] = useState<DepartmentTab>("ด่วน");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedJobs, setExpandedJobs] = useState<Record<number, boolean>>({});

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const formLoadedAtRef = useRef<number>(0);
  useEffect(() => { formLoadedAtRef.current = Date.now(); }, []);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);

  const deptCounts = useMemo(() => {
    const counts: Record<string, number> = { ด่วน: 0 };
    for (const dept of JOB_DEPARTMENTS) counts[dept] = 0;
    for (const job of jobs) {
      if (job.isUrgent) counts["ด่วน"] += 1;
      counts[job.department] = (counts[job.department] || 0) + 1;
    }
    return counts;
  }, [jobs]);

  const visibleJobs = useMemo(() => {
    const keyword = searchQuery.trim().toLocaleLowerCase("th");
    return jobs.filter((job) => {
      const matchesTab =
        activeTab === "ด่วน" ? job.isUrgent : job.department === activeTab;
      if (!matchesTab) return false;
      if (!keyword) return true;
      return (
        job.title.toLocaleLowerCase("th").includes(keyword) ||
        job.department.toLocaleLowerCase("th").includes(keyword) ||
        job.jobDescription.toLocaleLowerCase("th").includes(keyword) ||
        job.qualifications.toLocaleLowerCase("th").includes(keyword)
      );
    });
  }, [activeTab, jobs, searchQuery]);

  const toggleExpand = (jobId: number) => {
    setExpandedJobs((prev) => ({ ...prev, [jobId]: !prev[jobId] }));
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleApplyClick = (jobTitle: string) => {
    setPosition(jobTitle);
    setSubmitted(false);
    setSubmitError(null);
    scrollToSection("job-apply-form");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length > 3) {
      setFileError("อัปโหลดได้สูงสุด 3 ไฟล์เท่านั้น");
      setFiles(selected.slice(0, 3));
      return;
    }
    const invalid = selected.find(
      (file) => !/\.(jpe?g|pdf)$/i.test(file.name)
    );
    if (invalid) {
      setFileError("รองรับเฉพาะไฟล์ .jpg และ .pdf เท่านั้น");
      return;
    }
    const oversized = selected.find((file) => file.size > 5 * 1024 * 1024);
    if (oversized) {
      setFileError(`ไฟล์ "${oversized.name}" มีขนาดเกิน 5 MB`);
      return;
    }
    setFileError(null);
    setFiles(selected);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setFileError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !position.trim()) {
      return;
    }
    if (fileError) {
      return;
    }
    if (turnstileSiteKey && !turnstileToken) {
      setSubmitError("กรุณายืนยันว่าคุณไม่ใช่โปรแกรมอัตโนมัติก่อนส่งใบสมัคร");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitted(false);

    try {
      const formData = new FormData();
      formData.append("fullName", fullName.trim());
      formData.append("email", email.trim());
      formData.append("phone", phone.trim());
      formData.append("position", position.trim());
      formData.append("notes", notes.trim());
      formData.append("website", website);
      formData.append("formLoadedAt", String(formLoadedAtRef.current));
      if (turnstileSiteKey) formData.append("cf-turnstile-response", turnstileToken);
      for (const file of files) {
        formData.append("files", file);
      }

      const res = await fetch("/api/jobs/apply", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setSubmitError(
          data?.error || "ไม่สามารถส่งใบสมัครได้ กรุณาลองใหม่อีกครั้ง"
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setSubmitError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSubmitting(false);
      // A Turnstile token works once; get a fresh one for any retry.
      turnstileRef.current?.reset();
    }
  };

  return (
    <div className="w-full bg-[#F8FAFC] text-slate-900 pb-20 pt-8 sm:pt-10">
      <div className="w-[94%] max-w-[1280px] mx-auto px-2 sm:px-4 lg:px-6 space-y-12 sm:space-y-14">
        {/* Department Filter + Job Listings */}
        <section id="job-listings" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                ตำแหน่งงานที่เปิดรับตามแผนก
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                เลือกแผนกที่ต้องการเพื่อดูคุณสมบัติและกดสมัครได้ทันที
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="ค้นหาตำแหน่งงานหรือคุณสมบัติ..."
                placeholder="ค้นหาตำแหน่งงานหรือคุณสมบัติ..."
                className="w-full h-10 rounded-full border border-slate-200/90 bg-white pl-10 pr-4 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition-all"
              />
            </div>
          </div>

          {/* Pill Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {DEPARTMENTS.map((dept) => {
              const isActive = activeTab === dept;
              const isUrgentTab = dept === "ด่วน";
              const count = deptCounts[dept] || 0;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setActiveTab(dept)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? isUrgentTab
                        ? "bg-rose-600 text-white shadow-md shadow-rose-500/20"
                        : "bg-[#0066FF] text-white shadow-md shadow-blue-500/20"
                      : isUrgentTab
                        ? "bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100/80"
                        : "bg-white text-slate-600 border border-slate-200/90 hover:border-blue-300 hover:text-[#0066FF]"
                  }`}
                >
                  {isUrgentTab && <Flame className="w-3.5 h-3.5" />}
                  <span>{dept}</span>
                  {count > 0 && (
                    <span
                      className={`ml-0.5 rounded-full px-1.5 py-0.2 text-xs font-bold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : isUrgentTab
                            ? "bg-rose-100 text-rose-600"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Job Cards Container */}
          <Card className="rounded-[28px] border border-slate-200/90 bg-white/80 backdrop-blur-xs p-4 sm:p-6 shadow-sm">
            <div className="space-y-4 lg:max-h-[600px] lg:overflow-y-auto lg:pr-1.5">
              {visibleJobs.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-10 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0066FF] flex items-center justify-center mx-auto mb-3">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    ยังไม่มีตำแหน่งที่เปิดรับในแผนก {activeTab} ขณะนี้
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                    ท่านสามารถกรอกข้อมูลและแนบเรซูเม่ฝากไว้ในแบบฟอร์มด้านล่างเพื่อให้ทีม HR พิจารณาได้ทันที
                  </p>
                </div>
              ) : (
                visibleJobs.map((job) => {
                  const hasDetails = Boolean(
                    job.jobDescription || job.qualifications || job.responsibilities
                  );
                  const isExpanded = Boolean(expandedJobs[job.jobId]);

                  return (
                    <div
                      key={job.jobId}
                      className="relative rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all group"
                    >
                      {/* Top Row: Badges + Date */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          {job.isUrgent && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200/80 px-3 py-0.5 text-xs font-bold text-rose-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                              ด่วน
                            </span>
                          )}
                          <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-3 py-0.5 text-xs font-semibold text-[#0052CC]">
                            {job.department}
                          </span>
                        </div>

                        {job.postedDate && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            {job.postedDate}
                          </span>
                        )}
                      </div>

                      {/* Title + Actions */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                        <h3 className="text-base sm:text-xl font-extrabold text-slate-900 group-hover:text-[#0066FF] transition-colors">
                          {job.title}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {hasDetails && (
                            <button
                              type="button"
                              onClick={() => toggleExpand(job.jobId)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold px-4 h-10 transition-colors cursor-pointer"
                            >
                              <span>
                                {isExpanded
                                  ? "ซ่อนรายละเอียด"
                                  : "ดูรายละเอียด & JD"}
                              </span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleApplyClick(job.title)}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0066FF] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold px-6 h-10 shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
                          >
                            <span>สมัครตำแหน่งนี้</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Compact 2-line JD Preview (non-cluttered) */}
                      {job.jobDescription && !isExpanded && (
                        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-2 mb-4">
                          {job.jobDescription}
                        </p>
                      )}

                      {/* Metadata Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-2xl bg-slate-50/80 border border-slate-100 p-4 text-xs text-slate-600">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-slate-800">สถานที่:</strong>{" "}
                            {job.location}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Banknote className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-slate-800">เงินเดือน:</strong>{" "}
                            {formatSalaryCommas(job.salary)}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Users className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-slate-800">
                              ลักษณะการสัมภาษณ์:
                            </strong>{" "}
                            {job.interviewType}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Building2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-slate-800">
                              สถานที่ทำงาน:
                            </strong>{" "}
                            {job.workLocation}
                          </span>
                        </div>
                      </div>

                      {/* Expandable Job Description, Qualifications & Responsibilities */}
                      {hasDetails && isExpanded && (
                        <div className="mt-3 rounded-2xl border border-blue-100 bg-blue-50/30 p-4 sm:p-5 text-xs sm:text-[13px] text-slate-700 space-y-4">
                          {job.jobDescription && (
                            <div>
                              <p className="font-bold text-slate-900 mb-1.5 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF]" />
                                รายละเอียดงาน (Job Description)
                              </p>
                              <p className="whitespace-pre-line leading-relaxed text-slate-600 pl-3">
                                {job.jobDescription}
                              </p>
                            </div>
                          )}
                          {job.qualifications && (
                            <div>
                              <p className="font-bold text-slate-900 mb-1.5 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF]" />
                                คุณสมบัติผู้สมัคร
                              </p>
                              <p className="whitespace-pre-line leading-relaxed text-slate-600 pl-3">
                                {job.qualifications}
                              </p>
                            </div>
                          )}
                          {job.responsibilities && (
                            <div>
                              <p className="font-bold text-slate-900 mb-1.5 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF]" />
                                หน้าที่ความรับผิดชอบ
                              </p>
                              <p className="whitespace-pre-line leading-relaxed text-slate-600 pl-3">
                                {job.responsibilities}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </section>

        {/* Application Form Section (2 Columns on Desktop) */}
        <section id="job-apply-form" className="scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Info Sidebar */}
            <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0066FF] block">
                  ONLINE APPLICATION
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  กรอกข้อมูลเพื่อสมัครงาน
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  ส่งใบสมัครและเอกสารประกอบการพิจารณาถึงฝ่ายทรัพยากรบุคคลได้โดยตรงผ่านแบบฟอร์มนี้
                </p>
              </div>

              <Card className="rounded-[24px] border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  ขั้นตอนการสมัครงาน
                </h3>
                <ol className="space-y-3 text-xs text-slate-600">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-50 text-[#0066FF] font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span>
                      เลือกตำแหน่งจากรายการด้านบน หรือพิมพ์ชื่อตำแหน่งที่ต้องการสมัครในแบบฟอร์ม
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-50 text-[#0066FF] font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>
                      แนบไฟล์ Resume / Transcript / เอกสารสมัครงาน (.jpg หรือ .pdf สูงสุด 3 ไฟล์)
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-50 text-[#0066FF] font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>
                      กดส่งใบสมัคร ข้อมูลจะถูกส่งตรงไปยังทีม HR และติดต่อกลับเพื่อนัดสัมภาษณ์
                    </span>
                  </li>
                </ol>
              </Card>

              <Card className="rounded-[24px] border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  ติดต่อฝ่ายบุคคล (HR)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                  <a
                    href="tel:0945152493"
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 hover:border-blue-200 hover:bg-blue-50/40 transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0 group-hover:bg-[#0066FF] group-hover:text-white transition-colors">
                      <PhoneCall className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        โทรศัพท์
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        0945152493
                      </p>
                    </div>
                  </a>

                  <a
                    href="mailto:hr@topprovider.co.th"
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 hover:border-blue-200 hover:bg-blue-50/40 transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0 group-hover:bg-[#0066FF] group-hover:text-white transition-colors">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-500">
                        อีเมล
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        hr@topprovider.co.th
                      </p>
                    </div>
                  </a>
                </div>
              </Card>

              <Card className="rounded-[24px] border border-blue-200/80 bg-gradient-to-br from-blue-50/70 to-white p-5 sm:p-6 shadow-xs space-y-3">
                <p className="text-sm font-bold text-slate-900">
                  เอกสารใบสมัครงานของบริษัท
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  สามารถดาวน์โหลดแบบฟอร์มใบสมัครงานฉบับทางการของบริษัท เพื่อกรอกข้อมูลและแนบส่งในระบบได้ทันที
                </p>
                <a
                  href={APPLICATION_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-blue-200 bg-white hover:bg-blue-50 text-[#0066FF] text-xs sm:text-sm font-semibold px-5 h-10 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Download เอกสารสมัครงาน</span>
                </a>
              </Card>
            </div>

            {/* Right Application Form */}
            <Card className="lg:col-span-7 rounded-[28px] border border-slate-200/90 bg-white p-6 sm:p-8 lg:p-10 shadow-sm">
              <form
                onSubmit={handleSubmit}
                className="space-y-5 text-xs sm:text-sm"
              >
                {/* Honeypot field for bot detection */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="job-website-field">Website</label>
                  <input
                    id="job-website-field"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    ชื่อ - นามสกุล <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    aria-label="ชื่อ - นามสกุล"
                    placeholder="ระบุชื่อ - นามสกุล"
                    className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-label="Email"
                      placeholder="name@example.com"
                      className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      เบอร์โทรศัพท์ <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      aria-label="เบอร์โทรศัพท์"
                      placeholder="0xx-xxx-xxxx"
                      className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    ตำแหน่งที่ต้องการสมัคร{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    aria-label="ตำแหน่งที่ต้องการสมัคร"
                    placeholder="เลือกจากตำแหน่งด้านบน หรือระบุตำแหน่งที่ต้องการ"
                    className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    อัปโหลดไฟล์ (รองรับไฟล์ .jpg และ .pdf สูงสุด 3 ไฟล์)
                  </label>
                  <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 hover:border-[#0066FF] hover:bg-blue-50/30 p-5 text-center cursor-pointer transition-colors">
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-[#0066FF] flex items-center justify-center">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div className="text-xs text-slate-600">
                      <span className="font-semibold text-[#0052CC]">
                        คลิกเพื่อเลือกไฟล์
                      </span>{" "}
                      (Resume / Transcript / เอกสารสมัครงาน)
                    </div>
                    <p className="text-xs text-slate-600">
                      รองรับเฉพาะไฟล์ .jpg และ .pdf สูงสุด 3 ไฟล์ (ไม่เกิน 5 MB/ไฟล์)
                    </p>
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.pdf"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>

                  {fileError && (
                    <p className="text-xs text-rose-600 mt-1.5 font-medium">
                      {fileError}
                    </p>
                  )}

                  {files.length > 0 && !fileError && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {files.map((file, idx) => (
                        <span
                          key={`${file.name}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-100 pl-3 pr-2 py-1 text-xs font-medium text-[#0066FF]"
                        >
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span className="max-w-[180px] truncate">
                            {file.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            aria-label={`ลบไฟล์ ${file.name}`}
                            className="w-4 h-4 rounded-full hover:bg-blue-200/70 inline-flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    รายละเอียดเพิ่มเติม
                  </label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    aria-label="รายละเอียดเพิ่มเติม"
                    placeholder="แนะนำตัว ประสบการณ์ทำงาน หรือช่วงเวลาที่สะดวกเริ่มงาน..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition-all"
                  />
                </div>

                {submitError && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700 font-medium">
                    {submitError}
                  </div>
                )}

                {submitted && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-xs sm:text-sm text-emerald-800 flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">
                        ส่งใบสมัครไปยังฝ่ายบุคคลเรียบร้อยแล้ว
                      </p>
                      <p className="mt-0.5 text-xs">
                        ขอบคุณคุณ {fullName} ที่สนใจตำแหน่ง {position}{" "}
                        ระบบได้ส่งข้อมูลไปยังฝ่ายทรัพยากรบุคคลเรียบร้อยแล้ว
                        หากต้องการสอบถามเพิ่มเติมสามารถติดต่อฝ่าย HR ได้ที่{" "}
                        <a
                          href="tel:0945152493"
                          className="underline font-semibold"
                        >
                          0945152493
                        </a>
                      </p>
                    </div>
                  </div>
                )}

                {turnstileSiteKey && (
                  <TurnstileWidget ref={turnstileRef} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0066FF] hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold px-8 h-12 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>กำลังส่งใบสมัคร...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>ส่งใบสมัคร (Send)</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
