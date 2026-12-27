import React, { useState } from 'react';
import { Server, RefreshCw, Plus, Lock, Edit, Trash2 } from 'lucide-react';
import { getToday, formatDateToLocal } from '../services/utils';

const MasterAccountsList = ({ cuentasMaster, setCuentasMaster, clientes, syncToSheets, showToast, syncStatus }) => {
  const [newMaster, setNewMaster] = useState({ id: null, correo: '', clave: '', plataforma: 'Netflix', limitePerfiles: 5, fechaRenovacion: getToday().toISOString().split('T')[0] });
  const [isCustomPlatform, setIsCustomPlatform] = useState(false);
  const plataformasSugeridas = Array.from(
    new Set(['Netflix', 'Disney+', 'Max', 'Gemini Pro', 'Amazon Prime', 'Spotify', 'Crunchyroll', 'YouTube Premium', 'Paramount+', ...cuentasMaster.map(m => m.plataforma)])
  ).filter(Boolean).sort();

  const handleAdd = async (e) => {
    e.preventDefault();
    const isEditing = !!newMaster.id;
    const newId = isEditing ? newMaster.id : `M_${Date.now()}`;
    const newMasterObj = { ...newMaster, id: newId };

    if (isEditing) setCuentasMaster(prev => prev.map(m => m.id === newId ? newMasterObj : m));
    else setCuentasMaster(prev => [...prev, newMasterObj]);

    setNewMaster({ id: null, correo: '', clave: '', plataforma: 'Netflix', limitePerfiles: 5, fechaRenovacion: getToday().toISOString().split('T')[0] });
    setIsCustomPlatform(false);
    showToast(isEditing ? 'Cuenta Master Actualizada' : 'Cuenta Master Agregada');
    await syncToSheets('guardarMaster', newMasterObj);
  };

  const handleDelete = async (id) => {
    setCuentasMaster(prev => prev.filter(m => m.id !== id));
    showToast('Cuenta Máster Eliminada');
    await syncToSheets('eliminarMaster', { id });
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold text-slate-800 flex items-center"><Server className="w-8 h-8 mr-3 text-orange-500" /> Cuentas Máster</h1></div>
      <div className={`p-6 rounded-2xl shadow-sm border ${newMaster.id ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200'}`}>
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4 items-end">
          <div className="xl:col-span-1">
            <label className="block text-xs font-bold text-slate-500 mb-2">Plataforma</label>
            {!isCustomPlatform ? (
              <select required className="w-full border-2 rounded-xl p-3 font-bold bg-white" value={newMaster.plataforma} onChange={e => { if (e.target.value === 'OTRA_NUEVA') { setIsCustomPlatform(true); setNewMaster({ ...newMaster, plataforma: '' }); } else setNewMaster({ ...newMaster, plataforma: e.target.value }); }}>
                {plataformasSugeridas.map(plat => <option key={plat} value={plat}>{plat}</option>)}
                <option value="OTRA_NUEVA">➕ Añadir otra nueva...</option>
              </select>
            ) : (
              <input required type="text" autoFocus className="w-full border-2 rounded-xl p-3 font-bold" placeholder="Escribe aquí..." value={newMaster.plataforma} onChange={e => setNewMaster({ ...newMaster, plataforma: e.target.value })} />
            )}
          </div>
          <div className="xl:col-span-2"><label className="block text-xs font-bold text-slate-500 mb-2">Correo de la Cuenta</label><input required type="email" className="w-full border-2 rounded-xl p-3 bg-white font-medium" value={newMaster.correo} onChange={e => setNewMaster({ ...newMaster, correo: e.target.value })} /></div>
          <div className="xl:col-span-1"><label className="block text-xs font-bold text-slate-500 mb-2">Clave Maestra</label><input required type="text" className="w-full border-2 rounded-xl p-3 bg-white font-medium" value={newMaster.clave} onChange={e => setNewMaster({ ...newMaster, clave: e.target.value })} /></div>
          <div className="xl:col-span-1 flex space-x-2">
            <div className="w-1/2"><label className="block text-xs font-bold text-slate-500 mb-2">Perfiles</label><input required type="number" min="1" className="w-full border-2 rounded-xl p-3 bg-white font-bold" value={newMaster.limitePerfiles} onChange={e => setNewMaster({ ...newMaster, limitePerfiles: e.target.value })} /></div>
            <div className="w-1/2"><label className="block text-xs font-bold text-slate-500 mb-2">Renovación</label><input required type="date" className="w-full border-2 rounded-xl p-3 bg-white font-bold text-xs" value={newMaster.fechaRenovacion} onChange={e => setNewMaster({ ...newMaster, fechaRenovacion: e.target.value })} /></div>
          </div>
          <div className="xl:col-span-1">
            <button type="submit" disabled={syncStatus === 'sincronizando'} className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl p-3 shadow-lg flex justify-center items-center disabled:opacity-50">{newMaster.id ? <RefreshCw className="w-5 h-5 mr-2" /> : <Plus className="w-5 h-5 mr-2" />} {newMaster.id ? 'Actualizar' : 'Guardar'}</button>
          </div>
        </form>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cuentasMaster.map(master => {
          const ocupados = clientes.filter(c => c.idMaster === master.id).length;
          const limit = parseInt(master.limitePerfiles) || 5;
          const isFull = ocupados >= limit;
          return (
            <div key={master.id} className={`p-5 rounded-2xl border flex flex-col justify-between shadow-sm relative overflow-hidden ${isFull ? 'bg-slate-50 border-slate-200' : 'bg-white border-orange-200'}`}>
              <div className="flex justify-between items-start mb-4">
                <div><div className="font-bold text-orange-700 text-lg flex items-center">{master.plataforma} {isFull && <Lock className="w-4 h-4 ml-2 text-slate-400" />}</div><div className="font-mono text-sm mt-1 font-medium">{master.correo}</div><div className="text-xs text-slate-500 mt-1">Renueva: {formatDateToLocal(master.fechaRenovacion)}</div></div>
                <div className="flex space-x-1"><button onClick={() => { setNewMaster(master); setIsCustomPlatform(false); }} className="p-2 text-slate-400 hover:text-blue-500"><Edit className="w-4 h-4" /></button><button onClick={() => handleDelete(master.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button></div>
              </div>
              <div className="mt-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex justify-between text-xs font-bold text-slate-500 mb-2"><span>Perfiles Ocupados</span><span className={isFull ? 'text-red-600' : 'text-emerald-600'}>{ocupados} / {limit}</span></div>
                <div className="w-full bg-slate-200 rounded-full h-2.5"><div className={`h-full rounded-full ${isFull ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, (ocupados / limit) * 100)}%` }}></div></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MasterAccountsList;
