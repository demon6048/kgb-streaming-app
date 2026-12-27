// ============================================================================
// PARCHE 1: ARQUITECTURA HÍBRIDA "JEFE + EMPLEADO" (FIREBASE + GOOGLE SHEETS)
// ============================================================================
// Uso en la terminal de VS Code (en la raíz de KGBSTREAMING4.0):
//   node parche-1-firebase-jefe.mjs
//   npm install
//   npm run build
//
// Qué hace este parche de forma segura:
// 1. Crea un backup automático en .backups/backup-pre-parche-1-...
// 2. Agrega la dependencia "firebase" a package.json (si aún no está).
// 3. Crea src/services/firebaseConfig.js con las credenciales de kgbstreamingpanel.
// 4. Crea src/services/firebaseApi.js (Tiempo real + Modo Offline + Lotes).
// 5. Crea src/services/dataService.js (Coordinador Jefe Firebase -> Empleado Sheets).
// 6. Actualiza src/ui/FeedbackUI.jsx y src/App.jsx con:
//    - Sincronización instantánea en tiempo real PC <-> Celular.
//    - Respaldo automático y silencioso en segundo plano a Google Sheets.
//    - Botón de Migración en 1 Clic (Google Sheets -> Firebase) para el Día 1.
//    - Panel "Centro de Base de Datos" para respaldar todo a Excel cuando quieras.
// 7. Mantiene 100% INTACTOS tus 12 módulos en src/modules/.
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const SRC_DIR = path.join(ROOT_DIR, 'src');

const log = (msg) => console.log(`[KGB-PARCHE-1] ${msg}`);
const logOk = (msg) => console.log(`  ✅ ${msg}`);
const logErr = (msg) => console.error(`  ❌ ${msg}`);

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const copyRecursiveSync = (src, dest) => {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src)) {
      copyRecursiveSync(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    ensureDir(path.dirname(dest));
    fs.copyFileSync(src, dest);
  }
};

const createSafetyBackup = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const backupDir = path.join(ROOT_DIR, '.backups', `backup-pre-parche-1-firebase-${stamp}`);
  ensureDir(backupDir);
  copyRecursiveSync(SRC_DIR, path.join(backupDir, 'src'));
  const pkgPath = path.join(ROOT_DIR, 'package.json');
  if (fs.existsSync(pkgPath)) {
    fs.copyFileSync(pkgPath, path.join(backupDir, 'package.json'));
  }
  return backupDir;
};

