const form = document.getElementById('form');

function validate(d) {
  if (!d.customer_name || !d.phone || !d.service_type || !d.requirements_detail) return 'กรุณากรอกช่องที่มี * ให้ครบ';
  if (!/^0\d{8,9}$/.test(d.phone.replace(/[\s-]/g, ''))) return 'เบอร์โทรต้องขึ้นต้นด้วย 0 และมี 9–10 หลัก';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'รูปแบบอีเมลไม่ถูกต้อง';
  return '';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
  const problem = validate(data);
  if (problem) return showMsg(problem, 'err');

  const button = form.querySelector('button');
  button.disabled = true;
  showMsg('กำลังบันทึก…');
  try {
    // ไม่ต่อ .select() เพราะลูกค้า (anon) ไม่มีสิทธิ์อ่านข้อมูล
    const { error } = await db.from(TABLE).insert(data);
    if (error) throw error;
    form.reset();
    showMsg('บันทึกสำเร็จ ทีมงานจะติดต่อกลับ', 'ok');
  } catch (err) {
    showMsg('บันทึกไม่สำเร็จ: ' + err.message, 'err');
  } finally {
    button.disabled = false;
  }
});
