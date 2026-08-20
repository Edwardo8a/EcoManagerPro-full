import { supabase } from '../config/database.js';
import { getUltimasMediciones } from '../models/MedicionModel.js';
import { getAllContaminantes } from '../models/ContaminanteModel.js';
import { getAllSensores } from '../models/SensorModel.js';

export const WHITELIST_COMMANDS = [
  'calidad del aire', 'calidad del aire hoy', 'nivel de contaminación',
  'contaminación actual', 'como esta el aire', 'aire hoy',
  'nivel de pm2.5', 'nivel de pm10', 'nivel de co2', 'nivel de ozono',
  'estado del aire', 'contaminación en mi zona', 'calidad del aire por zona',
  'estado de sensores', 'sensores activos', 'reportar problema',
  'hacer denuncia', 'reportar contaminación', 'límites permitidos',
  'umbrales de contaminación', 'normativa ambiental', 'ayuda',
  'comandos disponibles', 'que puedo consultar'
];

const KEYWORDS = {
  calidad: ['calidad', 'como esta', 'estado', 'nivel'],
  contaminante: ['pm2.5', 'pm10', 'co2', 'ozono', 'so2', 'no2', 'partículas'],
  zona: ['zona', 'área', 'ubicación', 'cerca de'],
  sensores: ['sensor', 'sensores', 'estación', 'monitoreo'],
  ayuda: ['ayuda', 'comandos', 'que puedo', 'como usar'],
  reportar: ['reportar', 'denuncia', 'queja', 'problema']
};

function analyzeIntent(text) {
  const lowerText = text.toLowerCase();
  const intent = { type: null, params: {} };
  
  if (KEYWORDS.reportar.some(k => lowerText.includes(k))) {
    intent.type = 'report';
    return intent;
  }
  
  if (KEYWORDS.ayuda.some(k => lowerText.includes(k))) {
    intent.type = 'help';
    return intent;
  }
  
  if (KEYWORDS.sensores.some(k => lowerText.includes(k))) {
    intent.type = 'sensors';
    return intent;
  }
  
  for (const contaminante of KEYWORDS.contaminante) {
    if (lowerText.includes(contaminante)) {
      intent.type = 'contaminant';
      intent.params.contaminante = contaminante;
      return intent;
    }
  }
  
  if (KEYWORDS.calidad.some(k => lowerText.includes(k))) {
    intent.type = 'air_quality';
    if (KEYWORDS.zona.some(k => lowerText.includes(k))) {
      const words = text.split(' ');
      for (let i = 0; i < words.length; i++) {
        if (KEYWORDS.zona.some(z => words[i].includes(z)) && words[i + 1]) {
          intent.params.zona = words[i + 1];
          break;
        }
      }
    }
    return intent;
  }
  
  intent.type = 'unknown';
  return intent;
}

async function getAirQuality(zona = null) {
  let query = supabase
    .from('mediciones')
    .select(`
      valor,
      fecha,
      contaminante:contaminantes(nombre, unidad, limite_permitido),
      sensor:sensores(codigo, zona:zonas(nombre))
    `)
    .order('fecha', { ascending: false })
    .limit(20);
  
  if (zona) {
    const { data: sensoresZona } = await supabase
      .from('sensores')
      .select('id')
      .eq('zona_id', zona);
    
    if (sensoresZona && sensoresZona.length > 0) {
      const sensorIds = sensoresZona.map(s => s.id);
      query = query.in('sensor_id', sensorIds);
    }
  }
  
  const { data, error } = await query;
  if (error) throw error;
  
  const porContaminante = {};
  for (const m of data) {
    const nombre = m.contaminante?.nombre;
    if (!nombre) continue;
    
    if (!porContaminante[nombre]) {
      porContaminante[nombre] = {
        nombre,
        unidad: m.contaminante.unidad,
        limite: m.contaminante.limite_permitido,
        valores: [],
        ultimoValor: null,
        fechaUltima: null
      };
    }
    
    porContaminante[nombre].valores.push(m.valor);
    if (!porContaminante[nombre].fechaUltima || m.fecha > porContaminante[nombre].fechaUltima) {
      porContaminante[nombre].ultimoValor = m.valor;
      porContaminante[nombre].fechaUltima = m.fecha;
    }
  }
  
  for (const [nombre, data] of Object.entries(porContaminante)) {
    const promedio = data.valores.reduce((a, b) => a + b, 0) / data.valores.length;
    data.promedio = Math.round(promedio * 100) / 100;
    const porcentaje = (data.ultimoValor / data.limite) * 100;
    if (porcentaje >= 150) data.estado = 'CRÍTICO';
    else if (porcentaje >= 100) data.estado = 'ALTO';
    else if (porcentaje >= 50) data.estado = 'MODERADO';
    else data.estado = 'BUENO';
  }
  
  return porContaminante;
}

function formatAirQualityResponse(airQuality, zona = null) {
  const zonaTexto = zona ? ` en la zona "${zona}"` : ' en general';
  let respuesta = `📊 *Calidad del Aire${zonaTexto}*\n\n`;
  const estados = { 'BUENO': '✅', 'MODERADO': '⚠️', 'ALTO': '🔴', 'CRÍTICO': '💀' };
  
  for (const [nombre, data] of Object.entries(airQuality)) {
    const emoji = estados[data.estado] || '❓';
    respuesta += `${emoji} *${nombre}*: ${data.ultimoValor} ${data.unidad}\n`;
    respuesta += `   └─ Estado: ${data.estado} (Límite: ${data.limite} ${data.unidad})\n\n`;
  }
  
  respuesta += `📅 *Última actualización:* ${new Date().toLocaleString('es-MX')}`;
  return respuesta;
}

