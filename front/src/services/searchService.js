// front/src/services/searchService.js
import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

let abortController = null;

export async function searchAPI(params) {
  // Cancelar búsqueda anterior si existe
  if (abortController) {
    abortController.abort();
  }
  
  abortController = new AbortController();
  
  // Limpiar parámetros vacíos
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const url = `${API_ENDPOINTS.search}${queryString ? `?${queryString}` : ''}`;

  try {
    const res = await fetch(url, { 
      headers: getAuthHeaders(),
      signal: abortController.signal
    });

    if (!res.ok) {
      let errorMessage = `Error ${res.status}`;
      try {
        const err = await res.json();
        errorMessage = err.message || errorMessage;
      } catch (e) {
        // Si no se puede parsear JSON, usar texto
        const text = await res.text();
        errorMessage = text || errorMessage;
      }
      throw new Error(errorMessage);
    }

    const data = await res.json();
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      return null; // Búsqueda cancelada
    }
    throw error;
  }
}

// Búsqueda en tiempo real con debounce integrado
let searchTimeout = null;
let currentSearchId = 0;

export function debouncedSearch(params, callback, delay = 300) {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  
  const searchId = ++currentSearchId;
  
  searchTimeout = setTimeout(async () => {
    try {
      const results = await searchAPI(params);
      if (searchId === currentSearchId && results) {
        callback(null, results);
      }
    } catch (error) {
      if (searchId === currentSearchId) {
        callback(error, null);
      }
    }
  }, delay);
  
  return () => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
  };
}

// Sugerencias en tiempo real
export async function getSuggestions(query, type = '') {
  if (!query || query.length < 2) return [];
  
  const url = `${API_ENDPOINTS.search}/suggestions?q=${encodeURIComponent(query)}${type ? `&type=${type}` : ''}`;
  
  try {
    const res = await fetch(url, { headers: getAuthHeaders() });
    if (!res.ok) return [];
    const data = await res.json();
    return data.suggestions || [];
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    return [];
  }
}

export async function getCategories() {
  try {
    const res = await fetch(`${API_ENDPOINTS.search}/categories`, {
      headers: getAuthHeaders(),
    });

    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data = await res.json();
    return data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export async function getZones() {
  try {
    const res = await fetch(`${API_ENDPOINTS.search}/zones`, {
      headers: getAuthHeaders(),
    });

    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data = await res.json();
    return data.map(z => z.nombre);
  } catch (error) {
    console.error('Error fetching zones:', error);
    return [];
  }
}

export async function getStatuses() {
  try {
    const res = await fetch(`${API_ENDPOINTS.search}/statuses`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(`Error ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error('Error fetching statuses:', error);
    return [];
  }
}