import axios from 'axios';
import { supabase } from '../config/database.js';
import config from '../config/config.js';
import { getUltimasMediciones } from '../models/MedicionModel.js';
import { getAllSensores } from '../models/SensorModel.js';

const N8N_ALERTAS_WEBHOOK = config.n8n.webhookAlertas;

function esCritico(medicion, contaminante) {
  const limite = contaminante?.limite_permitido || 100;
  const porcentaje = (medicion.valor / limite) * 100;
  return porcentaje >= 150;
}

async function enviarAlerta(medicion, sensor, contaminante) {
  try {
    const payload = {
      tipo: 'ALERTA_CRITICA',
      timestamp: new Date().toISOString(),
      medicion: {
        id: medicion.id,
        valor: medicion.valor,
        fecha: medicion.fecha,
        contaminante: contaminante.nombre,
        unidad: contaminante.unidad,
        limite: contaminante.limite_permitido
      },
      sensor: {
        id: sensor.id,
        codigo: sensor.codigo,
        ubicacion: sensor.ubicacion,
        latitud: sensor.latitud,
        longitud: sensor.longitud
      },
      empresa: sensor.empresa,
      zona: sensor.zona
    };
    
    await axios.post(N8N_ALERTAS_WEBHOOK, payload, {
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' }
    });
    
    console.log(`[alerta] Enviada para sensor ${sensor.codigo} - ${contaminante.nombre}`);
  } catch (error) {
    console.error('[alerta] Error enviando webhook:', error.message);
  }
}

export const verificarAlertas = async (req, res) => {
  try {
    const mediciones = await getUltimasMediciones(100);
    const sensores = await getAllSensores();
    
    const mapaSensores = {};
    sensores.forEach(s => { mapaSensores[s.id] = s; });
    
    const alertasEnviadas = [];
    
    for (const medicion of mediciones) {
      const sensor = mapaSensores[medicion.sensor_id];
      const contaminante = medicion.contaminante;
      
      if (sensor && contaminante && esCritico(medicion, contaminante)) {
        await enviarAlerta(medicion, sensor, contaminante);
        alertasEnviadas.push({
          medicion_id: medicion.id,
          sensor_codigo: sensor.codigo,
          contaminante: contaminante.nombre,
          valor: medicion.valor,
          limite: contaminante.limite_permitido
        });
      }
    }
    
    res.json({
      success: true,
      alertas_enviadas: alertasEnviadas.length,
      detalles: alertasEnviadas,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[verificarAlertas] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const recibirAlerta = async (req, res) => {
  try {
    const alerta = req.body;
    
    if (!alerta.tipo || !alerta.datos) {
      return res.status(400).json({ error: 'Formato de alerta inválido' });
    }
    
    console.log('[alerta] Recibida:', alerta);
    
    await supabase.from('alertas').insert([{
      tipo: alerta.tipo,
      datos: alerta.datos,
      leida: false,
      created_at: new Date().toISOString()
    }]);
    
    res.json({ success: true, message: 'Alerta recibida' });
    
  } catch (error) {
    console.error('[recibirAlerta] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const testAlerta = async (req, res) => {
  try {
    const { sensorId, contaminanteId, valor } = req.body;
    
    if (!sensorId || !contaminanteId || !valor) {
      return res.status(400).json({ error: 'Faltan parámetros: sensorId, contaminanteId, valor' });
    }
    
    const [sensorResult, contaminanteResult] = await Promise.all([
      supabase.from('sensores').select('*, empresa:empresas(*), zona:zonas(*)').eq('id', sensorId).single(),
      supabase.from('contaminantes').select('*').eq('id', contaminanteId).single()
    ]);
    
    if (sensorResult.error || contaminanteResult.error) {
      return res.status(404).json({ error: 'Sensor o contaminante no encontrado' });
    }
    
    const medicionTest = {
      id: 'test',
      valor: parseFloat(valor),
      fecha: new Date().toISOString(),
      sensor_id: sensorId,
      contaminante_id: contaminanteId,
      contaminante: contaminanteResult.data,
      sensor: sensorResult.data
    };
    
    await enviarAlerta(medicionTest, sensorResult.data, contaminanteResult.data);
    
    res.json({
      success: true,
      message: 'Alerta de prueba enviada',
      medicion: medicionTest
    });
    
  } catch (error) {
    console.error('[testAlerta] Error:', error);
    res.status(500).json({ error: error.message });
  }
};