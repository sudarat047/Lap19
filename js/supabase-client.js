// แก้ 2 ค่านี้: Supabase > Project Settings > API
// ใช้ anon / publishable key เท่านั้น ห้ามใส่ service_role key
const SUPABASE_URL = 'https://dqdrohfgwxoirmxkgmsr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_snwRN4ifO-A6zNmKFk83RA_V4XjyQTV';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const TABLE = 'customer_requirements';

function showMsg(text, type = '') {
  const el = document.getElementById('msg');
  el.textContent = text;
  el.className = type;
}
