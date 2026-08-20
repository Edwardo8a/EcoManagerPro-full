import { getAllContaminantes, getContaminanteById } from '../models/ContaminanteModel.js';

export const getAllContaminantesController = async (req, res) => {
  try {
    const contaminantes = await getAllContaminantes();
    res.json(contaminantes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const getContaminanteByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const contaminante = await getContaminanteById(id);
    if (!contaminante) return res.status(404).json({ error: 'Contaminante no encontrado' });
    res.json(contaminante);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};