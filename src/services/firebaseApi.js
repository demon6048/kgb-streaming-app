// ==========================================
// SERVICIO FIREBASE FIRESTORE (EL JEFE - TIEMPO REAL)
// ==========================================
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { normalizePlantilla } from './utils';

export const COLLECTIONS = {
  clientes: 'clientes',
  masters: 'masters',
  stockAV: 'stockAV',
  plantillas: 'plantillas',
  integrantes: 'integrantes',
  cumpleanos: 'cumpleanos'
};

// Limpia valores undefined (Firestore no los acepta) y garantiza un ID válido
export const sanitizeDocData = (obj) => {
  const clean = {};
  Object.entries(obj || {}).forEach(([key, value]) => {
    if (value !== undefined) {
      clean[key] = value;
    }
  });
  return clean;
};

export const makeSafeDocId = (rawId, prefix = 'DOC') => {
  const base = String(rawId || '').trim().replace(/\//g, '_');
  if (base) return base;
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
};

export const saveDocToFirestore = async (collectionName, data) => {
  const safeId = makeSafeDocId(data?.id, collectionName.toUpperCase());
  const cleanData = sanitizeDocData({ ...data, id: safeId, _updatedAt: Date.now() });
  const ref = doc(db, collectionName, safeId);
  await setDoc(ref, cleanData, { merge: true });
  return cleanData;
};

export const deleteDocFromFirestore = async (collectionName, id) => {
  if (!id) return;
  const safeId = makeSafeDocId(id);
  const ref = doc(db, collectionName, safeId);
  await deleteDoc(ref);
};

// Escritura masiva segura en lotes de 450 documentos (límite de Firestore = 500)
export const batchWriteToFirestore = async (collectionName, items = []) => {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const CHUNK_SIZE = 450;
  let totalWritten = 0;

  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const chunk = items.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    chunk.forEach((item, idx) => {
      const safeId = makeSafeDocId(item?.id, `${collectionName.toUpperCase()}_${i + idx}`);
      const ref = doc(db, collectionName, safeId);
      const cleanData = sanitizeDocData({ ...item, id: safeId, _updatedAt: Date.now() });
      batch.set(ref, cleanData, { merge: true });
      totalWritten++;
    });
    await batch.commit();
  }
  return totalWritten;
};

// Suscripción en tiempo real a las 5 colecciones operativas
export const subscribeToAllCollections = ({
  onClientes,
  onMasters,
  onStockAV,
  onPlantillas,
  onIntegrantes,
  onInitialLoadComplete,
  onError
}) => {
  const loadedFlags = {
    clientes: false,
    masters: false,
    stockAV: false,
    plantillas: false,
    integrantes: false
  };
  let initialNotified = false;

  const checkAllLoaded = () => {
    if (initialNotified) return;
    const allReady = Object.values(loadedFlags).every(Boolean);
    if (allReady) {
      initialNotified = true;
      if (onInitialLoadComplete) onInitialLoadComplete();
    }
  };

  const handleErr = (colName, err) => {
    console.error(`[Firebase] Error en colección ${colName}:`, err);
    if (onError) onError(err, colName);
  };

  const unsubClientes = onSnapshot(
    collection(db, COLLECTIONS.clientes),
    (snapshot) => {
      const rows = snapshot.docs.map((d) => ({ ...d.data(), id: d.data().id || d.id }));
      onClientes(rows);
      loadedFlags.clientes = true;
      checkAllLoaded();
    },
    (err) => handleErr('clientes', err)
  );

  const unsubMasters = onSnapshot(
    collection(db, COLLECTIONS.masters),
    (snapshot) => {
      const rows = snapshot.docs.map((d) => ({ ...d.data(), id: d.data().id || d.id }));
      onMasters(rows);
      loadedFlags.masters = true;
      checkAllLoaded();
    },
    (err) => handleErr('masters', err)
  );

  const unsubStock = onSnapshot(
    collection(db, COLLECTIONS.stockAV),
    (snapshot) => {
      const rows = snapshot.docs.map((d) => ({ ...d.data(), id: d.data().id || d.id }));
      onStockAV(rows);
      loadedFlags.stockAV = true;
      checkAllLoaded();
    },
    (err) => handleErr('stockAV', err)
  );

  const unsubPlantillas = onSnapshot(
    collection(db, COLLECTIONS.plantillas),
    (snapshot) => {
      const rows = snapshot.docs.map((d) => normalizePlantilla({ ...d.data(), id: d.data().id || d.id }));
      onPlantillas(rows);
      loadedFlags.plantillas = true;
      checkAllLoaded();
    },
    (err) => handleErr('plantillas', err)
  );

  const unsubIntegrantes = onSnapshot(
    collection(db, COLLECTIONS.integrantes),
    (snapshot) => {
      const rows = snapshot.docs.map((d) => ({ ...d.data(), id: d.data().id || d.id }));
      if (rows.length > 0) onIntegrantes(rows);
      loadedFlags.integrantes = true;
      checkAllLoaded();
    },
    (err) => handleErr('integrantes', err)
  );

  return () => {
    unsubClientes();
    unsubMasters();
    unsubStock();
    unsubPlantillas();
    unsubIntegrantes();
  };
};
