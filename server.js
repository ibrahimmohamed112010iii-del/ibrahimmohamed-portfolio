const path = require('path');
const express = require('express');
require('dotenv').config({ path: path.join(__dirname, '.env.txt') });
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

app.use(express.json());
app.use(express.static(__dirname));

app.post('/api/contact', async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const messages = (req.body.messages || '').trim();

  if (!name || !email || !messages) {
    return res.status(400).json({ error: 'برجاء ملء جميع الحقول المطلوبة.' });
  }

  const { error } = await supabase
    .from('messages')
    .insert([{ name, email, messages }]);

  if (error) {
    console.error('Supabase insert error:', error);
    return res.status(500).json({ error: 'حدث خطأ أثناء حفظ الرسالة.' });
  }

  return res.status(200).json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});