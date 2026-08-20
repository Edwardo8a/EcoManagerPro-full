import dotenv from 'dotenv';
dotenv.config();

/**
 * Singleton Configuration Manager for EcoManager Pro Backend
 */
class ConfigManager {
  constructor() {
    if (ConfigManager.instance) {
      return ConfigManager.instance;
    }

    this.env = process.env.NODE_ENV || 'development';
    this.port = parseInt(process.env.PORT, 10) || 3001;
    this.baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    this.frontendUrl = process.env.FRONTEND_URL || this.baseUrl;

    // CORS Whitelist Configuration
    const defaultOrigins = [
      'http://localhost:5173',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://127.0.0.1:5173'
    ];
    this.corsOrigins = process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(',').map(url => url.trim())
      : defaultOrigins;

    // Supabase Credentials
    this.supabase = {
      url: process.env.SUPABASE_URL || 'https://your-project.supabase.co',
      serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || 'your-service-role-key',
    };

    // JWT Security Token Config
    this.jwt = {
      secret: process.env.JWT_SECRET || 'eco-manager-super-secret-key-2026',
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    };

    // Mongo DB Config
    this.mongo = {
      url: process.env.MONGO_URL || 'mongodb://ecoadmin:ecomanager2026@localhost:27018/?authSource=admin',
      db: process.env.MONGO_DB || 'chatbot',
    };

    // n8n Webhooks Integration
    this.n8n = {
      webhookDenuncias: process.env.N8N_WEBHOOK || 'http://localhost:5678/webhook/webhook-denuncias',
      webhookAlertas: process.env.N8N_ALERTAS_WEBHOOK || 'http://localhost:5678/webhook/alertas',
      healthUrl: process.env.N8N_HEALTH_URL || 'http://localhost:5678/health',
    };

    // WhatsApp API (WAHA)
    this.waha = {
      url: process.env.WAHA_URL || 'http://localhost:3000/api',
      apiKey: process.env.WAHA_API_KEY || '',
    };

    // SMTP Email Transporter Config
    this.email = {
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT, 10) || 587,
      user: process.env.EMAIL_USER || '',
      pass: process.env.EMAIL_PASS || '',
    };

    ConfigManager.instance = this;
  }
}

const config = new ConfigManager();
Object.freeze(config);

export default config;
