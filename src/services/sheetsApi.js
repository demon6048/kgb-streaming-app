// ==========================================
// SERVICIO DE SINCRONIZACIÓN CON GOOGLE SHEETS
// ==========================================
import { SCRIPT_URL } from '../config/constants';
import { normalizePlantilla } from './utils';

export const fetchDataFromSheetsApi = async () => {
  if (!SCRIPT_URL) throw new Error('SCRIPT_URL no configurada');
  const fetchUrl = `${SCRIPT_URL}?nocache=${new Date().getTime()}`;
  const response = await fetch(fetchUrl);
  const text = await response.text();
  const data = JSON.parse(text);
  return {
    clientes: data.clientes || [],
    masters: data.masters || [],
    stockAV: data.stockAV || [],
    plantillas: (data.plantillas || []).map(normalizePlantilla),
    integrantes: data.integrantes && data.integrantes.length > 0 ? data.integrantes : null,
    cumpleanos: data.cumpleanos || []
  };
};

export const syncToSheetsApi = async (accion, payload) => {
  const response = await fetch(SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ accion, action: accion, datos: payload, payload })
  });
  const text = await response.text();
  const result = JSON.parse(text);
  if (result.exito || result.status === 'success') {
    return { ok: true, result };
  }
  throw new Error(result.mensaje || result.message || 'Error desconocido al sincronizar');
};
