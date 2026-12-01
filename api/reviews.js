// Vercel Serverless Function – reviews API (Upstash Redis over REST, no npm deps)
const BASE = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const KEY = 'salon:reviews';

async function redis(body, pipeline) {
  const r = await fetch(BASE + (pipeline ? '/pipeline' : ''), {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error('Redis error ' + r.status);
  return r.json();
}
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!BASE || !TOKEN) return res.status(503).json({ error: 'Database not configured' });
  try {
    if (req.method === 'GET') {
      const r = await redis(['LRANGE', KEY, 0, 29]);
      const reviews = (r.result || []).map((x) => { try { return JSON.parse(x); } catch { return null; } }).filter(Boolean);
      return res.status(200).json({ reviews });
    }

    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const text = clean(b.text, 240);
      if (text.length < 3) return res.status(400).json({ error: 'Please write a few words.' });
      const ip = (req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
      const rl = await redis(['SET', 'salon:rl:' + ip, '1', 'EX', '20', 'NX']);
      if (rl.result !== 'OK') return res.status(429).json({ error: 'Please wait a few seconds before posting again.' });
      const item = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: clean(b.name, 40) || 'Guest',
        text,
        stars: Math.max(1, Math.min(5, parseInt(b.stars, 10) || 5)),
        ts: Date.now(),
      };
      await redis([['LPUSH', KEY, JSON.stringify(item)], ['LTRIM', KEY, 0, 99]], true);
      return res.status(201).json({ ok: true });
    }

    if (req.method === 'DELETE') { // moderation: DELETE /api/reviews?id=XXX with header x-admin-key
      if (!process.env.ADMIN_KEY || req.headers['x-admin-key'] !== process.env.ADMIN_KEY) return res.status(401).json({ error: 'Unauthorized' });
      const id = String((req.query && req.query.id) || '');
      const all = await redis(['LRANGE', KEY, 0, -1]);
      const hit = (all.result || []).find((x) => { try { return JSON.parse(x).id === id; } catch { return false; } });
      if (!hit) return res.status(404).json({ error: 'Not found' });
      await redis(['LREM', KEY, 1, hit]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
};
