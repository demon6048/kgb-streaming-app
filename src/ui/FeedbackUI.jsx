import React from 'react';
import { Check, RefreshCw, AlertTriangle, Cloud, Gift, X } from 'lucide-react';

export const SyncIndicator = ({ syncStatus }) => (
  <div className={`flex items-center text-xs font-bold px-3 py-1.5 rounded-full border transition-all duration-300 ${syncStatus === 'sincronizado' ? 'bg-green-50 text-green-700 border-green-200' : syncStatus === 'error' ? 'bg-red-50 text-red-700 border-red-200' : syncStatus === 'sincronizando' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
    {syncStatus === 'sincronizando' ? (
      <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
    ) : syncStatus === 'error' ? (
      <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
    ) : (
      <Cloud className="w-3.5 h-3.5 mr-1.5" />
    )}
    {syncStatus === 'sincronizado' ? (
      <span className="hidden sm:inline">Conectado a Sheets</span>
    ) : syncStatus === 'error' ? (
      'Falla en Sinc.'
    ) : syncStatus === 'sincronizando' ? (
      'Sincronizando...'
    ) : (
      'Desconectado'
    )}
  </div>
);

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
