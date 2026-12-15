-- PostgreSQL migration for the Software Solution page.
-- Run this script against the project's PostgreSQL database.
ALTER TABLE public."TB_PRODUCT_SOFTWARE"
  ADD COLUMN IF NOT EXISTS technology_badge VARCHAR(255),
  ADD COLUMN IF NOT EXISTS technology_title VARCHAR(255),
  ADD COLUMN IF NOT EXISTS technology_description TEXT,
  ADD COLUMN IF NOT EXISTS technology_cards JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS cta_badge VARCHAR(255),
  ADD COLUMN IF NOT EXISTS cta_title VARCHAR(255),
  ADD COLUMN IF NOT EXISTS cta_description TEXT,
  ADD COLUMN IF NOT EXISTS cta_button_text VARCHAR(100),
  ADD COLUMN IF NOT EXISTS cta_link VARCHAR(255),
  ADD COLUMN IF NOT EXISTS architecture_badge VARCHAR(255),
  ADD COLUMN IF NOT EXISTS architecture_title VARCHAR(255),
  ADD COLUMN IF NOT EXISTS architecture_description TEXT,
  ADD COLUMN IF NOT EXISTS architecture_image TEXT,
  ADD COLUMN IF NOT EXISTS architecture_cards JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS module_badge VARCHAR(255),
  ADD COLUMN IF NOT EXISTS module_title VARCHAR(255),
  ADD COLUMN IF NOT EXISTS module_description TEXT,
  ADD COLUMN IF NOT EXISTS module_cards JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS cta_secondary_text VARCHAR(100),
  ADD COLUMN IF NOT EXISTS cta_secondary_link VARCHAR(255),
  ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;

UPDATE public."TB_PRODUCT_SOFTWARE"
SET display_order = id
WHERE display_order IS NULL OR display_order = 0;

