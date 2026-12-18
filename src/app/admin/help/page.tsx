"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, ShieldCheck, UserCog } from "lucide-react";
import { Card } from "@/components/ui/card";

type Row = [string, React.ReactNode];

function Section({ id, icon, title, children }: { id: string; icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <Card id={id} className="p-5 space-y-3 shadow-none border-slate-200 scroll-mt-4">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">{icon}{title}</h2>
      {children}
    </Card>
  );
}
const H3 = ({ children }: { children: React.ReactNode }) => <h3 className="pt-2 text-sm font-bold text-slate-800">{children}</h3>;
const P = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-slate-700 leading-relaxed">{children}</p>;
const Steps = ({ items }: { items: React.ReactNode[] }) => <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">{items.map((item, i) => <li key={i}>{item}</li>)}</ol>;
const Bullets = ({ items }: { items: React.ReactNode[] }) => <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">{items.map((item, i) => <li key={i}>{item}</li>)}</ul>;
function Table({ head, rows }: { head: [string, string]; rows: Row[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-3 py-2 font-semibold">{head[0]}</th><th className="px-3 py-2 font-semibold">{head[1]}</th></tr></thead>
        <tbody className="divide-y divide-slate-100">{rows.map(([a, b], i) => <tr key={i}><td className="px-3 py-2 align-top font-medium text-slate-800 whitespace-nowrap sm:whitespace-normal">{a}</td><td className="px-3 py-2 text-slate-700">{b}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
const Note = ({ children }: { children: React.ReactNode }) => <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">{children}</div>;

export default function HelpPage() {
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" }).then((res) => (res.ok ? res.json() : null)).then((data) => setRole(data?.user?.role ?? null)).catch(() => {});
  }, []);
  const isAdmin = role === "admin";

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center gap-2"><BookOpen className="w-6 h-6 text-blue-600" /><h1 className="text-xl font-bold text-slate-900">คู่มือการใช้งาน: เข้าสู่ระบบและ 2FA</h1></div>
      <nav className="flex flex-wrap gap-2 text-xs">
        <a href="#user" className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-200">สำหรับผู้ใช้ทั่วไป</a>
        {isAdmin && <a href="#admin" className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-200">สำหรับแอดมิน (จัดการบัญชี)</a>}
      </nav>
      <Card className="p-4 shadow-none border-slate-200">
        <P><b>Authenticator code</b> คือเลข 6 หลักที่แอป Authenticator ในมือถือแสดง เปลี่ยนทุก 30 วินาที <b>รหัสกู้คืน</b> คือรหัสสำรอง <span className="font-mono">XXXXX-XXXXX</span> ใช้แทนเมื่อไม่มีมือถือ ใช้ได้ครั้งเดียวต่อรหัส <b>Setup code</b> คือรหัส <span className="font-mono">XXXX-XXXX-XXXX-XXXX</span> ที่แอดมินออกให้เพื่อตั้ง 2FA ใหม่ ใช้ได้ครั้งเดียว หมดอายุใน 30 นาที</P>
      </Card>

      <Section id="user" icon={<ShieldCheck className="w-5 h-5 text-emerald-600" />} title="สำหรับผู้ใช้ทั่วไป (Admin / HR)">
        <H3>1. เข้าสู่ระบบครั้งแรก (บัญชีที่แอดมินเพิ่มให้)</H3>
        <P>เตรียมมือถือที่ลงแอป Authenticator (Google Authenticator, Microsoft Authenticator หรือแอปที่รองรับ TOTP)</P>
        <Steps items={[
          "แอดมินส่งอีเมล (username) และรหัสผ่านเริ่มต้นให้คุณโดยตรง ต้อง login ภายใน 4 ชั่วโมง",
          "เปิดหน้า login กรอกอีเมลและรหัสผ่านเริ่มต้น เว้นช่อง Authenticator code ว่างไว้ แล้วกดเข้าสู่ระบบ",
          <>สแกน QR code ด้วยแอป Authenticator สแกนไม่ได้: เลือก &quot;ป้อนคีย์การตั้งค่า&quot; ในแอป พิมพ์คีย์ตัวอักษรที่แสดงใต้ QR และเลือกประเภท &quot;อิงตามเวลา (Time based)&quot;</>,
          "กรอก Authenticator code 6 หลักที่แอปแสดง และตั้งรหัสผ่านใหม่ของคุณเอง (อย่างน้อย 12 ตัวอักษร ห้ามซ้ำกับรหัสเริ่มต้น) แล้วกดยืนยัน รหัสผ่านเริ่มต้นจะใช้ไม่ได้อีก",
          "จดรหัสกู้คืน 10 รหัสเก็บในที่ปลอดภัย หน้านี้แสดงครั้งเดียว",
        ]} />
        <Note>ถ้าเกิน 4 ชั่วโมงแล้วยัง login ไม่ได้ ให้แจ้งแอดมินออก setup code ใหม่</Note>

        <H3>2. เข้าสู่ระบบประจำวัน</H3>
        <Steps items={["แท็บ \"รหัสผ่าน\": กรอกอีเมลกับรหัสผ่าน แล้วกดเข้าสู่ระบบ ระบบจะไปหน้ากรอก Authenticator code 6 หลักจากแอป (บัญชีที่ตั้ง 2FA แล้ว) กรอกให้ผ่านจึงเข้าได้", "แท็บ \"เลข 6 หลัก\" (ไม่ต้องกรอกรหัสผ่าน) ปิดไว้เป็นค่าเริ่มต้น จะแสดงเฉพาะเมื่อผู้ดูแล server เปิดใช้", "session อยู่ได้ 8 ชั่วโมง หลังจากนั้นต้อง login ใหม่"]} />
        <Bullets items={[
          "รหัสแต่ละตัวใช้ได้ครั้งเดียว ถ้าเพิ่งใช้ไป ให้รอรหัสชุดถัดไป (ไม่เกิน 30 วินาที)",
          "รหัสไม่ผ่านเลย: ตรวจว่าเวลาในมือถือตั้งเป็นอัตโนมัติ",
          "ใส่รหัสผิดเกิน 5 ครั้งใน 15 นาที บัญชีถูกล็อกชั่วคราว รอ 15 นาทีแล้วลองใหม่",
        ]} />

        <H3>3. ไม่มีมือถือ: ใช้รหัสกู้คืน</H3>
        <P>หลังกรอกรหัสผ่าน ที่หน้ากรอก Authenticator code กด &quot;ไม่มีมือถือ? ใช้รหัสกู้คืนแทน&quot; แล้วกรอกรหัส 1 รหัส (รหัสนั้นใช้ไม่ได้อีก) เมื่อเหลือ 3 รหัสหรือน้อยกว่า จะมีแถบเตือนสีเหลืองในหน้านี้ ให้สร้างชุดใหม่ทันที</P>

        <H3>4. เมนู &quot;บัญชีของฉัน (2FA)&quot;</H3>
        <Table head={["ทำอะไร", "ต้องกรอก"]} rows={[
          ["เปลี่ยนรหัสผ่าน", "รหัสผ่านปัจจุบัน (รหัสใหม่อย่างน้อย 12 ตัว เครื่องอื่นจะถูกออกจากระบบ)"],
          ["เปลี่ยนมือถือ / ตั้ง Authenticator ใหม่", "รหัสผ่าน และ Authenticator code จากเครื่องเดิม แล้วสแกน QR เครื่องใหม่และกรอกรหัสยืนยัน"],
          ["สร้างรหัสกู้คืนชุดใหม่", "รหัสผ่าน และ Authenticator code (ชุดเดิมใช้ไม่ได้ทันที)"],
        ]} />

        <H3>5. กรณีมือถือหายหรือลืมรหัสผ่าน</H3>
        <Table head={["สถานการณ์", "ทำอย่างไร"]} rows={[
          ["ยังมีรหัสกู้คืน", "login ด้วยรหัสกู้คืน แล้วไปเมนู บัญชีของฉัน เปลี่ยนมือถือใหม่ และสร้างรหัสกู้คืนชุดใหม่ทันที"],
          ["ไม่มีรหัสกู้คืน", "ติดต่อแอดมินขอรีเซ็ต 2FA แล้วตั้งค่าใหม่ด้วย setup code"],
          ["ลืมรหัสผ่าน", "ติดต่อแอดมินขอรีเซ็ตรหัสผ่าน (ระบบไม่มีลืมรหัสผ่านทางอีเมล)"],
        ]} />

        <H3>6. ข้อห้าม</H3>
        <Bullets items={[
          "ห้ามบอกรหัสผ่าน Authenticator code รหัสกู้คืน หรือ setup code ให้ใคร รวมถึงคนที่อ้างว่าเป็นแอดมินหรือทีม IT",
          "ห้ามถ่ายภาพหรือแชร์ QR code / คีย์ตั้งค่า ใครได้คีย์ไปก็สร้างรหัสแทนคุณได้",
          "ห้ามใช้บัญชีร่วมกันหลายคน",
        ]} />
      </Section>

      {isAdmin && (
        <Section id="admin" icon={<UserCog className="w-5 h-5 text-blue-600" />} title="สำหรับแอดมิน: จัดการบัญชีผู้ใช้">
          <P>เมนู &quot;บัญชีผู้ดูแลระบบ&quot; เข้าได้เฉพาะ role Admin ทุกรายการต้องกรอกรหัสผ่านของคุณเพื่อยืนยัน</P>
          <H3>1. เพิ่มผู้ใช้ใหม่</H3>
          <Steps items={[
            "กด เพิ่มผู้ใช้ กรอกอีเมล (ใช้เป็น username) เลือก role แล้วกรอกรหัสผ่านของคุณ (HR: งานบุคคล สมัครงาน กิจกรรม / Admin: ทุกส่วนรวมการจัดการบัญชี)",
            "ระบบสร้างรหัสผ่านเริ่มต้นแบบสุ่ม แสดงครั้งเดียว คัดลอกแล้วส่งให้เจ้าตัวโดยตรง (ไม่ส่งทางแชตกลุ่มหรืออีเมล)",
            "เจ้าตัว login ภายใน 4 ชั่วโมง สแกน QR ตั้ง 2FA และตั้งรหัสผ่านใหม่ตามหัวข้อ 1 ของส่วนผู้ใช้ทั่วไป",
            "ตรวจที่ตารางว่าคอลัมน์ 2FA เปลี่ยนเป็น เปิดอยู่ แล้ว",
          ]} />
          <H3>2. ปุ่มในหน้าต่าง แก้ไข</H3>
          <Table head={["ปุ่ม", "ผลลัพธ์"]} rows={[
            ["บันทึก role", "เปลี่ยน role (Admin ↔ HR)"],
            ["ออก setup code", "สำหรับบัญชีที่ยังไม่ตั้ง 2FA (เช่น เกิน 4 ชั่วโมงแล้ว) แสดงโค้ดครั้งเดียว"],
            ["รีเซ็ต 2FA", "ล้าง Authenticator และรหัสกู้คืนเดิม บังคับออกจากระบบ แล้วออก setup code ใหม่ ใช้เมื่อมือถือและรหัสกู้คืนหาย"],
            ["รีเซ็ตรหัสผ่าน", "สุ่มรหัสผ่านใหม่แสดงครั้งเดียว บังคับออกจากระบบ ใช้คู่กับ Authenticator เดิมได้"],
          ]} />
          <P>username แก้ไม่ได้ ถ้าต้องการเปลี่ยนอีเมล ให้เพิ่มบัญชีใหม่แล้วปิดบัญชีเก่า บัญชีของตัวเองไม่มีปุ่มปิด ลบ หรือรีเซ็ต ถ้าแอดมินหายทั้งมือถือและรหัสกู้คืน ให้แอดมินอีกคนรีเซ็ตให้</P>
          <H3>3. ลาออกหรือเปลี่ยนคน</H3>
          <Steps items={[
            "ปิดใช้งานบัญชีเก่าทันที (ออกจากระบบทันที และ 2FA ถูกล้าง)",
            "เพิ่มบัญชีใหม่ให้คนใหม่ด้วยอีเมลของเขาเอง อย่าใช้บัญชีเดิมต่อ เพราะมือถือของคนเก่ายังผูกกับบัญชีนั้น",
            "ลบ ใช้เมื่อไม่ต้องการเก็บประวัติ ลบแล้วกู้ไม่ได้ ถ้ามีข้อมูลอื่นอ้างอิงบัญชีนั้น ระบบจะบอกให้ใช้ปิดใช้งานแทน",
          ]} />
          <H3>4. กฎป้องกันในระบบ</H3>
          <Bullets items={[
            "ต้องเหลือแอดมินที่ใช้งานได้อย่างน้อย 1 คนเสมอ (ปิด ลบ หรือลดสิทธิ์คนสุดท้ายไม่ได้)",
            "ควรมีแอดมินอย่างน้อย 2 คนที่ตั้ง 2FA แล้ว เผื่อคนหนึ่งเสียมือถือ",
            "ใส่รหัสผ่านยืนยันผิดเกิน 5 ครั้งใน 15 นาที จะถูกล็อกชั่วคราว",
          ]} />
          <H3>5. แก้ SEO ของหน้าเว็บ (เมนู SEO)</H3>
          <Steps items={[
            "เปิดเมนู SEO กดแก้ไขที่หน้าที่ต้องการ (หน้าแรก, แต่ละโปรแกรม, Hardware ฯลฯ)",
            "กรอกชื่อหน้า (ไม่เกิน ~60 ตัวอักษร) และคำอธิบาย (ไม่เกิน ~160 ตัวอักษร) ดูตัวอย่างบน Google ด้านบนได้ทันที เว้นว่าง = ใช้ค่าเริ่มต้น",
            "ใส่ลิงก์รูปตอนแชร์ลิงก์ได้ (ขึ้นต้นด้วย / หรือ https://) ติ๊ก \"ไม่ให้ Google แสดงหน้านี้\" หากไม่ต้องการให้ค้นเจอ",
            "กดบันทึก ขึ้นบนเว็บภายในไม่กี่นาที ส่วนผลบน Google ใช้เวลาเป็นวันถึงสัปดาห์ กด \"ใช้ค่าเริ่มต้น\" เพื่อยกเลิกที่แก้ไว้",
            "ปุ่ม เพิ่มหน้า ใช้เพิ่มรายการ SEO ของหน้าที่มีอยู่ในเว็บแต่ไม่อยู่ในรายการ (ใส่ชื่อและที่อยู่หน้า เช่น /promotion) รายการที่เพิ่มเองมีป้าย \"กำหนดเอง\" แก้ไขหรือลบได้ และจะอยู่ใน sitemap",
          ]} />
        </Section>
      )}
    </div>
  );
}
