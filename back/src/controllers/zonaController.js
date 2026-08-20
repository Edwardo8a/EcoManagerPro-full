import { getAllZonas, getZonaById } from '../models/ZonaModel.js';

export const getAllZonasController = async (req, res) => {
  try {
    const zonas = await getAllZonas();
    res.json(zonas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const getZonaByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const zona = await getZonaById(id);
    if (!zona) return res.status(404).json({ error: 'Zona no encontrada' });
    res.json(zona);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};