UPDATE public."TB_PRODUCT_SOFTWARE"
SET
  architecture_badge = COALESCE(NULLIF(architecture_badge, ''), 'CONTEXT DIAGRAM • CLAIM ARCHITECTURE'),
  architecture_title = COALESCE(NULLIF(architecture_title, ''), 'ภาพรวมการเชื่อมต่อระบบ'),
  architecture_description = COALESCE(NULLIF(architecture_description, ''), 'เชื่อมต่อข้อมูลจาก HIS ผ่าน API และระบบตรวจสอบกลาง เพื่อส่งข้อมูลเคลมไปยังกองทุนและติดตามผลได้ในระบบเดียว'),
  architecture_image = COALESCE(NULLIF(architecture_image, ''), '/images/service-flow-process.png'),
  architecture_cards = CASE
    WHEN jsonb_array_length(COALESCE(architecture_cards, '[]'::jsonb)) = 0 THEN
      '[{"badge":"STEP 01","title":"ส่งข้อมูลจาก HIS","description":"รับข้อมูลผู้ป่วยและรายการรักษาจากระบบ HIS"},{"badge":"STEP 02","title":"ตรวจสอบและ Approve Code","description":"ตรวจสอบรหัสโรค หัตถการ และเงื่อนไขกองทุน"},{"badge":"STEP 03","title":"เชื่อมต่อกองทุนและส่งเคลม","description":"จัดเตรียมข้อมูลและส่งต่อไปยังกองทุนที่เกี่ยวข้อง"},{"badge":"STEP 04","title":"ติดตามผลแบบ Real-time","description":"ติดตามสถานะเคลมและผลการเบิกจ่ายจาก Dashboard"}]'::jsonb
    ELSE architecture_cards
  END,
  module_badge = COALESCE(NULLIF(module_badge, ''), 'VITANIX CLAIM COMPLETE MODULES'),
  module_title = COALESCE(NULLIF(module_title, ''), 'ความสามารถของระบบ'),
  module_description = COALESCE(NULLIF(module_description, ''), 'รวมความสามารถสำคัญสำหรับงานเคลม ตั้งแต่ตรวจสอบสิทธิ์จนถึงติดตามผลการเบิกจ่าย'),
  module_cards = CASE
    WHEN jsonb_array_length(COALESCE(module_cards, '[]'::jsonb)) = 0 THEN
      '[{"title":"ตรวจสอบสิทธิ์และ Authen Code","description":"ตรวจสอบสิทธิ์ผู้ป่วยและรหัสอนุมัติก่อนเข้ารับบริการ"},{"title":"จัดเก็บข้อมูลการเคลม","description":"รวมข้อมูลผู้ป่วย การรักษา และเอกสารที่เกี่ยวข้องไว้ในจุดเดียว"},{"title":"ตรวจสอบ ICD-10 และข้อมูลการรักษา","description":"ตรวจสอบรหัสโรค หัตถการ และความครบถ้วนของข้อมูล"},{"title":"สรุปผล REP / STM & BI Dashboard","description":"ดูรายงาน วิเคราะห์แนวโน้ม และติดตามผลการเคลม"},{"title":"เชื่อมต่อ HIS & Catalog มาตรฐาน","description":"รองรับการเชื่อมต่อข้อมูลและ Catalog ตามมาตรฐาน"},{"title":"ติดตามสถานะเคลมและการเบิกจ่าย","description":"ติดตามสถานะ Rejected, Approved และยอดค้างแบบ Real-time"}]'::jsonb
    ELSE module_cards
  END,
  technology_badge = COALESCE(NULLIF(technology_badge, ''), 'WHY CHOOSE VITANIX CLAIM'),
  technology_title = COALESCE(NULLIF(technology_title, ''), 'Technology That Powers Smarter Hospital Claims'),
  technology_description = COALESCE(NULLIF(technology_description, ''), 'ออกแบบมาเพื่อช่วยให้โรงพยาบาลบริหารจัดการงานเคลมได้อย่างแม่นยำ ลดการติดขัด และเพิ่มสภาพคล่องทางการเงินอย่างมีประสิทธิภาพ'),
  technology_cards = CASE
    WHEN jsonb_array_length(COALESCE(technology_cards, '[]'::jsonb)) = 0 THEN
      '[{"icon":"stethoscope","title":"Clinical & Coding Accuracy","description":"ตรวจสอบรหัสโรคและข้อมูลการเคลมให้ถูกต้อง"},{"icon":"layers","title":"Seamless HIS Integration","description":"เชื่อมต่อข้อมูลกับระบบ HIS ได้อย่างราบรื่น"},{"icon":"zap","title":"Faster Reimbursement","description":"ลดขั้นตอนและเวลาการเบิกจ่าย"},{"icon":"headphones","title":"Continuous Rule Updates","description":"อัปเดตกฎการเบิกจ่ายอย่างต่อเนื่อง"}]'::jsonb
    ELSE technology_cards
  END,
  cta_badge = COALESCE(NULLIF(cta_badge, ''), 'TOP PROVIDER SYSTEM GROUP'),
  cta_title = COALESCE(NULLIF(cta_title, ''), 'พร้อมยกระดับองค์กรของคุณด้วยเทคโนโลยีที่ใช่หรือยัง?'),
  cta_description = COALESCE(NULLIF(cta_description, ''), 'เราพร้อมเป็นส่วนหนึ่งในการขับเคลื่อนองค์กรของคุณด้วยโซลูชันเทคโนโลยีที่ตอบโจทย์ทุกความต้องการ'),
  cta_button_text = COALESCE(NULLIF(cta_button_text, ''), 'Contact Our Team'),
  cta_secondary_text = COALESCE(NULLIF(cta_secondary_text, ''), 'ดูโซลูชันทั้งหมด'),
  cta_secondary_link = COALESCE(NULLIF(cta_secondary_link, ''), '/solutions')
WHERE LOWER(name) LIKE '%vitanix%';
