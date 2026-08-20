import { supabase } from '../config/database.js';

export const getAllSensors = async (req, res) => {
  const { data, error } = await supabase
    .from('sensores')
    .select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

export const getSensorById = async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from('sensores')
    .select('*')
    .eq('id', id)
    .single();
  if (error) return res.status(404).json({ error: 'Sensor no encontrado' });
  res.json(data);
};

export const getSensorStats = async (req, res) => {
  const { data, error } = await supabase
    .from('sensores')
    .select('status, count');
  if (error) return res.status(500).json({ error: error.message });
  
  const stats = {
    total: data.length,
    bueno: data.filter(s => s.status === 'BUENO').length,
    moderado: data.filter(s => s.status === 'MODERADO').length,
    alto: data.filter(s => s.status === 'ALTO').length,
    critico: data.filter(s => s.status === 'CRITICO').length,
  };
  res.json(stats);
};