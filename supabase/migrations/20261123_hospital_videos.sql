BEGIN;

ALTER TABLE public."TB_SOLUTION_TOPICS"
    ADD COLUMN IF NOT EXISTS video_url TEXT;

INSERT INTO public."TB_SOLUTION_TOPICS" (tab_category, title, video_url, sort_order, is_active)
SELECT 'hospital_video', seed.title, 'https://www.youtube.com/watch?v=TNXBrlFZ5ps&t=1s', seed.sort_order, true
FROM (VALUES
    ('ส่วนที่ 1 : ภาพรวมระบบบริหารจัดการโรงพยาบาลครบวงจร', 1),
    ('ส่วนที่ 2 : ระบบตรวจสอบสิทธิและเบิกจ่ายค่ารักษาพยาบาลอัตโนมัติ', 2),
    ('ส่วนที่ 3 : กรอบการดำเนินงาน (Hospital Operations Framework)', 3),
    ('ส่วนที่ 4 : แดชบอร์ดวิเคราะห์ข้อมูลสถิติสำหรับผู้บริหารแบบ Real-Time', 4)
) AS seed(title, sort_order)
WHERE NOT EXISTS (
    SELECT 1 FROM public."TB_SOLUTION_TOPICS" WHERE tab_category = 'hospital_video'
);

COMMIT;
