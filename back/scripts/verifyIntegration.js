import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const N8N_WEBHOOK = process.env.N8N_WEBHOOK;
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

async function verifyIntegration() {
  console.log('🔍 Verificando integración con n8n...\n');
  
  const tests = [
    { name: 'Health Check n8n', url: N8N_WEBHOOK?.replace('/webhook-denuncias', '/health'), method: 'GET', expectedStatus: 200 },
    { name: 'Webhook Status Backend', url: `${BACKEND_URL}/api/denuncias/webhook-status`, method: 'GET', expectedStatus: 200 },
    { name: 'Test Denuncia (simulada)', url: `${BACKEND_URL}/api/denuncias/test`, method: 'POST', data: { test: true }, expectedStatus: 200 }
  ];
  
  for (const test of tests) {
    try {
      console.log(`📡 Probando: ${test.name}...`);
      const response = await axios({ method: test.method, url: test.url, data: test.data, timeout: 10000 });
      console.log(`   ✅ OK (${response.status})`);
      if (response.data) console.log(`   📦 Respuesta:`, JSON.stringify(response.data).substring(0, 100));
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
      if (error.response?.data) console.log(`   📦 Detalles:`, error.response.data);
    }
    console.log('');
  }
  
  console.log('✅ Verificación completada');
}

verifyIntegration().catch(console.error);