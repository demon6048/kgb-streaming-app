import React, { useState } from 'react';
import { ShieldCheck, Plus, Search, MessageCircle, Edit, Trash2 } from 'lucide-react';
import { formatDateToLocal, parseLicenseText } from '../services/utils';

const AntivirusList = ({ processedClients, setWaActionModal, setEditingClient, setInitialCategory, setIsClientModalOpen, handleDeleteClient }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [ordenAV, setOrdenAV] = useState('recientes');

  const filteredClients = processedClients
    .filter(c => {
      if (c.categoria !== 'antivirus') return false;
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        String(c.nombre || '').toLowerCase().includes(term) ||
        String(c.telefono || '').includes(term) ||
        String(c.proveedorKey || '').toLowerCase().includes(term) ||
        String(c.detallesLicencia || '').toLowerCase().includes(term) ||
        String(c.servicio || '').toLowerCase().includes(term)
      );
    })
    .sort((a, b) => {
      if (ordenAV === 'recientes') return String(b.fechaInicio || '').localeCompare(String(a.fechaInicio || ''));
      return new Date(a.fechaVencimiento) - new Date(b.fechaVencimiento);
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-slate-800 flex items-center"><ShieldCheck className="w-8 h-8 mr-3 text-purple-600" /> Clientes Antivirus ({filteredClients.length})</h1></div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setOrdenAV(ordenAV === 'recientes' ? 'vencimiento' : 'recientes')} className="px-4 py-2.5 rounded-xl border-2 border-purple-200 bg-white text-purple-700 font-bold text-xs hover:bg-purple-50 transition-colors">
            {ordenAV === 'recientes' ? '✨ Viendo: Más Recientes Primero' : '📅 Viendo: Próximos a Vencer'}
          </button>
          <button onClick={() => { setInitialCategory('antivirus'); setEditingClient(null); setIsClientModalOpen(true); }} className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-xl flex items-center font-bold shadow-md w-full md:w-auto justify-center"><Plus className="w-5 h-5 mr-2" /> Vender Licencia</button>
        </div>
      </div>
      <div className="relative"><Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" /><input type="text" placeholder="Buscar por cliente (Ej. Julio), teléfono, código KEY o equipo..." className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl bg-white focus:border-purple-500 outline-none font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/50 text-slate-500 font-bold text-xs uppercase"><tr><th className="px-6 py-4">Cliente</th><th className="px-6 py-4">Key y Datos del Equipo</th><th className="px-6 py-4">Inicio / Vencimiento</th><th className="px-6 py-4 text-right">Acciones</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.map(client => {
                const parsedData = parseLicenseText(client.detallesLicencia);
                return (
                  <tr key={client.id} className="hover:bg-slate-50 align-top">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{client.nombre}</div>
                      <div className="text-xs text-slate-500">+{client.telefono}</div>
                      <div className="text-[11px] font-bold text-purple-600 mt-1">{client.servicio}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-lg inline-block">🔑 {client.proveedorKey || 'Sin KEY guardada'}</div>
                      {parsedData ? (
                        <div className="mt-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">
                          {parsedData.dispositivo && <div><span className="font-bold text-slate-500">💻 Dispositivo:</span> <span className="font-mono font-bold text-slate-800">{parsedData.dispositivo}</span></div>}
                          {parsedData.usuario && <div><span className="font-bold text-slate-500">👤 Usuario:</span> <span className="font-mono font-bold text-purple-700">{parsedData.usuario}</span></div>}
                          {parsedData.codigo && <div><span className="font-bold text-slate-500">🔖 Suscripción:</span> <span className="font-mono font-bold text-slate-800">{parsedData.codigo}</span></div>}
                          {parsedData.puesto && parsedData.puesto !== parsedData.dispositivo && <div><span className="font-bold text-slate-500">📍 Puesto:</span> <span className="font-mono text-slate-700">{parsedData.puesto}</span></div>}
                          {parsedData.aplicacion && <div><span className="font-bold text-slate-500">🛡️ App:</span> <span className="text-slate-700 font-medium">{parsedData.aplicacion} {parsedData.version ? `v${parsedData.version}` : ''}</span></div>}
                          {parsedData.so && <div className="sm:col-span-2"><span className="font-bold text-slate-500">🪟 Sistema:</span> <span className="text-slate-600">{parsedData.so}</span></div>}
                          {parsedData.maquina && <div className="sm:col-span-2"><span className="font-bold text-slate-500">⚙️ Máquina:</span> <span className="text-slate-600">{parsedData.maquina}</span></div>}
                        </div>
                      ) : client.detallesLicencia ? (
                        <div className="text-xs text-slate-500 mt-1.5 whitespace-pre-line bg-slate-50 p-2 rounded-lg border border-slate-100">{client.detallesLicencia}</div>
                      ) : null}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-[11px] text-slate-400 font-semibold">Inicio: {formatDateToLocal(client.fechaInicio)}</div>
                      <div className="font-bold text-slate-800">Vence: {formatDateToLocal(client.fechaVencimiento)}</div>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${client.statusInfo.color}`}>{client.statusInfo.text}</span>
                    </td>
                    <td className="px-6 py-4 text-right"><div className="flex justify-end space-x-2"><button onClick={() => setWaActionModal(client)} className="p-2 bg-green-100 text-green-700 rounded-lg"><MessageCircle className="w-4 h-4" /></button><button onClick={() => { setEditingClient(client); setInitialCategory('antivirus'); setIsClientModalOpen(true); }} className="p-2 bg-blue-100 text-blue-700 rounded-lg"><Edit className="w-4 h-4" /></button><button onClick={() => handleDeleteClient(client.id)} className="p-2 bg-red-100 text-red-700 rounded-lg"><Trash2 className="w-4 h-4" /></button></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AntivirusList;
