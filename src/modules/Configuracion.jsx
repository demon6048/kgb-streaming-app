import React, { useState } from 'react';
import { Settings, Plus, Trash2, Server } from 'lucide-react';
import { VIP_CONFIG_ID } from '../config/constants';
import { normalizePlantilla, serializePlantillaForSheets } from '../services/utils';

const Configuracion = ({ plantillas, setPlantillas, showToast, syncToSheets, syncStatus }) => {
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(null);

  const handleAdd = () => {
    const newTemplate = {
      id: `PL_${Date.now()}`,
      nombre: 'Nueva Plataforma / Software',
      categoriaCatalogo: 'Streaming',
      precio: '15',
      beneficios: '✅ Acceso completo 100% garantizado\n✅ Soporte técnico durante toda tu suscripción',
      reglas: '⚠️ Uso exclusivo en 1 dispositivo autorizado\n⚠️ No modificar datos de la cuenta para conservar la garantía',
      ofrecer: []
    };
    setEditingId(newTemplate.id);
    setFormData(newTemplate);
  };

  const handleSave = async () => {
    const normalized = normalizePlantilla(formData);
    const isNew = !plantillas.some(p => p.id === normalized.id);
    if (isNew) setPlantillas(prev => [...prev, normalized]);
    else setPlantillas(prev => prev.map(p => p.id === normalized.id ? normalized : p));
    setEditingId(null);
    showToast('Guardando en Google Sheets...');
    await syncToSheets('guardarPlantilla', serializePlantillaForSheets(normalized));
  };

  const handleDelete = async (id) => {
    setPlantillas(prev => prev.filter(p => p.id !== id));
    setEditingId(null);
    showToast('Borrando de Google Sheets...');
    await syncToSheets('eliminarPlantilla', { id });
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold text-slate-800 flex items-center"><Settings className="w-8 h-8 mr-3 text-slate-600" /> Plantillas y Productos del Catálogo</h1><p className="text-slate-500 mt-1">Configura tus plataformas (Netflix, HBO, AutoCAD, Antivirus), precios en Soles, beneficios y reglas de uso.</p></div>
      <div className="flex justify-end"><button onClick={handleAdd} disabled={syncStatus === 'sincronizando'} className="bg-slate-800 hover:bg-slate-900 text-white px-5 py-2.5 rounded-xl flex items-center font-bold shadow-md disabled:opacity-50"><Plus className="w-5 h-5 mr-2" /> Nuevo Producto / Plataforma</button></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-3">
          {plantillas.filter(p => p.id !== VIP_CONFIG_ID).map(p => (
            <div key={p.id} className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${editingId === p.id ? 'border-slate-800 bg-slate-50 shadow-md' : 'border-slate-200 bg-white hover:border-slate-400'}`} onClick={() => { setEditingId(p.id); setFormData(normalizePlantilla(p)); }}>
              <div className="flex justify-between items-start">
                <div className="font-bold text-slate-800">{p.nombre}</div>
                {p.precio && <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-xs font-black">S/ {p.precio}</span>}
              </div>
              <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
                <span>{p.categoriaCatalogo || 'General'}</span>
                <span className="text-amber-600 font-bold">35+ cabeceras anti-spam activas</span>
              </div>
            </div>
          ))}
          {plantillas.length === 0 && <p className="text-sm text-slate-500">Crea tu primer producto para empezar a sincronizar.</p>}
        </div>

        {editingId && formData && (
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <label className="block text-sm font-bold text-slate-700 mb-1">Nombre de Plataforma *</label>
                <input className="w-full border-2 rounded-xl p-3 bg-slate-50 focus:border-slate-500 font-bold" value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} placeholder="Ej. AutoCAD (32 Programas)" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Categoría</label>
                <select className="w-full border-2 rounded-xl p-3 bg-slate-50 focus:border-slate-500 font-bold" value={formData.categoriaCatalogo || 'Streaming'} onChange={e => setFormData({ ...formData, categoriaCatalogo: e.target.value })}>
                  <option value="Streaming">📺 Streaming (Netflix, HBO, etc.)</option>
                  <option value="Software">💼 Software Profesional (AutoCAD, etc.)</option>
                  <option value="Antivirus">🛡️ Antivirus y Seguridad</option>
                  <option value="Otros">⭐ Otros Servicios</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Precio Base (Soles S/)</label>
                <input type="number" step="0.5" className="w-full border-2 border-emerald-200 rounded-xl p-3 bg-emerald-50/40 focus:border-emerald-500 font-black text-emerald-900" value={formData.precio || ''} onChange={e => setFormData({ ...formData, precio: e.target.value })} placeholder="Ej. 16" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">📋 Explicación del Producto / Qué incluye</label>
              <textarea rows="6" className="w-full border-2 rounded-xl p-3 bg-slate-50 focus:border-slate-500 text-sm" value={formData.beneficios} onChange={e => setFormData({ ...formData, beneficios: e.target.value })} placeholder="Explica aquí qué programas o beneficios incluye la plataforma..."></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">🛡️ Reglas de Uso y Garantía</label>
              <textarea rows="4" className="w-full border-2 border-amber-200 rounded-xl p-3 bg-amber-50/30 focus:border-amber-500 text-sm" value={formData.reglas || ''} onChange={e => setFormData({ ...formData, reglas: e.target.value })} placeholder="Ej. 1. Uso en 1 pantalla a la vez..."></textarea>
            </div>
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl text-xs text-blue-800 font-medium">
              ✨ <strong>Motor Anti-Spam Autónomo Activo:</strong> El sistema genera automáticamente <strong>35 cabeceras distintas y 10 cierres aleatorios</strong> con el nombre del cliente.
            </div>
            <div className="flex justify-between pt-4 border-t border-slate-100">
              <button disabled={syncStatus === 'sincronizando'} onClick={() => handleDelete(formData.id)} className="px-4 py-2.5 text-red-600 font-bold hover:bg-red-50 rounded-xl flex items-center disabled:opacity-50"><Trash2 className="w-4 h-4 mr-2" /> Eliminar Producto</button>
              <button disabled={syncStatus === 'sincronizando'} onClick={handleSave} className="px-6 py-2.5 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 flex items-center disabled:opacity-50"><Server className="w-4 h-4 mr-2" /> Guardar en Google Sheets</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Configuracion;
