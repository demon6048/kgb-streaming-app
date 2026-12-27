import React, { useState } from 'react';
import { Gift, Key, Search, AlertTriangle } from 'lucide-react';
import { formatDateToLocal } from '../services/utils';

const CampanasList = ({ processedClients, stockAV, handleGiveGift, triggerWhatsAppAlert, syncStatus }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const filteredClients = processedClients
    .filter(c => c.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) || c.telefono?.includes(searchTerm))
    .sort((a, b) => new Date(a.fechaVencimiento) - new Date(b.fechaVencimiento));
  const freeEsetKeys = stockAV.filter(k => k.producto && k.producto.includes('ESET') && k.estado === 'Disponible').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center"><Gift className="w-8 h-8 mr-3 text-pink-500" /> Campañas y Regalos</h1>
          <p className="text-slate-500 mt-1">Fideliza a tus clientes regalando meses de antivirus. Base unificada.</p>
        </div>
        <div className="bg-pink-50 border-2 border-pink-200 text-pink-700 px-4 py-2 rounded-xl flex items-center font-bold">
          <Key className="w-5 h-5 mr-2" /> ESET Libres: {freeEsetKeys}
        </div>
      </div>

      <div className="relative"><Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" /><input type="text" placeholder="Buscar cualquier cliente (Streaming, Software o Antivirus)..." className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl bg-white focus:border-pink-500 outline-none font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/50 text-slate-500 font-bold text-xs uppercase"><tr><th className="px-6 py-4">Cliente Unificado</th><th className="px-6 py-4">Servicio Actual</th><th className="px-6 py-4">Vencimiento Actual</th><th className="px-6 py-4 text-right">Acción Comercial</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.map(client => (
                <tr key={client.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4"><div className="font-bold text-slate-800">{client.nombre}</div><div className="text-xs text-slate-500">+{client.telefono}</div></td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[11px] font-bold uppercase ${client.categoria === 'streaming' ? 'bg-blue-100 text-blue-800' : client.categoria === 'antivirus' ? 'bg-purple-100 text-purple-800' : 'bg-cyan-100 text-cyan-800'}`}>{client.categoria}</span>
                    <div className="font-medium text-slate-700 mt-1">{client.servicio}</div>
                  </td>
                  <td className="px-6 py-4"><div className="font-medium text-slate-700">{formatDateToLocal(client.fechaVencimiento)}</div><span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${client.statusInfo.color}`}>{client.statusInfo.text}</span></td>
                  <td className="px-6 py-4 text-right flex justify-end space-x-2">
                    <button onClick={() => triggerWhatsAppAlert(client, 'alerta')} className="px-3 py-2 bg-orange-100 text-orange-700 font-bold rounded-lg hover:bg-orange-200 text-xs flex items-center"><AlertTriangle className="w-4 h-4 mr-1" /> Renovar</button>
                    <button onClick={() => handleGiveGift(client)} disabled={syncStatus === 'sincronizando' || freeEsetKeys === 0} className="px-3 py-2 bg-pink-500 text-white font-bold rounded-lg hover:bg-pink-600 text-xs flex items-center disabled:opacity-50"><Gift className="w-4 h-4 mr-1" /> Regalar ESET</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CampanasList;