function formatSensorsResponse(sensores) {
  const activos = sensores.filter(s => s.activo);
  const inactivos = sensores.filter(s => !s.activo);
  
  let respuesta = `🔌 *Estado de Sensores*\n\n`;
  respuesta += `📊 *Resumen:*\n`;
  respuesta += `   ├─ Total: ${sensores.length}\n`;
  respuesta += `   ├─ Activos: ${activos.length}\n`;
  respuesta += `   └─ Inactivos: ${inactivos.length}\n\n`;
  respuesta += `🟢 *Sensores Activos (${activos.length})*\n`;
  activos.slice(0, 5).forEach(s => {
    respuesta += `   • ${s.codigo} - ${s.zona?.nombre || 'Sin zona'}\n`;
  });
  if (activos.length > 5) respuesta += `   ... y ${activos.length - 5} más\n`;
  return respuesta;
}

function formatHelpResponse() {
  return `🤖 *Comandos Disponibles*\n\n*Consultas de calidad del aire:*\n   • "¿Cómo está la calidad del aire?"\n   • "Nivel de PM2.5"\n   • "Contaminación en mi zona"\n\n*Sensores:*\n   • "Estado de sensores"\n   • "Sensores activos"\n\n*Reportes:*\n   • "Reportar problema ambiental"\n   • "Hacer una denuncia"\n\n*Información:*\n   • "Límites permitidos"\n   • "Ayuda"\n\n📞 *Para emergencias:* Comunícate al 911`;
}

function formatLimitsResponse(contaminantes) {
  let respuesta = `📜 *Límites Permitidos (NOM)*\n\n`;
  contaminantes.forEach(c => {
    respuesta += `• *${c.nombre}*: ${c.limite_permitido} ${c.unidad}\n`;
  });
  respuesta += `\n⚠️ *Nota:* Valores superiores al límite indican contaminación.`;
  return respuesta;
}

export const procesarMensaje = async (req, res) => {
  try {
    const { mensaje, userId, zonaId } = req.body;
    
    if (!mensaje) {
      return res.status(400).json({ error: 'El mensaje es obligatorio' });
    }
    
    const mensajeLower = mensaje.toLowerCase();
    const isAllowed = WHITELIST_COMMANDS.some(cmd => mensajeLower.includes(cmd));
    
    if (!isAllowed) {
      return res.status(400).json({
        success: false,
        error: 'COMANDO_NO_RECONOCIDO',
        message: 'Lo siento, no entiendo ese comando. Escribe "ayuda" para ver los comandos disponibles.',
        suggestions: WHITELIST_COMMANDS.slice(0, 5)
      });
    }
    
    const intent = analyzeIntent(mensaje);
    let respuesta = '';
    let tipo = 'texto';
    
    switch (intent.type) {
      case 'help':
        respuesta = formatHelpResponse();
        break;
      case 'sensors':
        const sensores = await getAllSensores();
        respuesta = formatSensorsResponse(sensores);
        break;
      case 'contaminant':
        const airQuality = await getAirQuality(zonaId);
        const contaminanteKey = Object.keys(airQuality).find(
          k => k.toLowerCase().includes(intent.params.contaminante)
        );
        if (contaminanteKey && airQuality[contaminanteKey]) {
          const data = airQuality[contaminanteKey];
          respuesta = `📊 *${data.nombre}*\n\nValor actual: ${data.ultimoValor} ${data.unidad}\nLímite permitido: ${data.limite} ${data.unidad}\nEstado: ${data.estado}\n📅 Actualizado: ${new Date(data.fechaUltima).toLocaleString('es-MX')}`;
        } else {
          respuesta = `No hay datos disponibles para ${intent.params.contaminante} en este momento.`;
        }
        break;
      case 'air_quality':
        const calidad = await getAirQuality(intent.params.zona || zonaId);
        respuesta = formatAirQualityResponse(calidad, intent.params.zona);
        break;
      case 'report':
        respuesta = `Para realizar un reporte ambiental, por favor visita: ${process.env.FRONTEND_URL || 'https://tu-app.com'}/denuncias\n\nTambién puedes contactarnos al WhatsApp: +52XXXXXXXXXX`;
        tipo = 'link';
        break;
      default:
        respuesta = `Lo siento, no entendí tu consulta. ¿Podrías reformularla?\n\n*Comandos disponibles:*\n- ¿Cómo está la calidad del aire?\n- Nivel de PM2.5\n- Estado de sensores\n- Ayuda`;
    }
    
    res.json({ success: true, respuesta, tipo, intent: intent.type, timestamp: new Date().toISOString() });
    
  } catch (error) {
    console.error('[chatbot] Error:', error);
    res.status(500).json({ success: false, error: 'Error procesando la consulta', message: 'Ocurrió un error. Por favor intenta más tarde.' });
  }
};

export const obtenerComandos = async (req, res) => {
  res.json({
    success: true,
    commands: WHITELIST_COMMANDS,
    total: WHITELIST_COMMANDS.length,
    categories: {
      consultas: ['calidad del aire', 'nivel de contaminación', 'aire hoy'],
      contaminantes: ['nivel de pm2.5', 'nivel de pm10', 'nivel de co2'],
      sensores: ['estado de sensores', 'sensores activos'],
      reportes: ['reportar problema', 'hacer denuncia'],
      ayuda: ['ayuda', 'comandos disponibles', 'que puedo consultar']
    }
  });
};

export const obtenerLimites = async (req, res) => {
  try {
    const contaminantes = await getAllContaminantes();
    const respuesta = formatLimitsResponse(contaminantes);
    
    res.json({
      success: true,
      limites: contaminantes.map(c => ({
        nombre: c.nombre,
        limite: c.limite_permitido,
        unidad: c.unidad,
        categoria: c.categoria
      })),
      respuesta
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};