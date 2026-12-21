import { put } from '@vercel/blob';
import { handleContact } from '../lib/contact.js';

export default function contact(req, res) {
  if (req.method === "GET") {
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
  }
  return handleContact(req, res, put);
}