// ============================================================================
// ARCHIVOS DEL PARCHE 1
// ============================================================================
const PATCH_FILES = {
  // --------------------------------------------------------------------------
  // 1. CONFIGURACIÓN DE FIREBASE (kgbstreamingpanel)
  // --------------------------------------------------------------------------
  'src/services/firebaseConfig.js': `// ==========================================
// CONEXIÓN FIREBASE CLOUD - KGB STREAMING PANEL
// ==========================================
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyDcV-2XkCxdix7i2HFLj1KIEFqFFMiJx68",
  authDomain: "kgbstreamingpanel.firebaseapp.com",
  projectId: "kgbstreamingpanel",
  storageBucket: "kgbstreamingpanel.firebasestorage.app",
  messagingSenderId: "220087750999",
  appId: "1:220087750999:web:3b18708e7b55059a866e12"
};

export const firebaseApp = initializeApp(firebaseConfig);

// Inicializamos Firestore con caché persistente offline y soporte multipestaña.
// Si el navegador está en modo incógnito restringido, cae con seguridad a getFirestore().
let dbInstance;
try {
  dbInstance = initializeFirestore(firebaseApp, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  });
} catch (err) {
  dbInstance = getFirestore(firebaseApp);
}

export const db = dbInstance;
`,

  // --------------------------------------------------------------------------
  // 2. API DE FIRESTORE EN TIEMPO REAL ("EL JEFE")
  // --------------------------------------------------------------------------
  'src/services/firebaseApi.js': `// ==========================================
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
  const base = String(rawId || '').trim().replace(/\\//g, '_');
  if (base) return base;
  return \`\${prefix}_\${Date.now()}_\${Math.random().toString(36).slice(2, 7)}\`;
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
      const safeId = makeSafeDocId(item?.id, \`\${collectionName.toUpperCase()}_\${i + idx}\`);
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
    console.error(\`[Firebase] Error en colección \${colName}:\`, err);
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
`,

  // --------------------------------------------------------------------------
  // 3. COORDINADOR ÚNICO: JEFE (FIREBASE) + EMPLEADO (GOOGLE SHEETS)
  // --------------------------------------------------------------------------
  'src/services/dataService.js': `// ==========================================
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
      console.warn(\`[Sheets Empleado] Fallo respaldo en segundo plano (\${task.accion}):\`, err);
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
    if (onProgress) onProgress(\`Subiendo \${sheetsData.clientes.length} clientes a Firebase...\`);
    counts.clientes = await batchWriteToFirestore(COLLECTIONS.clientes, sheetsData.clientes);
  }
  if (sheetsData.masters?.length > 0) {
    if (onProgress) onProgress(\`Subiendo \${sheetsData.masters.length} cuentas máster...\`);
    counts.masters = await batchWriteToFirestore(COLLECTIONS.masters, sheetsData.masters);
  }
  if (sheetsData.stockAV?.length > 0) {
    if (onProgress) onProgress(\`Subiendo \${sheetsData.stockAV.length} llaves de antivirus...\`);
    counts.stockAV = await batchWriteToFirestore(COLLECTIONS.stockAV, sheetsData.stockAV);
  }
  if (sheetsData.plantillas?.length > 0) {
    if (onProgress) onProgress(\`Subiendo \${sheetsData.plantillas.length} plantillas de catálogo...\`);
    const serialized = sheetsData.plantillas.map(serializePlantillaForSheets);
    counts.plantillas = await batchWriteToFirestore(COLLECTIONS.plantillas, serialized);
  }
  if (sheetsData.integrantes?.length > 0) {
    if (onProgress) onProgress(\`Subiendo \${sheetsData.integrantes.length} integrantes...\`);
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
    if (onProgress) onProgress(\`\${label} (\${done}/\${total})\`);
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
    if (onProgress) onProgress(\`Respaldando \${stockAV.length} llaves de antivirus...\`);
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
`,

  // --------------------------------------------------------------------------
  // 4. UI: INDICADOR HÍBRIDO + MODAL CENTRO DE BASE DE DATOS
  // --------------------------------------------------------------------------
  'src/ui/FeedbackUI.jsx': `import React from 'react';
import {
  Check, RefreshCw, AlertTriangle, Cloud, Gift, X,
  Database, UploadCloud, DownloadCloud, Zap
} from 'lucide-react';

export const SyncIndicator = ({ syncStatus, sheetsBackupStatus = 'ok', sheetsPending = 0, onOpenDbCenter }) => (
  <button
    type="button"
    onClick={onOpenDbCenter}
    title="Abrir Centro de Base de Datos (Firebase + Respaldo Sheets)"
    className="flex items-center gap-1.5 sm:gap-2 cursor-pointer focus:outline-none"
  >
    {/* Indicador Jefe: Firebase Tiempo Real */}
    <div
      className={\`flex items-center text-xs font-bold px-2.5 sm:px-3 py-1.5 rounded-full border transition-colors \${
        syncStatus === 'sincronizado'
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
          : syncStatus === 'error'
          ? 'bg-red-500/20 text-red-300 border-red-400/50'
          : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
      }\`}
    >
      {syncStatus === 'sincronizando' || syncStatus === 'conectando' ? (
        <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
      ) : syncStatus === 'error' ? (
        <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
      ) : (
        <Zap className="w-3.5 h-3.5 mr-1 text-amber-300" />
      )}
      <span className="hidden sm:inline">
        {syncStatus === 'sincronizado'
          ? 'Firebase Vivo'
          : syncStatus === 'error'
          ? 'Error Firebase'
          : 'Conectando...'}
      </span>
      <span className="sm:hidden">
        {syncStatus === 'sincronizado' ? 'FB' : syncStatus === 'error' ? 'Err' : '...'}
      </span>
    </div>

    {/* Indicador Empleado: Google Sheets en Segundo Plano */}
    <div
      className={\`hidden md:flex items-center text-[11px] font-bold px-2.5 py-1.5 rounded-full border \${
        sheetsBackupStatus === 'respaldando'
          ? 'bg-blue-500/15 text-blue-300 border-blue-400/40'
          : sheetsBackupStatus === 'error'
          ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
          : 'bg-white/5 text-slate-300 border-white/15 hover:bg-white/10'
      }\`}
    >
      {sheetsBackupStatus === 'respaldando' ? (
        <>
          <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
          Sheets ({sheetsPending})
        </>
      ) : sheetsBackupStatus === 'error' ? (
        <>
          <AlertTriangle className="w-3 h-3 mr-1 text-amber-400" />
          Respaldo Pend.
        </>
      ) : (
        <>
          <Cloud className="w-3 h-3 mr-1 text-cyan-300" />
          Sheets OK
        </>
      )}
    </div>
  </button>
);

export const DatabaseCenterModal = ({
  isOpen,
  onClose,
  counts,
  syncStatus,
  sheetsBackupStatus,
  busyText,
  onImportFromSheets,
  onBackupToSheets
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 z-[220] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        <div className="p-6 bg-gradient-to-r from-[#070818] via-[#0e1538] to-[#1a0b2e] text-white flex justify-between items-center">
          <div className="flex items-center">
            <div className="p-2.5 bg-cyan-500/20 border border-cyan-400/40 rounded-2xl mr-3">
              <Database className="w-6 h-6 text-cyan-300" />
            </div>
            <div>
              <h3 className="text-lg font-black">Centro de Base de Datos</h3>
              <p className="text-xs text-slate-300">Jefe: Firebase Firestore • Empleado: Google Sheets</p>
            </div>
          </div>
          <button onClick={onClose} disabled={!!busyText} className="p-2 bg-white/10 rounded-full hover:bg-white/20 disabled:opacity-40">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Resumen en vivo */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
              <div className="text-xl font-black text-blue-600">{counts.clientes}</div>
              <div className="text-[11px] font-bold text-slate-500">Clientes</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
              <div className="text-xl font-black text-orange-600">{counts.masters}</div>
              <div className="text-[11px] font-bold text-slate-500">Máster</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
              <div className="text-xl font-black text-purple-600">{counts.stockAV}</div>
              <div className="text-[11px] font-bold text-slate-500">Llaves AV</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
              <div className="text-xl font-black text-emerald-600">{counts.plantillas}</div>
              <div className="text-[11px] font-bold text-slate-500">Catálogo</div>
            </div>
          </div>

          {/* Estado actual */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="font-bold text-slate-600">👑 Firebase (Principal en tiempo real):</span>
              <span className={\`font-black \${syncStatus === 'sincronizado' ? 'text-emerald-600' : syncStatus === 'error' ? 'text-red-600' : 'text-blue-600'}\`}>
                {syncStatus === 'sincronizado' ? 'Conectado y Vivo' : syncStatus === 'error' ? 'Error de Permisos / Red' : 'Conectando...'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold text-slate-600">📋 Google Sheets (Respaldo Excel):</span>
              <span className={\`font-black \${sheetsBackupStatus === 'error' ? 'text-amber-600' : sheetsBackupStatus === 'respaldando' ? 'text-blue-600' : 'text-emerald-600'}\`}>
                {sheetsBackupStatus === 'respaldando' ? 'Copiando en segundo plano...' : sheetsBackupStatus === 'error' ? 'Último respaldo con aviso' : 'Sincronizado en 2do plano'}
              </span>
            </div>
          </div>

          {busyText && (
            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-2xl flex items-center text-blue-900 font-bold text-xs">
              <RefreshCw className="w-4 h-4 mr-2.5 animate-spin flex-shrink-0" />
              <span>{busyText}</span>
            </div>
          )}

          {/* Acciones */}
          <div className="space-y-3">
            <button
              type="button"
              disabled={!!busyText}
              onClick={onImportFromSheets}
              className="w-full p-4 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 disabled:opacity-50 text-white font-black text-sm flex items-center justify-center shadow-md transition-colors"
            >
              <DownloadCloud className="w-5 h-5 mr-2" /> Importar toda mi base: Google Sheets → Firebase
            </button>

            <button
              type="button"
              disabled={!!busyText}
              onClick={onBackupToSheets}
              className="w-full p-4 rounded-2xl bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-black text-sm flex items-center justify-center shadow-md transition-colors"
            >
              <UploadCloud className="w-5 h-5 mr-2" /> Respaldar todo ahora: Firebase → Google Sheets
            </button>
          </div>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            En el uso diario no necesitas presionar estos botones: cada cambio se guarda al instante en <strong>Firebase</strong> y se respalda automáticamente en <strong>Google Sheets</strong> en segundo plano.
          </p>
        </div>
      </div>
    </div>
  );
};

export const ToastContainer = ({ toast }) => {
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-[300]">
      <div className={\`px-6 py-3 rounded-full shadow-2xl font-bold text-sm flex items-center \${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-slate-800 text-white'}\`}>
        <Check className="w-5 h-5 mr-2 text-green-400" />
        {toast.message}
      </div>
    </div>
  );
};

export const ConfirmModal = ({ confirmAction, onClose }) => {
  if (!confirmAction) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/70 z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center">
        <h3 className="text-xl font-bold text-slate-800 mb-2">¿Estás seguro?</h3>
        <p className="text-slate-600 mb-6">{confirmAction.message}</p>
        <div className="flex space-x-3 justify-center">
          <button onClick={onClose} className="px-5 py-2.5 font-bold text-slate-600 hover:bg-slate-100 rounded-xl">
            Cancelar
          </button>
          <button onClick={confirmAction.onConfirm} className="px-6 py-2.5 bg-red-600 text-white rounded-xl font-bold shadow-lg hover:bg-red-700">
            Sí, Ejecutar
          </button>
        </div>
      </div>
    </div>
  );
};

export const EsetGiftModal = ({ client, onSelect, onClose }) => {
  if (!client) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/75 z-[210] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 max-w-md w-full space-y-5">
        <div className="flex justify-between items-start">
          <div className="flex items-center">
            <div className="p-2.5 bg-pink-100 text-pink-600 rounded-2xl mr-3">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800">Regalar ESET Mobile</h3>
              <p className="text-xs text-slate-500 font-bold">Para: {client.nombre}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-slate-600">
          ¿Es un <strong>cliente asiduo / fiel</strong>? Si eliges Asiduo, incluiremos la nota exclusiva invitándolo a reclamar su nueva clave gratis cada mes.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onSelect(client, true)}
            className="py-3 px-4 bg-pink-600 hover:bg-pink-700 text-white font-black rounded-xl text-xs shadow"
          >
            ⭐ Sí, Cliente Asiduo (Mensual)
          </button>
          <button
            type="button"
            onClick={() => onSelect(client, false)}
            className="py-3 px-4 bg-slate-800 hover:bg-slate-900 text-white font-black rounded-xl text-xs shadow"
          >
            🎁 Regalo Único (1 Mes)
          </button>
        </div>
      </div>
    </div>
  );
};
`,

  // --------------------------------------------------------------------------
  // 5. ORQUESTADOR PRINCIPAL CON FIREBASE TIEMPO REAL + SHEETS EMPLEADO
  // --------------------------------------------------------------------------
  'src/App.jsx': `import React, { useState, useEffect, useMemo } from 'react';
import { Menu, DownloadCloud, RefreshCw } from 'lucide-react';
import './index.css';

// Configuración y Servicios Híbridos (Firebase Jefe + Sheets Empleado)
import { parametros, ADMIN_PASSWORD, LOGO_URL } from './config/constants';
import { getToday, getDaysRemaining, addMonthsToDate } from './services/utils';
import { subscribeToAllCollections } from './services/firebaseApi';
import {
  executeHybridSync,
  setSheetsBackupStatusListener,
  migrateFromSheetsToFirebase,
  backupAllFirebaseToSheets
} from './services/dataService';
import { buildStandardWhatsAppMessage, buildEsetGiftMessage, openWhatsApp } from './services/whatsapp';

// Interfaz Compartida (UI)
import KgbNeonLogo from './ui/KgbNeonLogo';
import Sidebar from './ui/Sidebar';
import LoginScreen from './ui/LoginScreen';
import {
  SyncIndicator,
  DatabaseCenterModal,
  ToastContainer,
  ConfirmModal,
  EsetGiftModal
} from './ui/FeedbackUI';
import ClientFormModal from './ui/ClientFormModal';
import WaActionModal from './ui/WaActionModal';

// Módulos Independientes (100% Intactos)
import Dashboard from './modules/Dashboard';
import CatalogoOfertasView from './modules/CatalogoOfertasView';
import RegalosVipHboView from './modules/RegalosVipHboView';
import EngancheConocidosView from './modules/EngancheConocidosView';
import AgradecerRecomendadosView from './modules/AgradecerRecomendadosView';
import StreamingList from './modules/StreamingList';
import SoftwareList from './modules/SoftwareList';
import AntivirusList from './modules/AntivirusList';
import CampanasList from './modules/CampanasList';
import MasterAccountsList from './modules/MasterAccountsList';
import StockAntivirusList from './modules/StockAntivirusList';
import Configuracion from './modules/Configuracion';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('kgb_auth') === 'true');
  const [passwordInput, setPasswordInput] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [loginError, setLoginError] = useState(false);

  const [clientes, setClientes] = useState([]);
  const [cuentasMaster, setCuentasMaster] = useState([]);
  const [stockAV, setStockAV] = useState([]);
  const [plantillas, setPlantillas] = useState([]);
  const [integrantes, setIntegrantes] = useState([{ id: 'int1', nombre: 'Equipo Principal', telefono: '51999999999' }]);

  const [syncStatus, setSyncStatus] = useState('conectando');
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [sheetsBackupStatus, setSheetsBackupStatus] = useState('ok');
  const [sheetsPending, setSheetsPending] = useState(0);
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [dbBusyText, setDbBusyText] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [esetGiftClient, setEsetGiftClient] = useState(null);

  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [initialCategory, setInitialCategory] = useState('streaming');
  const [waActionModal, setWaActionModal] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setLoginError(false);
    setTimeout(() => {
      if (passwordInput === ADMIN_PASSWORD) {
        localStorage.setItem('kgb_auth', 'true');
        setIsAuthenticated(true);
      } else {
        setLoginError(true);
        setIsAuthenticating(false);
      }
    }, 900);
  };

  // Escucha el estado del respaldo en segundo plano a Google Sheets ("El Empleado")
  useEffect(() => {
    setSheetsBackupStatusListener((status, pending) => {
      setSheetsBackupStatus(status);
      setSheetsPending(pending);
    });
    return () => setSheetsBackupStatusListener(null);
  }, []);

  // Conexión en tiempo real a Firebase Firestore ("El Jefe")
  useEffect(() => {
    if (!isAuthenticated) return;
    setSyncStatus('conectando');

    const unsubscribe = subscribeToAllCollections({
      onClientes: (rows) => setClientes(rows),
      onMasters: (rows) => setCuentasMaster(rows),
      onStockAV: (rows) => setStockAV(rows),
      onPlantillas: (rows) => setPlantillas(rows),
      onIntegrantes: (rows) => setIntegrantes(rows),
      onInitialLoadComplete: () => {
        setFirebaseReady(true);
        setSyncStatus('sincronizado');
      },
      onError: () => {
        setSyncStatus('error');
      }
    });

    return () => unsubscribe();
  }, [isAuthenticated]);

  // Función única que todos los módulos llaman: guarda YA en Firebase y respalda en Sheets en 2do plano
  const syncToSheets = async (accion, payload) => {
    setSyncStatus('sincronizando');
    try {
      await executeHybridSync(accion, payload);
      setSyncStatus('sincronizado');
      return true;
    } catch (error) {
      console.error('[Firebase Jefe] Error al guardar:', error);
      setSyncStatus('error');
      showToast('Error al guardar en Firebase (revisa reglas o conexión)', 'error');
      return false;
    }
  };

  // Migración en 1 clic: Google Sheets -> Firebase
  const handleMigrateFromSheets = async () => {
    if (dbBusyText) return;
    setDbBusyText('Conectando con Google Sheets...');
    try {
      const counts = await migrateFromSheetsToFirebase((msg) => setDbBusyText(msg));
      const total = counts.clientes + counts.masters + counts.stockAV + counts.plantillas + counts.integrantes;
      showToast(\`🚀 ¡Listo! \${total} registros migrados a Firebase (\${counts.clientes} clientes)\`);
      setIsDbModalOpen(false);
    } catch (err) {
      console.error('Error migrando desde Sheets:', err);
      showToast('No se pudo importar desde Google Sheets', 'error');
    } finally {
      setDbBusyText('');
    }
  };

  // Respaldo total manual: Firebase -> Google Sheets
  const handleForceBackupToSheets = async () => {
    if (dbBusyText) return;
    setDbBusyText('Iniciando respaldo total a Google Sheets...');
    try {
      const total = await backupAllFirebaseToSheets(
        { clientes, cuentasMaster, stockAV, plantillas },
        (msg) => setDbBusyText(msg)
      );
      showToast(\`📋 ¡Respaldo completo! \${total} registros espejados en Google Sheets\`);
    } catch (err) {
      console.error('Error respaldando a Sheets:', err);
      showToast('Error parcial respaldando a Google Sheets', 'error');
    } finally {
      setDbBusyText('');
    }
  };

  useEffect(() => {
    document.title = 'KGB STREAMING';
    ['icon', 'shortcut icon', 'apple-touch-icon'].forEach((rel) => {
      let link = document.querySelector(\`link[rel="\${rel}"]\`);
      if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.type = 'image/png';
      link.href = LOGO_URL;
    });
  }, []);

  const processedClients = useMemo(() => {
    return clientes.map(client => {
      const rawCat = String(client.categoria || '').trim().toLowerCase();
      let normalizedCat = 'streaming';
      if (rawCat === 'antivirus' || (!rawCat && client.proveedorKey)) normalizedCat = 'antivirus';
      else if (rawCat === 'software') normalizedCat = 'software';

      const days = getDaysRemaining(client.fechaVencimiento);
      let statusInfo = { text: 'Activo', color: 'bg-green-100 text-green-800', urgency: 0 };
      if (days < 0) statusInfo = { text: 'Vencido', color: 'bg-gray-200 text-gray-800', urgency: 5 };
      else if (days === 0) statusInfo = { text: 'Vence hoy', color: 'bg-red-600 text-white', urgency: 4 };
      else if (days === 1) statusInfo = { text: 'Vence mañana', color: 'bg-red-100 text-red-800', urgency: 3 };
      else if (days <= 3) statusInfo = { text: 'Aviso Importante', color: 'bg-orange-100 text-orange-800', urgency: 2 };
      else if (days <= parametros.diasAlerta) statusInfo = { text: 'Próximo a vencer', color: 'bg-yellow-100 text-yellow-800', urgency: 1 };
      return { ...client, categoria: normalizedCat, daysRemaining: days, statusInfo };
    });
  }, [clientes]);

  const urgentClients = useMemo(() => {
    return processedClients.filter(c => c.statusInfo.urgency > 0).sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [processedClients]);

  const stats = useMemo(() => ({
    streamingPropios: clientes.filter(c => c.categoria === 'streaming' && c.idMaster).length,
    streamingExternos: clientes.filter(c => c.categoria === 'streaming' && !c.idMaster).length,
    software: clientes.filter(c => c.categoria === 'software').length,
    alertasPropias: urgentClients.filter(c => c.categoria === 'streaming' && c.idMaster && c.daysRemaining >= 0).length,
    alertasExternas: urgentClients.filter(c => c.categoria === 'streaming' && !c.idMaster && c.daysRemaining >= 0).length,
    antivirus: clientes.filter(c => c.categoria === 'antivirus').length,
    inactivos: processedClients.filter(c => c.daysRemaining < 0).length,
    llavesDisponibles: stockAV.filter(k => k.estado === 'Disponible').length
  }), [clientes, urgentClients, processedClients, stockAV]);

  const handleDeleteClient = (id) => {
    setConfirmAction({
      message: '¿Eliminar este registro permanentemente?',
      onConfirm: async () => {
        setClientes(prev => prev.filter(c => c.id !== id));
        setConfirmAction(null);
        showToast('Registro eliminado');
        await syncToSheets('eliminarCliente', { id });
      }
    });
  };

  const triggerWhatsAppAlert = (client, type, tipoCuenta, arrayClientesMultiples = null, customOfferOptions = null) => {
    const msg = buildStandardWhatsAppMessage({
      client,
      type,
      tipoCuenta,
      arrayClientesMultiples,
      customOfferOptions,
      plantillas
    });
    openWhatsApp(client.telefono, msg, parametros.codigoPais);
    setWaActionModal(null);
  };

  const handleSaveClient = async (clientData, sendWhatsApp = false, tipoCuenta = 'master', idLlaveUsada = null, perfilesAdicionales = []) => {
    setIsClientModalOpen(false);
    showToast('Guardado al instante en Firebase ⚡');

    const isNew = !clientData.id;
    const finalClient = { ...clientData, id: isNew ? \`C_\${Date.now()}\` : clientData.id };
    const clientesAGuardar = [finalClient];

    perfilesAdicionales.forEach((extraProfile, index) => {
      if (extraProfile.idMaster || extraProfile.perfilExterno || extraProfile.correoExterno) {
        clientesAGuardar.push({
          ...finalClient,
          id: \`C_\${Date.now()}_\${index + 1}\`,
          idMaster: extraProfile.idMaster || '',
          perfil: extraProfile.perfil || '',
          pin: extraProfile.pin || '',
          correoExterno: extraProfile.correoExterno || '',
          claveExterna: extraProfile.claveExterna || '',
          perfilExterno: extraProfile.perfilExterno || ''
        });
      }
    });

    for (const c of clientesAGuardar) {
      await syncToSheets('guardarCliente', c);
    }

    if (idLlaveUsada) {
      const llave = stockAV.find(k => k.id === idLlaveUsada);
      if (llave) {
        const updatedLlave = { ...llave, estado: 'Usada', idCliente: finalClient.id };
        await syncToSheets('guardarLlave', updatedLlave);
      }
    }
    if (sendWhatsApp) triggerWhatsAppAlert(finalClient, 'venta', tipoCuenta, clientesAGuardar);
  };

  const handleGiveGift = (client) => {
    const llaveDisponible = stockAV.find(k => k.producto && k.producto.includes('ESET') && k.estado === 'Disponible');
    if (!llaveDisponible) {
      showToast('No hay llaves de ESET disponibles en inventario', 'error');
      return;
    }
    setEsetGiftClient(client);
  };

  const executeGiveGift = async (client, isAsiduo) => {
    setEsetGiftClient(null);
    const llaveDisponible = stockAV.find(k => k.producto && k.producto.includes('ESET') && k.estado === 'Disponible');
    if (!llaveDisponible) {
      showToast('No hay llaves de ESET disponibles en inventario', 'error');
      return;
    }

    const updatedLlave = { ...llaveDisponible, estado: 'Usada', idCliente: client.id };
    await syncToSheets('guardarLlave', updatedLlave);

    const fechaInicio = getToday().toISOString().split('T')[0];
    const fechaVencimiento = addMonthsToDate(fechaInicio, 1);

    const registroRegalo = {
      id: \`C_\${Date.now()}_GIFT\`,
      nombre: client.nombre,
      telefono: client.telefono,
      servicio: 'ESET Mobile Security',
      categoria: 'antivirus',
      fechaInicio,
      fechaVencimiento,
      idIntegrante: integrantes[0]?.id || '',
      proveedorKey: llaveDisponible.llave,
      detallesLicencia: 'Regalo Promocional',
      idMaster: '', perfil: '', pin: '', correoExterno: '', claveExterna: '', perfilExterno: ''
    };

    showToast('Regalo guardado en Firebase y respaldado en Sheets');
    await syncToSheets('guardarCliente', registroRegalo);

    const msg = buildEsetGiftMessage({ client, llave: llaveDisponible.llave, fechaVencimiento, isAsiduo });
    openWhatsApp(client.telefono, msg, parametros.codigoPais);
  };

  const isFirebaseEmpty =
    firebaseReady &&
    clientes.length === 0 &&
    cuentasMaster.length === 0 &&
    stockAV.length === 0 &&
    plantillas.length === 0;

  if (!isAuthenticated) {
    return (
      <LoginScreen
        passwordInput={passwordInput}
        setPasswordInput={setPasswordInput}
        isAuthenticating={isAuthenticating}
        loginError={loginError}
        handleLogin={handleLogin}
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#f3f5fb] font-sans text-slate-900 overflow-hidden overscroll-none">
      <Sidebar
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setIsAuthenticated={setIsAuthenticated}
      />
      <div className="flex-1 flex flex-col h-full min-w-0 w-full overflow-hidden">
        <header className="bg-[#080a1c] text-white shadow-md border-b border-cyan-500/30 px-3 sm:px-6 py-3 flex justify-between items-center z-10 relative">
          <div className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500"></div>
          <div className="flex items-center min-w-0">
            <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden mr-2.5 text-cyan-400 hover:bg-white/10 p-1.5 rounded-lg flex-shrink-0">
              <Menu className="w-6 h-6" />
            </button>
            <div className="mr-2.5 flex-shrink-0"><KgbNeonLogo size="sm" showText={false} /></div>
            <div className="font-black tracking-wider uppercase text-xs md:text-sm truncate flex items-center min-w-0">
              <span className="hidden sm:inline text-slate-400 mr-2">PLATAFORMA OPERATIVA •</span>
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent truncate">{parametros.nombreNegocio}</span>
            </div>
          </div>
          <div className="flex-shrink-0 ml-2">
            <SyncIndicator
              syncStatus={syncStatus}
              sheetsBackupStatus={sheetsBackupStatus}
              sheetsPending={sheetsPending}
              onOpenDbCenter={() => setIsDbModalOpen(true)}
            />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5 md:p-8 bg-[#f3f5fb] relative">
          <div className="hidden md:flex fixed inset-0 left-64 items-center justify-center pointer-events-none select-none z-0 overflow-hidden">
            <img src={LOGO_URL} alt="" referrerPolicy="no-referrer" decoding="async" className="w-[420px] h-[420px] object-contain opacity-[0.04]" />
          </div>

          <div className="max-w-7xl mx-auto h-full relative z-10 space-y-6">
            {/* BANNER AUTOMÁTICO DÍA 1: MIGRACIÓN EN 1 CLIC SI FIREBASE ESTÁ VACÍO */}
            {isFirebaseEmpty && (
              <div className="bg-gradient-to-r from-[#070818] via-[#0e1940] to-[#1d0b36] text-white p-5 sm:p-6 rounded-3xl border-2 border-cyan-400/50 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[11px] font-black uppercase">
                    👑 Firebase Conectado y Listo (Día 1)
                  </div>
                  <h2 className="text-lg sm:text-xl font-black">¿Traemos todos tus clientes desde Google Sheets a Firebase ahora?</h2>
                  <p className="text-xs text-slate-300">
                    Con 1 clic copiamos tus clientes, cuentas máster, stock de antivirus y catálogo a Firebase. Luego Google Sheets seguirá respaldando todo automáticamente en segundo plano.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!!dbBusyText}
                  onClick={handleMigrateFromSheets}
                  className="px-5 py-3.5 bg-gradient-to-r from-cyan-400 to-fuchsia-500 hover:from-cyan-300 hover:to-fuchsia-400 disabled:opacity-50 text-slate-950 font-black rounded-2xl shadow-lg flex items-center justify-center text-sm flex-shrink-0"
                >
                  {dbBusyText ? (
                    <>
                      <RefreshCw className="w-5 h-5 mr-2 animate-spin" /> {dbBusyText}
                    </>
                  ) : (
                    <>
                      <DownloadCloud className="w-5 h-5 mr-2" /> Importar Base de Sheets (1 Clic)
                    </>
                  )}
                </button>
              </div>
            )}

            {activeTab === 'dashboard' && <Dashboard stats={stats} urgentClients={urgentClients} setWaActionModal={setWaActionModal} processedClients={processedClients} stockAV={stockAV} handleGiveGift={handleGiveGift} setActiveTab={setActiveTab} showToast={showToast} />}
            {activeTab === 'catalogo' && <CatalogoOfertasView plantillas={plantillas} setPlantillas={setPlantillas} clientes={clientes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'regalos_vip' && <RegalosVipHboView cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} setClientes={setClientes} plantillas={plantillas} setPlantillas={setPlantillas} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'enganche_conocidos' && <EngancheConocidosView cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} setClientes={setClientes} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'recomendados' && <AgradecerRecomendadosView cuentasMaster={cuentasMaster} clientes={clientes} setClientes={setClientes} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'streaming' && <StreamingList processedClients={processedClients} cuentasMaster={cuentasMaster} setWaActionModal={setWaActionModal} setEditingClient={setEditingClient} setInitialCategory={setInitialCategory} setIsClientModalOpen={setIsClientModalOpen} handleDeleteClient={handleDeleteClient} />}
            {activeTab === 'software' && <SoftwareList processedClients={processedClients} setWaActionModal={setWaActionModal} setEditingClient={setEditingClient} setInitialCategory={setInitialCategory} setIsClientModalOpen={setIsClientModalOpen} handleDeleteClient={handleDeleteClient} />}
            {activeTab === 'antivirus' && <AntivirusList processedClients={processedClients} setWaActionModal={setWaActionModal} setEditingClient={setEditingClient} setInitialCategory={setInitialCategory} setIsClientModalOpen={setIsClientModalOpen} handleDeleteClient={handleDeleteClient} />}
            {activeTab === 'campanas' && <CampanasList processedClients={processedClients} stockAV={stockAV} handleGiveGift={handleGiveGift} triggerWhatsAppAlert={triggerWhatsAppAlert} syncStatus={syncStatus} />}
            {activeTab === 'masters' && <MasterAccountsList cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} syncToSheets={syncToSheets} showToast={showToast} syncStatus={syncStatus} />}
            {activeTab === 'stock_av' && <StockAntivirusList stockAV={stockAV} setStockAV={setStockAV} syncToSheets={syncToSheets} showToast={showToast} setConfirmAction={setConfirmAction} syncStatus={syncStatus} />}
            {activeTab === 'configuracion' && <Configuracion plantillas={plantillas} setPlantillas={setPlantillas} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
          </div>
        </main>
      </div>

      {isClientModalOpen && (
        <ClientFormModal
          editingClient={editingClient}
          initialCategory={initialCategory}
          integrantes={integrantes}
          clientes={clientes}
          cuentasMaster={cuentasMaster}
          stockAV={stockAV}
          plantillas={plantillas}
          syncStatus={syncStatus}
          onClose={() => setIsClientModalOpen(false)}
          onSave={handleSaveClient}
        />
      )}

      {waActionModal && (
        <WaActionModal
          client={waActionModal}
          plantillas={plantillas}
          onClose={() => setWaActionModal(null)}
          triggerWhatsAppAlert={triggerWhatsAppAlert}
        />
      )}

      <DatabaseCenterModal
        isOpen={isDbModalOpen}
        onClose={() => setIsDbModalOpen(false)}
        counts={{
          clientes: clientes.length,
          masters: cuentasMaster.length,
          stockAV: stockAV.length,
          plantillas: plantillas.length
        }}
        syncStatus={syncStatus}
        sheetsBackupStatus={sheetsBackupStatus}
        busyText={dbBusyText}
        onImportFromSheets={handleMigrateFromSheets}
        onBackupToSheets={handleForceBackupToSheets}
      />

      <EsetGiftModal client={esetGiftClient} onSelect={executeGiveGift} onClose={() => setEsetGiftClient(null)} />
      <ToastContainer toast={toast} />
      <ConfirmModal confirmAction={confirmAction} onClose={() => setConfirmAction(null)} />
    </div>
  );
}
`
};

