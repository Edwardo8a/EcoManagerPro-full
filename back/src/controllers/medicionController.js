import { 
  getUltimasMediciones, 
  getMedicionesBySensor,
  getMedicionesByContaminante,
  crearMedicion 
} from '../models/MedicionModel.js';

export const getUltimasMedicionesController = async (req, res) => {
  try {
    const limite = req.query.limite ? parseInt(req.query.limite) : 100;
    const mediciones = await getUltimasMediciones(limite);
    res.json(mediciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const getMedicionesBySensorController = async (req, res) => {
  try {
    const { sensorId } = req.params;
    const { desde, hasta } = req.query;
    const mediciones = await getMedicionesBySensor(sensorId, desde, hasta);
    res.json(mediciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const getMedicionesByContaminanteController = async (req, res) => {
  try {
    const { contaminanteId } = req.params;
    const limite = req.query.limite ? parseInt(req.query.limite) : 50;
    const mediciones = await getMedicionesByContaminante(contaminanteId, limite);
    res.json(mediciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const crearMedicionController = async (req, res) => {
  try {
    const medicion = req.body;
    const nuevaMedicion = await crearMedicion(medicion);
    res.status(201).json(nuevaMedicion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};