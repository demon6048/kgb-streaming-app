import React, { useState } from 'react';
import { Key, Plus, X, Server, Trash2 } from 'lucide-react';
import { getToday } from '../services/utils';

const StockAntivirusList = ({ stockAV, setStockAV, syncToSheets, showToast, setConfirmAction, syncStatus }) => {
  const [isCustomProduct, setIsCustomProduct] = useState(false);
  const [newProduct, setNewProduct] = useState('ESET NOD32 Premium');
  const [keysRaw, setKeysRaw] = useState('');

  const productosSugeridos = Array.from(
    new Set(['ESET NOD32 Premium', 'ESET Internet Security', 'ESET Mobile Security', 'Kaspersky Plus', 'McAfee Total Protection', ...stockAV.map(k => k.producto)])
  ).filter(Boolean).sort();

  const handleAddKeys = async (e) => {
    e.preventDefault();
    const lines = keysRaw.split('\n').map(l => l.trim()).filter(l => l);
    if (lines.length === 0) return;
    const newKeys = lines.map((line, idx) => ({
      id: `K_${Date.now()}_${idx}_${Math.random().toString(36).substr(2, 5)}`,
      producto: newProduct,
      llave: line,
      estado: 'Disponible',
      fechaAgregado: getToday().toISOString().split('T')[0],
      idCliente: ''
    }));
    setStockAV(prev => [...newKeys, ...prev]);
    showToast(`Guardando ${newKeys.length} licencia(s) en Google Sheets...`);
    setKeysRaw('');
    for (const keyObj of newKeys) {
      await syncToSheets('guardarLlave', keyObj);
    }
    showToast(`${newKeys.length} Licencia(s) sincronizadas en Google Sheets`);
  };

  const handleDeleteKey = (id) => {
    setConfirmAction({
      message: '¿Eliminar esta licencia del inventario?',
      onConfirm: async () => {
        setStockAV(prev => prev.filter(k => k.id !== id));
        setConfirmAction(null);
        showToast('Licencia eliminada');
        await syncToSheets('eliminarLlave', { id });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold text-slate-800 flex items-center"><Key className="w-8 h-8 mr-3 text-emerald-600" /> Inventario de Licencias</h1></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <form onSubmit={handleAddKeys} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center mb-4"><Plus className="w-5 h-5 mr-2 text-emerald-500" /> Agregar Llaves en Masa</h3>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">Producto</label>
              {!isCustomProduct ? (
                <select className="w-full border-2 border-emerald-200 rounded-xl p-3 focus:border-emerald-500 font-bold bg-white" value={newProduct} onChange={e => { if (e.target.value === 'OTRO') { setIsCustomProduct(true); setNewProduct(''); } else setNewProduct(e.target.value); }}>
                  {productosSugeridos.map(p => <option key={p} value={p}>{p}</option>)}
                  <option value="OTRO">➕ Agregar otro antivirus...</option>
                </select>
              ) : (
                <div className="flex gap-2">
                  <input type="text" autoFocus required className="w-full border-2 border-emerald-200 rounded-xl p-3 focus:border-emerald-500 font-bold bg-white" value={newProduct} onChange={e => setNewProduct(e.target.value)} placeholder="Ej. Norton 360" />
                  <button type="button" onClick={() => { setIsCustomProduct(false); setNewProduct('ESET NOD32 Premium'); }} className="p-3 bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200"><X className="w-5 h-5" /></button>
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">Pega las llaves (Una por línea)</label>
              <textarea required rows="5" className="w-full border-2 border-emerald-200 rounded-xl p-3 font-mono text-sm bg-white focus:border-emerald-500 uppercase" placeholder={"AAAA-BBBB-CCCC-DDDD\nXXXX-YYYY-ZZZZ-WWWW"} value={keysRaw} onChange={e => setKeysRaw(e.target.value)} />
            </div>
            <button type="submit" disabled={syncStatus === 'sincronizando' || !keysRaw.trim() || !newProduct.trim()} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl p-3 shadow-md flex justify-center items-center transition-colors disabled:opacity-50"><Server className="w-5 h-5 mr-2" /> Guardar Licencias en Bóveda</button>
          </form>
        </div>
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold text-xs uppercase sticky top-0 z-10"><tr><th className="px-6 py-4">Producto</th><th className="px-6 py-4">Key de Activación</th><th className="px-6 py-4">Estado</th><th className="px-6 py-4 text-right">Borrar</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {stockAV.map(k => (
                  <tr key={k.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-bold text-slate-700">{k.producto}</td>
                    <td className="px-6 py-3"><div className="font-mono bg-slate-100 text-slate-700 px-2 py-1 rounded inline-block font-bold">{k.llave}</div></td>
                    <td className="px-6 py-3"><span className={`px-2 py-1 rounded text-xs font-bold uppercase ${k.estado === 'Disponible' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'}`}>{k.estado === 'Disponible' ? 'Libre' : 'Usada'}</span></td>
                    <td className="px-6 py-3 text-right"><button onClick={() => handleDeleteKey(k.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockAntivirusList;