// ============================================================================
// EJECUCIÓN DEL PARCHE 1
// ============================================================================
const main = () => {
  try {
    log('Iniciando Parche 1: Firebase (Jefe) + Google Sheets (Empleado)...');

    const pkgPath = path.join(ROOT_DIR, 'package.json');
    if (!fs.existsSync(pkgPath) || !fs.existsSync(SRC_DIR)) {
      logErr('No se encontró package.json o src/ en esta carpeta.');
      logErr('Asegúrate de ejecutar este comando dentro de la carpeta KGBSTREAMING4.0');
      process.exit(1);
    }

    // 1. Backup de seguridad
    const backupPath = createSafetyBackup();
    logOk(`Backup automático guardado en: ${path.relative(ROOT_DIR, backupPath)}`);

    // 2. Asegurar dependencia "firebase" en package.json
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    pkg.dependencies = pkg.dependencies || {};
    let addedFirebaseDep = false;
    if (!pkg.dependencies.firebase) {
      pkg.dependencies.firebase = '^11.3.1';
      fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
      addedFirebaseDep = true;
      logOk('Dependencia "firebase" agregada a package.json.');
    } else {
      logOk(`Dependencia "firebase" ya presente (${pkg.dependencies.firebase}).`);
    }

    // 3. Escribir archivos del parche
    let written = 0;
    for (const [relPath, content] of Object.entries(PATCH_FILES)) {
      const fullPath = path.join(ROOT_DIR, relPath);
      ensureDir(path.dirname(fullPath));
      fs.writeFileSync(fullPath, content, 'utf8');
      written++;
    }
    logOk(`${written} archivos actualizados (Firebase Jefe + Sheets Empleado).`);

    console.log('\n============================================================');
    console.log('👑 ¡PARCHE 1 APLICADO: FIREBASE JEFE + SHEETS EMPLEADO!');
    console.log('============================================================');
    console.log('Archivos creados/actualizados:');
    console.log('  src/services/firebaseConfig.js -> Proyecto kgbstreamingpanel');
    console.log('  src/services/firebaseApi.js    -> Lectura/Escritura en tiempo real + Offline');
    console.log('  src/services/dataService.js    -> Guarda YA en Firebase y respalda en Sheets');
    console.log('  src/ui/FeedbackUI.jsx          -> Indicador Firebase + Centro de Base de Datos');
    console.log('  src/App.jsx                    -> Banner de Migración 1 Clic + Sincronización viva');
    console.log('\nTus 12 módulos en src/modules/ quedaron 100% intactos.\n');
    console.log('Siguientes comandos en tu terminal:');
    if (addedFirebaseDep) {
      console.log('  npm install');
    }
    console.log('  npm run build\n');
  } catch (err) {
    logErr(`Error aplicando Parche 1: ${err.message}`);
    process.exit(1);
  }
};

main();