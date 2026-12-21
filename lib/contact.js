import { createHash } from 'node:crypto';

export async function handleContact(req, res, save) {
  res.setHeader('Cache-Control', 'no-store');
  const reply = status => res.status(status).json({ saved: status === 200 });
  if (req.method !== 'POST') return reply(405);
  const { origin, host } = req.headers;
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  if (!host || (origin !== 'https://' + host && !(local && origin === 'http://' + host))) return reply(403);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return reply(415);
  if (Number(req.headers['content-length']) > 20000) return reply(413);
  let data;
  try {
    data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (Buffer.byteLength(JSON.stringify(data)) > 20000) return reply(413);
  } catch { return reply(400); }
  const valid = (s, max) => typeof s === 'string' && s.trim() && s.length <= max;
  if (!valid(data?.name, 80) || !valid(data.message, 3000) ||
      !valid(data.email, 254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
      typeof data.id !== 'string' || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(data.id)) return reply(400);
  const message = { id: data.id, name: data.name.trim(), email: data.email, message: data.message.trim() };
  // Retries write the same object. Changing any field creates a different key.
  const key = createHash('sha256').update(JSON.stringify(message)).digest('hex');
  try {
    await save('messages/' + key + '.json', JSON.stringify({ ...message, received: Date.now() }), {
      access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true
    });
  } catch { return reply(503); }
  return reply(200);
}
