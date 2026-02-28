import { MongoClient } from 'mongodb';

const MONGO_URL = process.env.MONGO_URL || 'mongodb://mongouser:mongopass123@192.168.0.45:27018/?authSource=admin';
const MONGO_DB  = process.env.MONGO_DB  || 'chatbot';

export async function getCollection(name) {
  const client = new MongoClient(MONGO_URL, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });
  await client.connect();
  return { client, col: client.db(MONGO_DB).collection(name) };
}