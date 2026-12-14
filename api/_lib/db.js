import { MongoClient } from 'mongodb';

let clientPromise;

export default async function contactsCollection() {
  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.trim()) {
    const error = new Error('MONGODB_URI is missing or empty. Add your MongoDB Atlas connection string in Vercel Environment Variables.');
    error.code = 'MONGODB_URI_MISSING';
    throw error;
  }

  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri);
    globalThis._mongoClientPromise = client.connect();
  }
  clientPromise = globalThis._mongoClientPromise;

  const client = await clientPromise;
  const dbName = process.env.MONGODB_DB || 'contacthub';
  return client.db(dbName).collection('contacts');
}