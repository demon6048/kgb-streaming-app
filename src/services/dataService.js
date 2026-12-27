// ==========================================
// COORDINADOR HÍBRIDO: FIREBASE (JEFE) + GOOGLE SHEETS (EMPLEADO)
// ==========================================
import { fetchDataFromSheetsApi, syncToSheetsApi } from './sheetsApi';
import {
  COLLECTIONS,
  saveDocToFirestore,
  deleteDocFromFirestore,
  batchWriteToFirestore
} from './firebaseApi';
import { serializePlantillaForSheets } from './utils';

// Cola secuencial en segundo plano para Google Sheets
// Evita choques cuando guardas varias llaves o perfiles seguidos sin hacerte esperar.
const sheetsQueue = [];
let isProcessingSheetsQueue = false;
let sheetsStatusListener = null;

export const setSheetsBackupStatusListener = (listener) => {
  sheetsStatusListener = listener;
};

const notifySheetsStatus = (status, pendingCount = sheetsQueue.length) => {
  if (typeof sheetsStatusListener === 'function') {
    sheetsStatusListener(status, pendingCount);
  }
};

const processSheetsQueue = async () => {
  if (isProcessingSheetsQueue) return;
  isProcessingSheetsQueue = true;

  while (sheetsQueue.length > 0) {
    const task = sheetsQueue.shift();
    notifySheetsStatus('respaldando', sheetsQueue.length + 1);
    try {
      await syncToSheetsApi(task.accion, task.payload);
    } catch (err) {
      console.warn(`[Sheets Empleado] Fallo respaldo en segundo plano (${task.accion}):`, err);
      notifySheetsStatus('error', sheetsQueue.length);
      isProcessingSheetsQueue = false;
      return;
    }
  }

  isProcessingSheetsQueue = false;
  notifySheetsStatus('ok', 0);
};

const enqueueSheetsMirror = (accion, payload) => {
  sheetsQueue.push({ accion, payload });
  notifySheetsStatus('respaldando', sheetsQueue.length);
  // Ejecutamos sin await para NO bloquear la interfaz del usuario
  void processSheetsQueue();
};

// ==========================================
// ESCRITURA PRINCIPAL: 1° FIREBASE (YA) -> 2° SHEETS (SEGUNDO PLANO)
// ==========================================
export const executeHybridSync = async (accion, payload) => {
  // 1. EL JEFE: Guarda inmediatamente en Firebase Firestore
  if (accion === 'guardarCliente') {
    await saveDocToFirestore(COLLECTIONS.clientes, payload);
  } else if (accion === 'eliminarCliente') {
    await deleteDocFromFirestore(COLLECTIONS.clientes, payload?.id);
  } else if (accion === 'guardarMaster') {
    await saveDocToFirestore(COLLECTIONS.masters, payload);
  } else if (accion === 'eliminarMaster') {
    await deleteDocFromFirestore(COLLECTIONS.masters, payload?.id);
  } else if (accion === 'guardarLlave') {
    await saveDocToFirestore(COLLECTIONS.stockAV, payload);
  } else if (accion === 'eliminarLlave') {
    await deleteDocFromFirestore(COLLECTIONS.stockAV, payload?.id);
  } else if (accion === 'guardarMultiplesLlaves' && Array.isArray(payload)) {
    await batchWriteToFirestore(COLLECTIONS.stockAV, payload);
  } else if (accion === 'guardarPlantilla') {
    await saveDocToFirestore(COLLECTIONS.plantillas, payload);
  } else if (accion === 'eliminarPlantilla') {
    await deleteDocFromFirestore(COLLECTIONS.plantillas, payload?.id);
  }

  // 2. EL EMPLEADO: Encola la copia silenciosa a Google Sheets (sin bloquear)
  enqueueSheetsMirror(accion, payload);
  return true;
};

// ==========================================
// MIGRACIÓN EN 1 CLIC: GOOGLE SHEETS -> FIREBASE
// ==========================================
export const migrateFromSheetsToFirebase = async (onProgress = null) => {
  if (onProgress) onProgress('Leyendo base actual desde Google Sheets...');
  const sheetsData = await fetchDataFromSheetsApi();

  const counts = {
    clientes: 0,
    masters: 0,
    stockAV: 0,
    plantillas: 0,
    integrantes: 0
  };

  if (sheetsData.clientes?.length > 0) {
    if (onProgress) onProgress(`Subiendo ${sheetsData.clientes.length} clientes a Firebase...`);
    counts.clientes = await batchWriteToFirestore(COLLECTIONS.clientes, sheetsData.clientes);
  }
  if (sheetsData.masters?.length > 0) {
    if (onProgress) onProgress(`Subiendo ${sheetsData.masters.length} cuentas máster...`);
    counts.masters = await batchWriteToFirestore(COLLECTIONS.masters, sheetsData.masters);
  }
  if (sheetsData.stockAV?.length > 0) {
    if (onProgress) onProgress(`Subiendo ${sheetsData.stockAV.length} llaves de antivirus...`);
    counts.stockAV = await batchWriteToFirestore(COLLECTIONS.stockAV, sheetsData.stockAV);
  }
  if (sheetsData.plantillas?.length > 0) {
    if (onProgress) onProgress(`Subiendo ${sheetsData.plantillas.length} plantillas de catálogo...`);
    const serialized = sheetsData.plantillas.map(serializePlantillaForSheets);
    counts.plantillas = await batchWriteToFirestore(COLLECTIONS.plantillas, serialized);
  }
  if (sheetsData.integrantes?.length > 0) {
    if (onProgress) onProgress(`Subiendo ${sheetsData.integrantes.length} integrantes...`);
    counts.integrantes = await batchWriteToFirestore(COLLECTIONS.integrantes, sheetsData.integrantes);
  }

  return counts;
};

// ==========================================
// RESPALDO TOTAL MANUAL: FIREBASE -> GOOGLE SHEETS (EXCEL)
// ==========================================
export const backupAllFirebaseToSheets = async (
  { clientes = [], cuentasMaster = [], stockAV = [], plantillas = [] },
  onProgress = null
) => {
  let done = 0;
  const total = clientes.length + cuentasMaster.length + stockAV.length + plantillas.length;

  const step = (label) => {
    done++;
    if (onProgress) onProgress(`${label} (${done}/${total})`);
  };

  for (const c of clientes) {
    step('Respaldando clientes');
    await syncToSheetsApi('guardarCliente', c);
  }
  for (const m of cuentasMaster) {
    step('Respaldando cuentas máster');
    await syncToSheetsApi('guardarMaster', m);
  }
  if (stockAV.length > 0) {
    if (onProgress) onProgress(`Respaldando ${stockAV.length} llaves de antivirus...`);
    await syncToSheetsApi('guardarMultiplesLlaves', stockAV);
    done += stockAV.length;
  }
  for (const p of plantillas) {
    step('Respaldando catálogo');
    await syncToSheetsApi('guardarPlantilla', serializePlantillaForSheets(p));
  }

  notifySheetsStatus('ok', 0);
  return total;
};
