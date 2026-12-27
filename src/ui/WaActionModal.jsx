import React, { useState } from 'react';
import { MessageCircle, X, Star, Briefcase, Plus, AlertTriangle, RefreshCw } from 'lucide-react';
import { VIP_CONFIG_ID } from '../config/constants';

const WaActionModal = ({ client, plantillas, onClose, triggerWhatsAppAlert }) => {
  const catalogItems = plantillas.filter(p => p.id !== VIP_CONFIG_ID);
  const matchedTemplate = catalogItems.find(
    p => p.nombre && client.servicio && String(p.nombre).trim().toLowerCase() === String(client.servicio).trim().toLowerCase()
  );
  const [selectedCatalogId, setSelectedCatalogId] = useState(matchedTemplate?.id || catalogItems[0]?.id || '');
  const [modalDiscount, setModalDiscount] = useState(0);

  const chosenCatalogProduct = catalogItems.find(p => p.id === selectedCatalogId) || matchedTemplate || catalogItems[0];

  return (
    <div className="fixed inset-0 bg-slate-900/70 z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 max-w-md w-full max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h3 className="text-xl font-black text-slate-800 flex items-center">
              <MessageCircle className="w-6 h-6 mr-2 text-green-500" /> Notificar a {client.nombre}
            </h3>
            <p className="text-xs text-slate-400 font-bold mt-0.5">Servicio actual: {client.servicio}</p>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {catalogItems.length > 0 && (
          <div className="mb-4 p-4 bg-amber-50 border-2 border-amber-200 rounded-2xl space-y-3">
            <div className="text-xs font-black uppercase text-amber-900 flex items-center justify-between">
              <span>🚀 Ofrecer Plataforma del Catálogo</span>
              <span className="bg-amber-200 text-amber-900 px-2 py-0.5 rounded text-[10px]">Anti-Spam 35x</span>
            </div>
            <select
              className="w-full border-2 border-amber-300 rounded-xl p-2.5 text-sm font-bold bg-white text-slate-800"
              value={selectedCatalogId}
              onChange={(e) => setSelectedCatalogId(e.target.value)}
            >
              {catalogItems.map(p => (
                <option key={p.id} value={p.id}>
                  {p.nombre} {p.precio ? `(S/ ${p.precio})` : ''}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 10, 15, 20].map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setModalDiscount(d)}
                  className={`py-1.5 rounded-lg font-bold text-xs border ${modalDiscount === d ? 'bg-pink-600 text-white border-pink-600' : 'bg-white text-slate-700 border-amber-200'}`}
                >
                  {d === 0 ? 'Normal' : `-${d}%`}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => triggerWhatsAppAlert(client, 'ofrecer_catalogo', null, null, { productObj: chosenCatalogProduct, discountPercent: modalDiscount })}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-black rounded-xl text-xs shadow flex items-center justify-center"
            >
              <Star className="w-4 h-4 mr-1.5" /> Enviar Explicación + Oferta {modalDiscount > 0 ? `(-${modalDiscount}%)` : ''}
            </button>
          </div>
        )}

        <div className="space-y-3">
          {client.categoria === 'software' ? (
            <>
              <button onClick={() => triggerWhatsAppAlert(client, 'ofrecer')} className="w-full p-4 bg-cyan-50 border-2 border-cyan-200 rounded-2xl flex items-center text-left hover:bg-cyan-100">
                <div className="bg-cyan-500 text-white p-2.5 rounded-xl mr-3"><Briefcase className="w-5 h-5" /></div>
                <div><div className="font-bold text-cyan-900">Ofrecer {client.servicio} 🚀</div></div>
              </button>
              <button onClick={() => triggerWhatsAppAlert(client, 'venta')} className="w-full p-4 bg-green-50 border-2 border-green-200 rounded-2xl flex items-center text-left hover:bg-green-100">
                <div className="bg-green-500 text-white p-2.5 rounded-xl mr-3"><Plus className="w-5 h-5" /></div>
                <div><div className="font-bold text-green-900">Entregar Credenciales</div></div>
              </button>
              <button onClick={() => triggerWhatsAppAlert(client, 'alerta')} className="w-full p-4 bg-orange-50 border-2 border-orange-200 rounded-2xl flex items-center text-left hover:bg-orange-100">
                <div className="bg-orange-500 text-white p-2.5 rounded-xl mr-3"><AlertTriangle className="w-5 h-5" /></div>
                <div><div className="font-bold text-orange-900">Alerta Vencimiento</div></div>
              </button>
            </>
          ) : (
            <>
              <button onClick={() => triggerWhatsAppAlert(client, 'venta')} className="w-full p-4 bg-green-50 border-2 border-green-200 rounded-2xl flex items-center text-left hover:bg-green-100">
                <div className="bg-green-500 text-white p-2.5 rounded-xl mr-3"><Plus className="w-5 h-5" /></div>
                <div><div className="font-bold text-green-900">Entregar Credenciales</div></div>
              </button>
              <button onClick={() => triggerWhatsAppAlert(client, 'alerta')} className="w-full p-4 bg-orange-50 border-2 border-orange-200 rounded-2xl flex items-center text-left hover:bg-orange-100">
                <div className="bg-orange-500 text-white p-2.5 rounded-xl mr-3"><AlertTriangle className="w-5 h-5" /></div>
                <div><div className="font-bold text-orange-900">Alerta Vencimiento</div></div>
              </button>
              <button onClick={() => triggerWhatsAppAlert(client, 'reenganche')} className="w-full p-4 bg-purple-50 border-2 border-purple-200 rounded-2xl flex items-center text-left hover:bg-purple-100">
                <div className="bg-purple-500 text-white p-2.5 rounded-xl mr-3"><RefreshCw className="w-5 h-5" /></div>
                <div><div className="font-bold text-purple-900">Reconectar (Ex-Cliente)</div></div>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default WaActionModal;
