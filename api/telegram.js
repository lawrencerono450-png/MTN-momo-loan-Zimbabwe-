module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

  if (!BOT_TOKEN || !CHAT_ID) {
    return res.status(500).json({ ok: false, error: 'Server not configured' });
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch (e) {
      return res.status(400).json({ ok: false, error: 'Bad JSON' });
    }
  }

  const text = payload && payload.text ? String(payload.text) : '';
  if (!text || text.length > 4096) {
    return res.status(400).json({ ok: false, error: 'Invalid text' });
  }

  try {
    const tgUrl = 'https://api.telegram.org/bot' + BOT_TOKEN + '/sendMessage';
    const tgRes = await fetch(tgUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: text,
        parse_mode: payload.parse_mode || 'Markdown'
      })
    });

    const data = await tgRes.json();
    if (!tgRes.ok) return res.status(502).json(data);
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Fetch failed' });
  }
};
