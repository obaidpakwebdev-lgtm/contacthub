import { ObjectId } from 'mongodb';
import contactsCollection from '../_lib/db.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const id = req.query.id;
    if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid contact ID.' });
    const contacts = await contactsCollection();
    const _id = new ObjectId(id);
    if (req.method === 'PUT') {
      const { name, email = '', phone = '', company = '' } = req.body || {};
      if (!name || typeof name !== 'string' || !name.trim()) return res.status(400).json({ error: 'Name zaroori hai.' });
      const updated = { name: name.trim(), email: String(email).trim(), phone: String(phone).trim(), company: String(company).trim(), updatedAt: new Date() };
      const result = await contacts.updateOne({ _id }, { $set: updated });
      if (!result.matchedCount) return res.status(404).json({ error: 'Contact nahi mila.' });
      return res.status(200).json({ contact: { ...updated, _id: id } });
    }
    if (req.method === 'DELETE') {
      const result = await contacts.deleteOne({ _id });
      if (!result.deletedCount) return res.status(404).json({ error: 'Contact nahi mila.' });
      return res.status(200).json({ success: true });
    }
    res.setHeader('Allow', 'PUT, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('contact item api:', error);
    return res.status(500).json({ error: 'Server ya database error.' });
  }
}