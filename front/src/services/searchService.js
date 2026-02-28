// front/src/services/searchService.js
import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

export async function searchAPI(params) {
  // Limpiar parámetros vacíos
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const url = `${API_ENDPOINTS.search}${queryString ? `?${queryString}` : ''}`;

  const res = await fetch(url, { headers: getAuthHeaders() });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }

  return res.json();
}

export async function getCategories() {
  const res = await fetch(`${API_ENDPOINTS.search}/categories`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) throw new Error(`Error ${res.status}`);
  const data = await res.json();
  // Extraer solo los nombres de las categorías
  return data.map(c => c.name);
}

export async function getZones() {
  const res = await fetch(`${API_ENDPOINTS.search}/zones`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) throw new Error(`Error ${res.status}`);
  const data = await res.json();
  // Extraer solo los nombres de las zonas
  return data.map(z => z.nombre);
}