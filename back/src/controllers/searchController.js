import { supabase } from '../config/database.js';
import express from 'express';

const router = express.Router();

const MAX_LIMIT = 50;
const MAX_QUERY_LENGTH = 100;
const ALLOWED_SORT = ['relevance', 'newest', 'oldest', 'highest', 'lowest', 'status_desc', 'status_asc'];

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Search API running', version: '1.0.0' });
});

// Búsqueda principal → GET /api/search
router.get('/', async (req, res) => {
  const startTime = Date.now();
  
  try {
    const {
      q = '', type, category, status, zone,
      min, max, lat, lng, radius, tags,
      dateFrom, dateTo, sort = 'relevance', page = 1, limit = 10
    } = req.query;

    if (q && q.length > MAX_QUERY_LENGTH) {
      return res.status(400).json({ error: 'BAD_REQUEST', message: `El parámetro q no puede exceder ${MAX_QUERY_LENGTH} caracteres` });
    }

    const parsedPage = Math.max(1, parseInt(page) || 1);
    const parsedLimit = Math.min(MAX_LIMIT, Math.max(1, parseInt(limit) || 10));

    if (!ALLOWED_SORT.includes(sort)) {
      return res.status(400).json({ error: 'INVALID_SORT', message: `Sort debe ser uno de: ${ALLOWED_SORT.join(', ')}` });
    }

    const parsedMin = min !== undefined ? parseFloat(min) : null;
    const parsedMax = max !== undefined ? parseFloat(max) : null;

    if (min && isNaN(parsedMin)) return res.status(400).json({ error: 'INVALID_MIN', message: 'min debe ser un número válido' });
    if (max && isNaN(parsedMax)) return res.status(400).json({ error: 'INVALID_MAX', message: 'max debe ser un número válido' });
    if (parsedMin !== null && parsedMax !== null && parsedMin > parsedMax) {
      return res.status(400).json({ error: 'INVALID_RANGE', message: 'min no puede ser mayor que max' });
    }

    const parsedLat = lat !== undefined ? parseFloat(lat) : null;
    const parsedLng = lng !== undefined ? parseFloat(lng) : null;
    const parsedRadius = radius !== undefined ? parseFloat(radius) : null;

    let allResults = [];

    // Empresas
    if (!type || type === 'empresa') {
      let query = supabase.from('empresas').select('*, zona:zonas(nombre)', { count: 'exact' });
      if (q) query = query.or(`nombre.ilike.%${q}%,razon_social.ilike.%${q}%,rfc.ilike.%${q}%`);
      if (zone) query = query.eq('zona_id', zone);
      if (status) query = query.eq('estatus', status);
      if (dateFrom) query = query.gte('created_at', dateFrom);
      if (dateTo) query = query.lte('created_at', dateTo);
      const { data, error } = await query.limit(100);
      if (!error && data) {
        allResults.push(...data.map(e => ({
          id: `EMP-${e.id}`, type: 'empresa', title: e.nombre,
          description: `RFC: ${e.rfc || 'N/A'} · ${e.direccion || ''}`,
          category: 'Empresa', subcategory: e.estatus,
          zone: e.zona?.nombre || 'No especificada',
          tags: ['empresa', e.estatus], value: null, unit: null,
          status: e.estatus === 'activa' ? 'BUENO' : 'MODERADO',
          date: e.created_at, location: { lat: e.latitud, lng: e.longitud }
        })));
      }
    }

    // Sensores
    if (!type || type === 'sensor') {
      let query = supabase.from('sensores').select('*, zona:zonas(nombre), empresa:empresas(nombre)', { count: 'exact' }).eq('activo', true);
      if (q) query = query.or(`codigo.ilike.%${q}%,modelo.ilike.%${q}%`);
      if (zone) query = query.eq('zona_id', zone);
      if (dateFrom) query = query.gte('created_at', dateFrom);
      if (dateTo) query = query.lte('created_at', dateTo);
      const { data, error } = await query.limit(100);
      if (!error && data) {
        allResults.push(...data.map(s => ({
          id: `SEN-${s.id}`, type: 'sensor', title: `Sensor ${s.codigo}`,
          description: `Modelo: ${s.modelo || 'N/A'} · ${s.zona?.nombre || 'Zona no especificada'}`,
          category: 'Sensor Ambiental', subcategory: s.tipo || 'General',
          zone: s.zona?.nombre, tags: ['sensor', s.activo ? 'activo' : 'inactivo'],
          value: s.ultima_lectura, unit: s.unidad,
          status: s.estado === 'critico' ? 'CRITICO' : s.estado === 'alto' ? 'ALTO' : 'BUENO',
          date: s.created_at, location: { lat: s.latitud, lng: s.longitud }
        })));
      }
    }

    // Contaminantes
    if (!type || type === 'contaminante') {
      let query = supabase.from('contaminantes').select('*', { count: 'exact' });
      if (q) query = query.or(`nombre.ilike.%${q}%,formula.ilike.%${q}%`);
      if (category) query = query.eq('categoria', category);
      if (parsedMin !== null) query = query.gte('limite_permitido', parsedMin);
      if (parsedMax !== null) query = query.lte('limite_permitido', parsedMax);
      if (dateFrom) query = query.gte('created_at', dateFrom);
      if (dateTo) query = query.lte('created_at', dateTo);
      const { data, error } = await query.limit(100);
      if (!error && data) {
        allResults.push(...data.map(c => ({
          id: `CON-${c.id}`, type: 'contaminante', title: c.nombre,
          description: `Límite: ${c.limite_permitido} ${c.unidad} · Fórmula: ${c.formula || 'N/A'}`,
          category: 'Contaminante', subcategory: c.categoria || 'General', zone: 'Global',
          tags: ['contaminante', c.unidad, c.categoria].filter(Boolean),
          value: c.limite_permitido, unit: c.unidad,
          status: c.limite_permitido > 100 ? 'CRITICO' : c.limite_permitido > 50 ? 'ALTO' : c.limite_permitido > 20 ? 'MODERADO' : 'BUENO',
          date: c.created_at
        })));
      }
    }

    // Mediciones por coordenadas
    if (parsedLat && parsedLng && parsedRadius) {
      const { data: mediciones, error } = await supabase.rpc('search_mediciones_nearby', {
        user_lat: parsedLat, user_lng: parsedLng, user_radius: parsedRadius,
        search_text: q || null, min_val: parsedMin, max_val: parsedMax
      });
      if (!error && mediciones) {
        allResults.push(...mediciones.map(m => ({
          id: `MED-${m.id}`, type: 'medicion', title: `Medición ${m.codigo_sensor || ''}`,
          description: `Valor: ${m.valor} ${m.unidad} · ${m.zona}`,
          category: 'Medición', subcategory: m.tipo, zone: m.zona,
          tags: ['medicion', m.tipo], value: m.valor, unit: m.unidad,
          status: m.nivel === 'critico' ? 'CRITICO' : m.nivel === 'alto' ? 'ALTO' : 'MODERADO',
          date: m.fecha, location: { lat: m.latitud, lng: m.longitud }
        })));
      }
    }

    // Filtro por tags
    if (tags) {
      const tagList = tags.split(',').map(t => t.trim().toLowerCase());
      allResults = allResults.filter(item =>
        tagList.some(tag => item.tags.some(t => t.toLowerCase().includes(tag)))
      );
    }

    // Ordenamiento
    const statusOrder = { CRITICO: 4, ALTO: 3, MODERADO: 2, BUENO: 1 };
    allResults.sort((a, b) => {
      switch (sort) {
        case 'newest': return new Date(b.date) - new Date(a.date);
        case 'oldest': return new Date(a.date) - new Date(b.date);
        case 'highest': return (b.value || 0) - (a.value || 0);
        case 'lowest': return (a.value || 0) - (b.value || 0);
        case 'status_desc': return (statusOrder[b.status] || 0) - (statusOrder[a.status] || 0);
        case 'status_asc': return (statusOrder[a.status] || 0) - (statusOrder[b.status] || 0);
        default:
          if (q) {
            const qLower = q.toLowerCase();
            const score = item => (item.title.toLowerCase().includes(qLower) ? 5 : 0) +
              (item.description.toLowerCase().includes(qLower) ? 3 : 0) +
              (item.tags.some(t => t.toLowerCase().includes(qLower)) ? 2 : 0);
            return score(b) - score(a);
          }
          return new Date(b.date) - new Date(a.date);
      }
    });

    // Paginación
    const start = (parsedPage - 1) * parsedLimit;
    const paginatedResults = allResults.slice(start, start + parsedLimit);

    const total = allResults.length;
    const totalPages = Math.ceil(total / parsedLimit);

    return res.json({
      status: 'success',
      query: q || null,
      items: paginatedResults,
      total,
      page: parsedPage,
      totalPages,
      hasNext: start + parsedLimit < total,
      hasPrev: parsedPage > 1,
      took: Date.now() - startTime,
      filters: { type: type || 'all', category: category || null, status: status || null, zone: zone || null },
    });

  } catch (error) {
    console.error('Search API Error:', error);
    return res.status(500).json({
      status: 'error', error: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Error interno del servidor',
      timestamp: new Date().toISOString()
    });
  }
});

// Categorías → GET /api/search/categories
router.get('/categories', async (req, res) => {
  try {
    const categories = [
      { id: 'empresa', name: 'Empresas', count: await getCount('empresas') },
      { id: 'sensor', name: 'Sensores', count: await getCount('sensores') },
      { id: 'contaminante', name: 'Contaminantes', count: await getCount('contaminantes') },
      { id: 'medicion', name: 'Mediciones', count: await getCount('mediciones') }
    ];
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
});

// Zonas → GET /api/search/zones
router.get('/zones', async (req, res) => {
  try {
    const { data } = await supabase.from('zonas').select('nombre, id');
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener zonas' });
  }
});

async function getCount(table) {
  try {
    const { count } = await supabase.from(table).select('*', { count: 'exact', head: true });
    return count || 0;
  } catch { return 0; }
}

export default router;