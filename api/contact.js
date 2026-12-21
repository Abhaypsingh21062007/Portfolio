import { put } from '@vercel/blob';
import { handleContact } from '../lib/contact.js';

export default function contact(req, res) {
  return handleContact(req, res, put);
}
