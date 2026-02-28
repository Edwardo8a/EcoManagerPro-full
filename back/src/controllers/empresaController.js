import { getAllEmpresas, getEmpresaById, getEmpresasByZona } from '../models/EmpresaModel.js';

export const getAllEmpresasController = async (req, res) => {
  try {
    const empresas = await getAllEmpresas();
    res.json(empresas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const getEmpresaByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const empresa = await getEmpresaById(id);
    if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
    res.json(empresa);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const getEmpresasByZonaController = async (req, res) => {
  try {
    const { zonaId } = req.params;
    const empresas = await getEmpresasByZona(zonaId);
    res.json(empresas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};