import React, { useState } from 'react';
import { Briefcase, UserPlus, Search, MessageCircle, Edit, Trash2 } from 'lucide-react';
import { formatDateToLocal } from '../services/utils';

const SoftwareList = ({ processedClients, setWaActionModal, setEditingClient, setInitialCategory, setIsClientModalOpen, handleDeleteClient }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const filteredClients = processedClients
    .filter(c => c.categoria === 'software' && (c.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) || c.servicio?.toLowerCase().includes(searchTerm.toLowerCase())))
    .sort((a, b) => new Date(a.fechaVencimiento) - new Date(b.fechaVencimiento));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-slate-800 flex items-center"><Briefcase className="w-8 h-8 mr-3 text-cyan-600" /> Software Profesional</h1></div>
        <button onClick={() => { setInitialCategory('software'); setEditingClient(null); setIsClientModalOpen(true); }} className="bg-cyan-600 hover:bg-cyan-700 text-white px-5 py-2.5 rounded-xl flex items-center font-bold shadow-md w-full md:w-auto justify-center"><UserPlus className="w-5 h-5 mr-2" /> Vender / Prospectar</button>
      </div>
      <div className="relative"><Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" /><input type="text" placeholder="Buscar profesional o programa..." className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl bg-white focus:border-cyan-500 outline-none font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/50 text-slate-500 font-bold text-xs uppercase"><tr><th className="px-6 py-4">Profesional</th><th className="px-6 py-4">Software</th><th className="px-6 py-4">Vencimiento</th><th className="px-6 py-4 text-right">Acciones</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.map(client => (
                <tr key={client.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4"><div className="font-bold text-slate-800">{client.nombre}</div><div className="text-xs text-slate-500">+{client.telefono}</div></td>
                  <td className="px-6 py-4"><div className="font-bold text-cyan-700">{client.servicio}</div><div className="text-[11px] font-medium text-slate-500">{client.correoExterno || 'Sin correo guardado'}</div></td>
                  <td className="px-6 py-4"><div className="font-medium text-slate-700">{formatDateToLocal(client.fechaVencimiento)}</div><span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${client.statusInfo.color}`}>{client.statusInfo.text}</span></td>
                  <td className="px-6 py-4 text-right"><div className="flex justify-end space-x-2"><button onClick={() => setWaActionModal(client)} className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200"><MessageCircle className="w-4 h-4" /></button><button onClick={() => { setEditingClient(client); setInitialCategory('software'); setIsClientModalOpen(true); }} className="p-2 bg-blue-100 text-blue-700 rounded-lg"><Edit className="w-4 h-4" /></button><button onClick={() => handleDeleteClient(client.id)} className="p-2 bg-red-100 text-red-700 rounded-lg"><Trash2 className="w-4 h-4" /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SoftwareList;
