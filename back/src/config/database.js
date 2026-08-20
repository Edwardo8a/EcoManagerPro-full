import { createClient } from '@supabase/supabase-js';
import config from './config.js';

if (!config.supabase.url || config.supabase.url.includes('your-project')) {
  console.warn('⚠️ ADVERTENCIA: SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY no configurados en .env');
}

export const supabase = createClient(config.supabase.url, config.supabase.serviceRoleKey);

console.log('✅ Supabase cliente inicializado');

// Configuración de MongoDB desde Singleton Config
export const mongoConfig = config.mongo;