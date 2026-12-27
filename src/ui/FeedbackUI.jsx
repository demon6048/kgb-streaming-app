import React from 'react';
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
      className={`flex items-center text-xs font-bold px-2.5 sm:px-3 py-1.5 rounded-full border transition-colors ${
        syncStatus === 'sincronizado'
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
          : syncStatus === 'error'
          ? 'bg-red-500/20 text-red-300 border-red-400/50'
          : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
      }`}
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
      className={`hidden md:flex items-center text-[11px] font-bold px-2.5 py-1.5 rounded-full border ${
        sheetsBackupStatus === 'respaldando'
          ? 'bg-blue-500/15 text-blue-300 border-blue-400/40'
          : sheetsBackupStatus === 'error'
          ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
          : 'bg-white/5 text-slate-300 border-white/15 hover:bg-white/10'
      }`}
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
              <span className={`font-black ${syncStatus === 'sincronizado' ? 'text-emerald-600' : syncStatus === 'error' ? 'text-red-600' : 'text-blue-600'}`}>
                {syncStatus === 'sincronizado' ? 'Conectado y Vivo' : syncStatus === 'error' ? 'Error de Permisos / Red' : 'Conectando...'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold text-slate-600">📋 Google Sheets (Respaldo Excel):</span>
              <span className={`font-black ${sheetsBackupStatus === 'error' ? 'text-amber-600' : sheetsBackupStatus === 'respaldando' ? 'text-blue-600' : 'text-emerald-600'}`}>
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
      <div className={`px-6 py-3 rounded-full shadow-2xl font-bold text-sm flex items-center ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-slate-800 text-white'}`}>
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
