const STATUS = { pending: 'รอตรวจสอบ', reviewing: 'กำลังประเมินราคา', quoted: 'เสนอราคาแล้ว', completed: 'เสร็จสิ้น' };
const URGENCY = { normal: 'ปกติ', urgent: 'เร่งด่วน', critical: 'ด่วนมาก' };
const $ = (id) => document.getElementById(id);
let rows = [];

function el(tag, text, parent) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (parent) parent.append(node);
  return node;
}
for (const [value, label] of Object.entries(STATUS)) $('fStatus').add(new Option(label, value));

async function load() {
  showMsg('กำลังโหลด…');
  const { data, error } = await db.from(TABLE).select('*').order('created_at', { ascending: false });
  if (error) return showMsg('โหลดไม่สำเร็จ: ' + error.message, 'err');
  rows = data;
  showMsg('');
  render();
}

function summary(r) {
  return [`คำขอ #${r.id}`, `ลูกค้า: ${r.customer_name}`, `บริษัท: ${r.company_name || '-'}`,
    `โทร: ${r.phone}`, `อีเมล: ${r.email || '-'}`, `ช่องทางติดต่อ: ${r.contact_channel || '-'}`,
    `ประเภทงาน: ${r.service_type}`, `งบ: ${r.budget_range || '-'}`,
    `ความเร่งด่วน: ${URGENCY[r.urgency] || r.urgency}`, `รายละเอียด: ${r.requirements_detail}`].join('\n');
}

function render() {
  $('stats').replaceChildren();
  const counts = [['ทั้งหมด', rows.length], ...Object.entries(STATUS).map(([k, v]) => [v, rows.filter(r => r.status === k).length])];
  for (const [label, n] of counts) {
    const box = el('div', label, $('stats'));
    el('b', n, box);
  }

  const q = $('q').value.trim().toLowerCase();
  const shown = rows.filter(r =>
    (!$('fType').value || r.service_type === $('fType').value) &&
    (!$('fStatus').value || r.status === $('fStatus').value) &&
    [r.customer_name, r.company_name, r.requirements_detail].join(' ').toLowerCase().includes(q));

  $('list').replaceChildren();
  if (!shown.length) el('p', 'ไม่พบรายการ', $('list'));
  shown.forEach(card);
}

function card(r) {
  const a = el('article', '', $('list'));
  el('h2', `${r.customer_name} (${r.service_type})`, a);
  el('small', new Date(r.created_at).toLocaleString('th-TH'), a);
  el('p', summary(r), a);

  const select = el('select', '', a);
  select.setAttribute('aria-label', 'สถานะ');
  for (const [v, label] of Object.entries(STATUS)) select.add(new Option(label, v, false, v === r.status));
  const note = el('textarea', '', a);
  note.value = r.internal_note || '';
  note.placeholder = 'โน้ตภายในทีม';

  el('button', 'บันทึก', a).onclick = () =>
    change(db.from(TABLE).update({ status: select.value, internal_note: note.value }).eq('id', r.id), 'บันทึกแล้ว');
  el('button', 'คัดลอกสรุป', a).onclick = async () => {
    try { await navigator.clipboard.writeText(summary(r)); showMsg('คัดลอกแล้ว', 'ok'); }
    catch { showMsg('คัดลอกไม่ได้ กรุณาเลือกข้อความแล้วคัดลอกเอง', 'err'); }
  };
  el('button', 'ลบ', a).onclick = () => {
    if (confirm(`ลบคำขอของ ${r.customer_name} ใช่หรือไม่`)) change(db.from(TABLE).delete().eq('id', r.id), 'ลบแล้ว');
  };
}

async function change(query, done) {
  showMsg('กำลังบันทึก…');
  // .select() ทำให้รู้ว่ามีแถวถูกแก้จริง (RLS อาจกรองออกโดยไม่แจ้ง error)
  const { data, error } = await query.select();
  if (error || !data.length) return showMsg('ไม่สำเร็จ: ' + (error?.message || 'ไม่มีสิทธิ์หรือไม่พบรายการ'), 'err');
  await load();
  showMsg(done, 'ok');
}

async function refreshView() {
  const { data } = await db.auth.getSession();
  $('login').hidden = !!data.session;
  $('panel').hidden = !data.session;
  if (data.session) load();
}

$('login').onsubmit = async (e) => {
  e.preventDefault();
  const { error } = await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));
  if (error) return showMsg('เข้าสู่ระบบไม่สำเร็จ: ' + error.message, 'err');
  e.target.reset();
  refreshView();
};
$('logout').onclick = async () => { await db.auth.signOut(); rows = []; $('list').replaceChildren(); showMsg(''); refreshView(); };
$('reload').onclick = load;
$('q').oninput = $('fType').onchange = $('fStatus').onchange = render;
refreshView();
