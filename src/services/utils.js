// ==========================================
// UTILIDADES PURAS: FECHAS, PARSERS Y SERIALIZADORES
// ==========================================
import { META_PREFIX } from '../config/constants';

export const getToday = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

export const parseDateString = (dateString) => {
  if (!dateString) return null;
  const [y, m, d] = String(dateString).split('T')[0].split('-');
  const parsed = new Date(y, m - 1, d);
  return isNaN(parsed.getTime()) ? null : parsed;
};

export const formatDateToLocal = (dateString) => {
  if (!dateString) return '-';
  const d = parseDateString(dateString);
  if (!d) return '-';
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const getDaysRemaining = (expiryDateString) => {
  if (!expiryDateString) return 0;
  const today = getToday();
  const expDate = parseDateString(expiryDateString);
  if (!expDate) return 0;
  return Math.ceil((expDate - today) / (1000 * 60 * 60 * 24));
};

export const addMonthsToDate = (dateString, months) => {
  const d = parseDateString(dateString) || getToday();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
};

export const addDaysToDate = (dateString, days) => {
  const d = parseDateString(dateString) || getToday();
  d.setDate(d.getDate() + parseInt(days || 0, 10));
  return d.toISOString().split('T')[0];
};

export const parseLicenseText = (text) => {
  if (!text) return null;
  const normalizedText = String(text).replace(/\s+(Máquina\s*:)/gi, '\n$1');
  const lines = normalizedText.split('\n').map(l => l.trim()).filter(l => l);
  if (lines.length === 0) return null;
  const data = {};
  lines.forEach(line => {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) return;
    const lowerKey = line.substring(0, colonIdx).trim().toLowerCase();
    const val = line.substring(colonIdx + 1).trim();
    if (!val) return;

    if (lowerKey.includes('código de la suscripción') || lowerKey.includes('codigo de la suscripcion')) data.codigo = val;
    else if (lowerKey.includes('nombre de usuario')) data.usuario = val;
    else if (lowerKey.includes('nombre del dispositivo')) data.dispositivo = val;
    else if (lowerKey.includes('nombre del puesto')) data.puesto = val;
    else if (lowerKey.includes('nombre de la aplicación') || lowerKey.includes('nombre de la aplicacion')) data.aplicacion = val;
    else if (lowerKey.includes('versión de la aplicación') || lowerKey.includes('version de la aplicacion')) data.version = val;
    else if (lowerKey.includes('sistema operativo')) data.so = val;
    else if (lowerKey.includes('máquina') || lowerKey.includes('maquina')) data.maquina = val;
  });
  return Object.keys(data).length > 0 ? data : null;
};

export const normalizePlantilla = (p) => {
  let rawOfrecer = p.ofrecer;
  if (typeof rawOfrecer === 'string') {
    try { rawOfrecer = JSON.parse(rawOfrecer); } catch (e) { rawOfrecer = [rawOfrecer]; }
  }
  if (!Array.isArray(rawOfrecer)) rawOfrecer = [];

  let meta = {
    precio: p.precio || '',
    reglas: p.reglas || '',
    categoriaCatalogo: p.categoriaCatalogo || 'Streaming'
  };
  const cleanOfrecer = [];

  rawOfrecer.forEach(item => {
    if (typeof item === 'string' && item.startsWith(META_PREFIX)) {
      try {
        const parsed = JSON.parse(item.slice(META_PREFIX.length));
        meta = { ...meta, ...parsed };
      } catch (e) {}
    } else if (typeof item === 'string' && item.trim() !== '') {
      cleanOfrecer.push(item);
    }
  });

  return {
    ...p,
    precio: meta.precio,
    reglas: meta.reglas,
    categoriaCatalogo: meta.categoriaCatalogo,
    ofrecer: cleanOfrecer
  };
};

export const serializePlantillaForSheets = (p) => {
  const cleanOfrecer = (Array.isArray(p.ofrecer) ? p.ofrecer : []).filter(
    item => typeof item === 'string' && !item.startsWith(META_PREFIX) && item.trim() !== ''
  );
  const metaString = META_PREFIX + JSON.stringify({
    precio: p.precio || '',
    reglas: p.reglas || '',
    categoriaCatalogo: p.categoriaCatalogo || 'Streaming'
  });
  return {
    id: p.id,
    nombre: p.nombre,
    beneficios: p.beneficios || '',
    ofrecer: [metaString, ...cleanOfrecer]
  };
};
