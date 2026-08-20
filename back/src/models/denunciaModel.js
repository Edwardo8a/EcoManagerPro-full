import { MongoClient } from 'mongodb';
import { mongoConfig } from '../config/database.js';

let cachedClient = null;
let cachedDb = null;

export async function getCollection(name) {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, col: cachedDb.collection(name) };
  }
  
  const client = new MongoClient(mongoConfig.url, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });
  
  await client.connect();
  cachedClient = client;
  cachedDb = client.db(mongoConfig.db);
  
  return { client, col: cachedDb.collection(name) };
}

export async function closeConnection() {
  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
  }
}

export async function getConversacion(chatId) {
  const { col } = await getCollection('conversaciones');
  return await col.findOne({ chatId });
}

export async function saveConversacion(chatId, data) {
  const { col } = await getCollection('conversaciones');
  return await col.updateOne({ chatId }, { $set: { ...data, updated_at: new Date().toISOString() } }, { upsert: true });
}

export async function getEvidencias(folio) {
  const { col } = await getCollection('evidencias');
  return await col.findOne({ folio });
}