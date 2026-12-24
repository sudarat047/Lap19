# NangRong Digital Studio: ระบบเก็บความต้องการลูกค้า

## ตั้งค่า Supabase
1. สร้างโปรเจกต์ แล้วรัน `sql/schema.sql` ใน SQL Editor
2. Authentication > Users > Add user สร้างบัญชีเจ้าหน้าที่ (เลือก Auto Confirm)
3. เพิ่มบัญชีนั้นเป็นเจ้าหน้าที่ใน SQL Editor (แก้อีเมล):
   ```sql
   insert into public.staff_members select id from auth.users where email = 'staff@example.com';
   ```
4. คัดลอก Project URL และ anon public key ไปใส่ใน `js/supabase-client.js`

## รันในเครื่อง
เปิดโฟลเดอร์ใน VS Code > คลิกขวา `index.html` > Open with Live Server

## เผยแพร่บน GitHub Pages
1. อัปโหลดไฟล์ทั้งหมดขึ้น repository (ให้ `index.html` อยู่ชั้นนอกสุด)
2. Settings > Pages > Deploy from a branch > `main` / `(root)`
3. ลิงก์หน้าเว็บ: (ใส่ลิงก์ของคุณที่นี่)

## ความปลอดภัย
- anon key อยู่ในโค้ดหน้าเว็บได้ เพราะ RLS ให้บุคคลทั่วไปเพิ่มข้อมูลได้อย่างเดียว
- อ่าน แก้ ลบ ได้เฉพาะบัญชีที่อยู่ใน `staff_members`
- ห้ามใส่ service_role key ในโค้ด

## รายการทดสอบ
- [ ] ส่งฟอร์มแล้วมีแถวใหม่ สถานะ pending
- [ ] กรอกเบอร์/อีเมลผิดแล้วมีข้อความเตือน
- [ ] เข้าสู่ระบบ ดู ค้นหา กรอง เปลี่ยนสถานะ บันทึกโน้ต คัดลอก และลบได้
- [ ] ไม่มี error ใน Console

## โจทย์โบนัส
- ทำแล้ว: ปุ่มคัดลอกสรุป
- แจ้งเตือน: ตั้งได้ที่ Database Webhooks (ตาราง customer_requirements, event Insert, ใส่ URL ปลายทาง)
- ยังไม่ได้ทำ: อัปโหลดไฟล์แนบ
