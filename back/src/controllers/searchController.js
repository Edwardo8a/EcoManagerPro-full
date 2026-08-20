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

// Función para obtener el rol del usuario de manera segura
function getUserRole(req) {
  // Priorizar diferentes fuentes de información del rol
  if (req.user && req.user.role) return req.user.role;
  if (req.user && req.user.rol) return req.user.rol;
  if (req.headers['x-user-role']) return req.headers['x-user-role'];
  return 'ciudadano'; // Default
}

function getUserId(req) {
  if (req.user && req.user.id) return req.user.id;
  if (req.userId) return req.userId;
  if (req.headers['x-user-id']) return req.headers['x-user-id'];
  return null;
}

function getEmpresaId(req) {
  if (req.user && req.user.empresa_id) return req.user.empresa_id;
  if (req.headers['x-empresa-id']) return req.headers['x-empresa-id'];
  return null;
}

// Búsqueda principal con permisos por rol
router.get('/', async (req, res) => {
  const startTime = Date.now();
  
  try {
    const {
      q = '', type, category, status, zone,
      min, max, lat, lng, radius, tags,
      dateFrom, dateTo, sort = 'relevance', page = 1, limit = 10
    } = req.query;

    const userRole = getUserRole(req);
    const userId = getUserId(req);
    const userEmpresaId = getEmpresaId(req);

    console.log('🔍 Search request:', { 
      role: userRole, 
      userId, 
      userEmpresaId,
      query: q,
      type,
      hasUser: !!req.user 
    });

    // Validaciones
    if (q && q.length > MAX_QUERY_LENGTH) {
      return res.status(400).json({ 
        status: 'error',
        error: 'BAD_REQUEST', 
        message: `El parámetro q no puede exceder ${MAX_QUERY_LENGTH} caracteres` 
      });
    }

    const parsedPage = Math.max(1, parseInt(page) || 1);
    const parsedLimit = Math.min(MAX_LIMIT, Math.max(1, parseInt(limit) || 10));

    if (!ALLOWED_SORT.includes(sort)) {
      return res.status(400).json({ 
        status: 'error',
        error: 'INVALID_SORT', 
        message: `Sort debe ser uno de: ${ALLOWED_SORT.join(', ')}` 
      });
    }

    const parsedMin = min !== undefined && min !== '' ? parseFloat(min) : null;
    const parsedMax = max !== undefined && max !== '' ? parseFloat(max) : null;

    if (min && isNaN(parsedMin)) {
      return res.status(400).json({ error: 'INVALID_MIN', message: 'min debe ser un número válido' });
    }
    if (max && isNaN(parsedMax)) {
      return res.status(400).json({ error: 'INVALID_MAX', message: 'max debe ser un número válido' });
    }
    if (parsedMin !== null && parsedMax !== null && parsedMin > parsedMax) {
      return res.status(400).json({ error: 'INVALID_RANGE', message: 'min no puede ser mayor que max' });
    }

    let allResults = [];

    // ============================================
    // 1. EMPRESAS
    // ============================================
    if (!type || type === 'empresa') {
      try {
        let query = supabase.from('empresas').select(`
          *,
          zona:zonas(nombre)
        `);
        
        // Filtros por rol
        if (userRole === 'empresa' && userEmpresaId) {
          query = query.eq('id', userEmpresaId);
        } else if (userRole === 'ciudadano') {
          query = query.eq('estatus', 'activa');
        }
        // Gobierno ve todas

        // Filtros de búsqueda
        if (q && q.trim()) {
          query = query.or(`nombre.ilike.%${q}%,razon_social.ilike.%${q}%,rfc.ilike.%${q}%,giro.ilike.%${q}%`);
        }
        if (zone && zone !== '') {
          query = query.eq('zona_id', zone);
        }
        if (status && status !== '') {
          query = query.eq('estatus', status);
        }
        if (dateFrom) query = query.gte('created_at', dateFrom);
        if (dateTo) query = query.lte('created_at', dateTo);
        
        const { data, error } = await query.limit(100);
        
        if (!error && data && data.length > 0) {
          const empresasResults = data.map(e => ({
            id: `EMP-${e.id}`,
            realId: e.id,
            type: 'empresa',
            title: e.nombre,
            description: `Giro: ${e.giro || 'No especificado'} · RFC: ${e.rfc || 'N/A'}`,
            category: 'Empresa',
            subcategory: e.giro || 'General',
            zone: e.zona?.nombre || 'No especificada',
            tags: ['empresa', e.estatus, e.giro].filter(Boolean),
            value: null,
            unit: null,
            status: e.estatus === 'activa' ? 'BUENO' : 'MODERADO',
            date: e.created_at,
            location: e.ubicacion?.coordinates ? { 
              lat: e.ubicacion.coordinates[1], 
              lng: e.ubicacion.coordinates[0] 
            } : null,
            details: { 
              rfc: e.rfc, 
              telefono: e.telefono, 
              email: e.email, 
              direccion: e.direccion,
              razon_social: e.razon_social
            }
          }));
          allResults.push(...empresasResults);
        }
      } catch (err) {
        console.error('Error fetching empresas:', err);
      }
    }

    // ============================================
    // 2. SENSORES
    // ============================================
    if (!type || type === 'sensor') {
      try {
        let query = supabase.from('sensores').select(`
          *,
          zona:zonas(nombre),
          empresa:empresas(nombre)
        `);
        
        // Filtros por rol
        if (userRole === 'empresa' && userEmpresaId) {
          query = query.eq('empresa_id', userEmpresaId);
        }
        // Solo mostrar sensores activos para ciudadanos
        if (userRole === 'ciudadano') {
          query = query.eq('activo', true);
        }

        if (q && q.trim()) {
          query = query.or(`codigo.ilike.%${q}%,modelo.ilike.%${q}%,tipo.ilike.%${q}%`);
        }
        if (zone && zone !== '') {
          query = query.eq('zona_id', zone);
        }
        if (dateFrom) query = query.gte('created_at', dateFrom);
        if (dateTo) query = query.lte('created_at', dateTo);
        
        const { data, error } = await query.limit(100);
        
        if (!error && data && data.length > 0) {
          const sensoresResults = data.map(s => {
            // Determinar estado del sensor
            let sensorStatus = 'BUENO';
            if (s.estado === 'critico') sensorStatus = 'CRITICO';
            else if (s.estado === 'alto') sensorStatus = 'ALTO';
            else if (s.estado === 'moderado') sensorStatus = 'MODERADO';
            
            return {
              id: `SEN-${s.id}`,
              realId: s.id,
              type: 'sensor',
              title: `Sensor ${s.codigo}`,
              description: `Modelo: ${s.modelo || 'N/A'} · Tipo: ${s.tipo || 'General'} · ${s.zona?.nombre || 'Zona no especificada'}`,
              category: 'Sensor Ambiental',
              subcategory: s.tipo || 'General',
              zone: s.zona?.nombre,
              tags: ['sensor', s.activo ? 'activo' : 'inactivo', s.tipo].filter(Boolean),
              value: s.ultima_lectura,
              unit: s.unidad,
              status: sensorStatus,
              date: s.created_at,
              location: s.ubicacion?.coordinates ? { 
                lat: s.ubicacion.coordinates[1], 
                lng: s.ubicacion.coordinates[0] 
              } : null,
              details: { 
                modelo: s.modelo, 
                empresa: s.empresa?.nombre,
                ultima_lectura: s.ultima_lectura,
                tipo: s.tipo
              }
            };
          });
          allResults.push(...sensoresResults);
        }
      } catch (err) {
        console.error('Error fetching sensores:', err);
      }
    }

    // ============================================
    // 3. CONTAMINANTES
    // ============================================
    if (!type || type === 'contaminante') {
      try {
        let query = supabase.from('contaminantes').select('*');
        
        if (q && q.trim()) {
          query = query.or(`nombre.ilike.%${q}%,formula.ilike.%${q}%,categoria.ilike.%${q}%`);
        }
        if (category && category !== '') {
          query = query.eq('categoria', category);
        }
        if (parsedMin !== null) {
          query = query.gte('limite_permitido', parsedMin);
        }
        if (parsedMax !== null) {
          query = query.lte('limite_permitido', parsedMax);
        }
        if (dateFrom) query = query.gte('created_at', dateFrom);
        if (dateTo) query = query.lte('created_at', dateTo);
        
        const { data, error } = await query.limit(100);
        
        if (!error && data && data.length > 0) {
          const contaminantesResults = data.map(c => {
            let contaminanteStatus = 'BUENO';
            const limit = c.limite_permitido || 0;
            if (limit > 100) contaminanteStatus = 'CRITICO';
            else if (limit > 50) contaminanteStatus = 'ALTO';
            else if (limit > 20) contaminanteStatus = 'MODERADO';
            
            return {
              id: `CON-${c.id}`,
              realId: c.id,
              type: 'contaminante',
              title: c.nombre,
              description: `Límite: ${c.limite_permitido} ${c.unidad} · Categoría: ${c.categoria || 'General'}`,
              category: 'Contaminante',
              subcategory: c.categoria || 'General',
              zone: 'Global',
              tags: ['contaminante', c.unidad, c.categoria].filter(Boolean),
              value: c.limite_permitido,
              unit: c.unidad,
              status: contaminanteStatus,
              date: c.created_at,
              details: { 
                formula: c.formula, 
                unidad: c.unidad, 
                limite_permitido: c.limite_permitido,
                categoria: c.categoria
              }
            };
          });
          allResults.push(...contaminantesResults);
        }
      } catch (err) {
        console.error('Error fetching contaminantes:', err);
      }
    }

    // ============================================
    // 4. DENUNCIAS/REPORTES
    // ============================================
    if (!type || type === 'reporte' || type === 'denuncia') {
      try {
        let query = supabase.from('denuncias').select(`
          *,
          usuario:usuarios(nombre, email)
        `);
        
        // Filtros por rol
        if (userRole === 'ciudadano' && userId) {
          query = query.eq('usuario_id', userId);
        }
        
        if (userRole === 'empresa' && userEmpresaId) {
          // Buscar denuncias que mencionen a la empresa
          const { data: empresa } = await supabase
            .from('empresas')
            .select('nombre')
            .eq('id', userEmpresaId)
            .single();
          
          if (empresa && empresa.nombre) {
            query = query.or(`responsable.ilike.%${empresa.nombre}%,descripcion.ilike.%${empresa.nombre}%`);
          } else {
            // Si no hay empresa, no mostrar denuncias
            query = query.eq('id', '00000000-0000-0000-0000-000000000000');
          }
        }

        if (q && q.trim()) {
          query = query.or(`folio.ilike.%${q}%,tipo.ilike.%${q}%,descripcion.ilike.%${q}%,responsable.ilike.%${q}%`);
        }
        if (status && status !== '') {
          query = query.eq('estado', status);
        }
        if (dateFrom) query = query.gte('created_at', dateFrom);
        if (dateTo) query = query.lte('created_at', dateTo);
        
        const { data, error } = await query.limit(100);
        
        if (!error && data && data.length > 0) {
          const denunciasResults = data.map(d => {
            let denunciaStatus = 'ALTO';
            if (d.estado === 'resuelta') denunciaStatus = 'BUENO';
            else if (d.estado === 'en_proceso') denunciaStatus = 'MODERADO';
            
            return {
              id: `DEN-${d.id}`,
              realId: d.id,
              type: 'reporte',
              title: `Denuncia ${d.folio}`,
              description: d.descripcion ? d.descripcion.substring(0, 200) : 'Sin descripción',
              category: 'Denuncia',
              subcategory: d.tipo || 'General',
              zone: d.direccion || 'No especificada',
              tags: ['denuncia', d.tipo, d.estado].filter(Boolean),
              value: null,
              unit: null,
              status: denunciaStatus,
              date: d.created_at,
              location: d.ubicacion?.coordinates ? { 
                lat: d.ubicacion.coordinates[1], 
                lng: d.ubicacion.coordinates[0] 
              } : null,
              details: { 
                folio: d.folio, 
                tipo: d.tipo, 
                urgencia: d.urgencia, 
                usuario: d.usuario?.nombre,
                estado: d.estado,
                telefono_contacto: d.telefono_contacto
              }
            };
          });
          allResults.push(...denunciasResults);
        }
      } catch (err) {
        console.error('Error fetching denuncias:', err);
      }
    }

    // ============================================
    // 5. USUARIOS - Solo gobierno
    // ============================================
    if ((!type || type === 'usuario') && userRole === 'gobierno') {
      try {
        let query = supabase.from('usuarios').select('*, empresa:empresas(nombre)');
        
        if (q && q.trim()) {
          query = query.or(`nombre.ilike.%${q}%,email.ilike.%${q}%,rol.ilike.%${q}%,telefono.ilike.%${q}%`);
        }
        if (dateFrom) query = query.gte('created_at', dateFrom);
        if (dateTo) query = query.lte('created_at', dateTo);
        
        const { data, error } = await query.limit(100);
        
        if (!error && data && data.length > 0) {
          const usuariosResults = data.map(u => ({
            id: `USR-${u.id}`,
            realId: u.id,
            type: 'usuario',
            title: u.nombre,
            description: `Email: ${u.email} · Rol: ${u.rol} · Tel: ${u.telefono || 'N/A'}`,
            category: 'Usuario',
            subcategory: u.rol,
            zone: u.empresa?.nombre || 'No aplica',
            tags: ['usuario', u.rol, u.activo ? 'activo' : 'inactivo'],
            value: null,
            unit: null,
            status: u.activo ? 'BUENO' : 'MODERADO',
            date: u.created_at,
            details: { 
              email: u.email, 
              telefono: u.telefono, 
              rol: u.rol, 
              empresa: u.empresa?.nombre,
              activo: u.activo
            }
          }));
          allResults.push(...usuariosResults);
        }
      } catch (err) {
        console.error('Error fetching usuarios:', err);
      }
    }

    // Filtro por tags
    if (tags && tags !== '') {
      const tagList = tags.split(',').map(t => t.trim().toLowerCase());
      allResults = allResults.filter(item =>
        tagList.some(tag => item.tags.some(t => t.toLowerCase().includes(tag)))
      );
    }

    // Ordenamiento
    const statusOrder = { CRITICO: 4, ALTO: 3, MODERADO: 2, BUENO: 1 };
    allResults.sort((a, b) => {
      switch (sort) {
        case 'newest': 
          return new Date(b.date) - new Date(a.date);
        case 'oldest': 
          return new Date(a.date) - new Date(b.date);
        case 'highest': 
          return (b.value || 0) - (a.value || 0);
        case 'lowest': 
          return (a.value || 0) - (b.value || 0);
        case 'status_desc': 
          return (statusOrder[b.status] || 0) - (statusOrder[a.status] || 0);
        case 'status_asc': 
          return (statusOrder[a.status] || 0) - (statusOrder[b.status] || 0);
        default: // relevance
          if (q && q.trim()) {
            const qLower = q.toLowerCase();
            const score = item => {
              let score = 0;
              if (item.title?.toLowerCase().includes(qLower)) score += 5;
              if (item.description?.toLowerCase().includes(qLower)) score += 3;
              if (item.tags?.some(t => t.toLowerCase().includes(qLower))) score += 2;
              return score;
            };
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

    // Respuesta exitosa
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
      filters: { 
        type: type || 'all', 
        category: category || null, 
        status: status || null, 
        zone: zone || null 
      },
      userRole
    });

  } catch (error) {
    console.error('Search API Error:', error);
    return res.status(500).json({
      status: 'error', 
      error: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Error interno del servidor',
      timestamp: new Date().toISOString()
    });
  }
});

// Sugerencias en tiempo real
router.get('/suggestions', async (req, res) => {
  try {
    const { q, type } = req.query;
    const userRole = getUserRole(req);
    const userEmpresaId = getEmpresaId(req);
    
    if (!q || q.length < 2) {
      return res.json({ suggestions: [] });
    }

    const suggestions = new Set();
    
    // Sugerencias de empresas
    if (!type || type === 'empresa') {
      try {
        let query = supabase.from('empresas').select('nombre');
        if (userRole === 'empresa' && userEmpresaId) {
          query = query.eq('id', userEmpresaId);
        }
        if (userRole === 'ciudadano') {
          query = query.eq('estatus', 'activa');
        }
        
        const { data } = await query.ilike('nombre', `%${q}%`).limit(5);
        data?.forEach(e => suggestions.add(e.nombre));
      } catch (err) {
        console.error('Error fetching empresa suggestions:', err);
      }
    }
    
    // Sugerencias de contaminantes
    if (!type || type === 'contaminante') {
      try {
        const { data } = await supabase
          .from('contaminantes')
          .select('nombre')
          .ilike('nombre', `%${q}%`)
          .limit(5);
        data?.forEach(c => suggestions.add(c.nombre));
      } catch (err) {
        console.error('Error fetching contaminante suggestions:', err);
      }
    }
    
    // Sugerencias de zonas
    try {
      const { data: zonas } = await supabase
        .from('zonas')
        .select('nombre')
        .ilike('nombre', `%${q}%`)
        .limit(3);
      zonas?.forEach(z => suggestions.add(z.nombre));
    } catch (err) {
      console.error('Error fetching zone suggestions:', err);
    }
    
    res.json({ suggestions: Array.from(suggestions).slice(0, 10) });
  } catch (error) {
    console.error('Error en suggestions:', error);
    res.status(500).json({ error: 'Error al obtener sugerencias' });
  }
});

// Categorías según rol
router.get('/categories', async (req, res) => {
  try {
    const userRole = getUserRole(req);
    const userId = getUserId(req);
    const userEmpresaId = getEmpresaId(req);
    
    let categories = [];
    
    switch(userRole) {
      case 'gobierno':
        categories = [
          { id: 'empresa', name: 'Empresas', icon: 'Building2' },
          { id: 'sensor', name: 'Sensores', icon: 'Microscope' },
          { id: 'contaminante', name: 'Contaminantes', icon: 'Cloud' },
          { id: 'medicion', name: 'Mediciones', icon: 'TrendingUp' },
          { id: 'reporte', name: 'Denuncias', icon: 'AlertCircle' },
          { id: 'usuario', name: 'Usuarios', icon: 'Users' }
        ];
        break;
      case 'empresa':
        categories = [
          { id: 'empresa', name: 'Mi Empresa', icon: 'Building2' },
          { id: 'sensor', name: 'Mis Sensores', icon: 'Microscope' },
          { id: 'contaminante', name: 'Contaminantes', icon: 'Cloud' },
          { id: 'reporte', name: 'Denuncias Relacionadas', icon: 'AlertCircle' }
        ];
        break;
      case 'ciudadano':
        categories = [
          { id: 'empresa', name: 'Empresas', icon: 'Building2' },
          { id: 'sensor', name: 'Sensores Públicos', icon: 'Microscope' },
          { id: 'contaminante', name: 'Contaminantes', icon: 'Cloud' },
          { id: 'reporte', name: 'Mis Denuncias', icon: 'AlertCircle' }
        ];
        break;
      default:
        categories = [
          { id: 'empresa', name: 'Empresas', icon: 'Building2' },
          { id: 'contaminante', name: 'Contaminantes', icon: 'Cloud' }
        ];
    }
    
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
});

// Zonas
router.get('/zones', async (req, res) => {
  try {
    const { data } = await supabase.from('zonas').select('nombre, id');
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching zones:', error);
    res.status(500).json({ error: 'Error al obtener zonas' });
  }
});

// Estados para denuncias
router.get('/statuses', async (req, res) => {
  res.json([
    { id: 'pendiente', name: 'Pendiente' },
    { id: 'en_proceso', name: 'En Proceso' },
    { id: 'resuelta', name: 'Resuelta' },
    { id: 'rechazada', name: 'Rechazada' }
  ]);
});

export default router;