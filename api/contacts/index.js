import { ObjectId } from 'mongodb';
import contactsCollection from '../_lib/db.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const contacts = await contactsCollection();
    if (req.method === 'GET') {
      const items = await contacts.find({}).sort({ createdAt: -1 }).limit(500).toArray();
      return res.status(200).json({ contacts: items.map(x => ({ ...x, _id: x._id.toString() })) });
    }
    if (req.method === 'POST') {
      const { name, email = '', phone = '', company = '' } = req.body || {};
      if (!name || typeof name !== 'string' || !name.trim()) return res.status(400).json({ error: 'Name zaroori hai.' });
      const doc = { name: name.trim(), email: String(email).trim(), phone: String(phone).trim(), company: String(company).trim(), createdAt: new Date(), updatedAt: new Date() };
      const result = await contacts.insertOne(doc);
      return res.status(201).json({ contact: { ...doc, _id: result.insertedId.toString() } });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('contacts api:', error);
    return res.status(500).json({ error: 'Server ya database error. Vercel environment settings check karein.' });
  }
}