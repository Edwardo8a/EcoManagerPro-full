import { getAllSensores } from '../models/SensorModel.js';
import { getUltimasMediciones, getMedicionesBySensor } from '../models/MedicionModel.js';
import { getAllEmpresas } from '../models/EmpresaModel.js';
import { getAllZonas } from '../models/ZonaModel.js';

export const getDashboardData = async (req, res) => {
  try {
    const [sensores, mediciones, empresas, zonas] = await Promise.all([
      getAllSensores(),
      getUltimasMediciones(500),
      getAllEmpresas(),
      getAllZonas(),
    ]);

    // Procesar datos para el mapa
    const markers = sensores.map(sensor => {
      // Determinar nivel de riesgo basado en últimas mediciones
      const ultimasMediciones = mediciones
        .filter(m => m.sensor_id === sensor.id)
        .slice(0, 5);
      
      const pm25Mediciones = ultimasMediciones.filter(m => m.contaminante?.nombre === 'PM2.5');
      const promedioPM25 = pm25Mediciones.length > 0
        ? pm25Mediciones.reduce((acc, m) => acc + m.valor, 0) / pm25Mediciones.length
        : 0;

      let status = 'BUENO';
      if (promedioPM25 > 45) status = 'MODERADO';
      if (promedioPM25 > 90) status = 'ALTO';
      if (promedioPM25 > 150) status = 'CRITICO';

      return {
        id: sensor.id,
        codigo: sensor.codigo,
        nombre: `Sensor ${sensor.codigo}`,
        ubicacion: sensor.ubicacion,
        activo: sensor.activo,
        empresa_id: sensor.empresa_id,
        empresa: sensor.empresa,   // objeto { id, nombre } — el frontend usa empresa?.nombre
        zona: sensor.zona,         // objeto { id, nombre } — el frontend usa zona?.nombre
        status,
        tipo: sensor.empresa_id ? 'empresa' : 'sensor',
        // ✅ FIX: El frontend espera m.mediciones[] para determinarStatus() y el panel de detalles
        mediciones: ultimasMediciones,
        ultimaMedicion: ultimasMediciones[0] || null,
      };
    });

    // Estadísticas
    const stats = {
      totalSensores: sensores.length,
      sensoresActivos: sensores.filter(s => s.activo).length,
      totalEmpresas: empresas.length,
      empresasActivas: empresas.filter(e => e.estatus === 'activa').length,
      totalZonas: zonas.length,
      ultimasMediciones: mediciones.slice(0, 10),
    };

    res.json({
      markers,
      stats,
      zonas,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const getSensorHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const { desde, hasta } = req.query;
    
    // ✅ FIX: getMedicionesBySensor ahora está importado correctamente
    const mediciones = await getMedicionesBySensor(id, desde, hasta);
    
    // Agrupar por contaminante
    const porContaminante = mediciones.reduce((acc, m) => {
      if (!acc[m.contaminante_id]) {
        acc[m.contaminante_id] = {
          contaminante: m.contaminante,
          mediciones: [],
        };
      }
      acc[m.contaminante_id].mediciones.push({
        fecha: m.fecha,
        valor: m.valor,
      });
      return acc;
    }, {});

    res.json(Object.values(porContaminante));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};