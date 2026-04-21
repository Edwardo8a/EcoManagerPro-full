import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

// Verificar que las variables de entorno existen
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ ERROR: Faltan variables de entorno SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

console.log('✅ Supabase cliente inicializado');

// Configuración de MongoDB
export const mongoConfig = {
  url: process.env.MONGO_URL || 'mongodb://mongouser:mongopass123@192.168.0.45:27018/?authSource=admin',
  db: process.env.MONGO_DB || 'chatbot'
};