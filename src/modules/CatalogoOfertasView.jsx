import React, { useState, useMemo, useEffect } from 'react';
import { Star, Smartphone, MonitorPlay, Gift, RefreshCw, MessageCircle } from 'lucide-react';
import { VIP_CONFIG_ID } from '../config/constants';
import { buildCatalogOfferMessage, openWhatsApp } from '../services/whatsapp';
import Configuracion from './Configuracion';

const CatalogoOfertasView = ({ plantillas, setPlantillas, clientes, codigoPais, showToast, syncToSheets, syncStatus }) => {
  const catalogItems = useMemo(() => plantillas.filter(p => p.id !== VIP_CONFIG_ID), [plantillas]);
  const [selectedProductId, setSelectedProductId] = useState(catalogItems[0]?.id || '');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [randomSeed, setRandomSeed] = useState(() => Math.floor(Math.random() * 35));
  const [footerSeed, setFooterSeed] = useState(() => Math.floor(Math.random() * 10));
  const [subTab, setSubTab] = useState('cotizador');

  useEffect(() => {
    if (!selectedProductId && catalogItems.length > 0) setSelectedProductId(catalogItems[0].id);
  }, [catalogItems, selectedProductId]);

  const clientesUnicos = useMemo(() => {
    const map = new Map();
    clientes.forEach(c => {
      if (c.telefono && c.nombre && !map.has(String(c.telefono))) map.set(String(c.telefono), c);
    });
    return Array.from(map.values());
  }, [clientes]);

  const sugerencias = useMemo(() => {
    if (!clientName.trim()) return clientesUnicos.slice(0, 15);
    const term = clientName.toLowerCase();
    return clientesUnicos.filter(c => String(c.nombre).toLowerCase().includes(term) || String(c.telefono).includes(term)).slice(0, 15);
  }, [clientesUnicos, clientName]);

  const currentProduct = catalogItems.find(p => p.id === selectedProductId) || catalogItems[0] || null;

  const previewMsg = useMemo(() => {
    if (!currentProduct) return 'Primero agrega un producto o plataforma en la pestaña "Administrar Catálogo".';
    return buildCatalogOfferMessage({
      clientName: clientName.trim() || 'Cliente',
      productObj: currentProduct,
      discountPercent,
      headerIdx: randomSeed,
      footerIdx: footerSeed
    });
  }, [currentProduct, clientName, discountPercent, randomSeed, footerSeed]);

  const handleSendWhatsAppOffer = () => {
    if (!currentProduct) return showToast('Selecciona una plataforma del catálogo', 'error');
    if (!clientPhone.trim()) return showToast('Ingresa o selecciona el WhatsApp del cliente', 'error');
    const msgToSend = buildCatalogOfferMessage({
      clientName: clientName.trim() || 'Cliente',
      productObj: currentProduct,
      discountPercent,
      headerIdx: randomSeed,
      footerIdx: footerSeed
    });
    setRandomSeed(Math.floor(Math.random() * 35));
    setFooterSeed(Math.floor(Math.random() * 10));
    openWhatsApp(clientPhone, msgToSend, codigoPais);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center"><Star className="w-8 h-8 mr-3 text-amber-500" /> Catálogo, Ofertas y Descuentos</h1>
          <p className="text-slate-500 mt-1">Ofrece todas tus plataformas con explicación detallada, reglas, descuentos y 35 cabeceras anti-spam.</p>
        </div>
        <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
          <button onClick={() => setSubTab('cotizador')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${subTab === 'cotizador' ? 'bg-amber-500 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}`}>🚀 Enviar Oferta / Descuento</button>
          <button onClick={() => setSubTab('editor')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${subTab === 'editor' ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}`}>⚙️ Administrar Mi Catálogo ({catalogItems.length})</button>
        </div>
      </div>

      {subTab === 'editor' ? (
        <Configuracion plantillas={plantillas} setPlantillas={setPlantillas} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800 flex items-center"><Smartphone className="w-5 h-5 mr-2 text-amber-500" /> 1. Selecciona o Escribe al Cliente</h3>
                <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg border border-blue-200">⚡ {clientesUnicos.length} clientes en memoria</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">Nombre del Cliente *</label>
                  <input type="text" className="w-full border-2 border-slate-200 rounded-xl p-3 bg-slate-50 focus:bg-white focus:border-amber-500 outline-none font-bold" placeholder="Escribe una letra..." value={clientName} onFocus={() => setShowSuggestions(true)} onBlur={() => setTimeout(() => setShowSuggestions(false), 180)} onChange={(e) => { setClientName(e.target.value); setShowSuggestions(true); }} onKeyDown={(e) => { if ((e.key === 'Tab' || e.key === 'Enter') && showSuggestions && sugerencias.length > 0) { e.preventDefault(); setClientName(sugerencias[0].nombre); setClientPhone(String(sugerencias[0].telefono)); setShowSuggestions(false); } }} />
                  {showSuggestions && sugerencias.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white border-2 border-amber-300 rounded-xl shadow-2xl max-h-52 overflow-y-auto">
                      {sugerencias.map(s => (
                        <div key={s.id} onMouseDown={() => { setClientName(s.nombre); setClientPhone(String(s.telefono)); setShowSuggestions(false); }} className="p-3 hover:bg-amber-50 cursor-pointer border-b border-slate-100 flex justify-between items-center">
                          <span className="font-bold text-slate-800">{s.nombre}</span>
                          <span className="text-xs font-mono text-slate-500">+{s.telefono}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">WhatsApp (Sin código de país) *</label>
                  <input type="tel" className="w-full border-2 border-slate-200 rounded-xl p-3 bg-slate-50 focus:bg-white focus:border-amber-500 outline-none font-mono font-bold" placeholder="999888777" value={clientPhone} onChange={(e) => setClientPhone(e.target.value.replace(/\D/g, ''))} />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800 flex items-center"><MonitorPlay className="w-5 h-5 mr-2 text-blue-600" /> 2. Elige la Plataforma o Programa a Ofrecer</h3>
                <button onClick={() => setSubTab('editor')} className="text-xs font-bold text-blue-600 hover:underline">+ Agregar / Editar Plataformas</button>
              </div>
              {catalogItems.length === 0 ? (
                <div className="p-6 bg-amber-50 border-2 border-amber-200 border-dashed rounded-2xl text-center space-y-3">
                  <p className="text-sm font-bold text-amber-900">Aún no has cargado plataformas en tu catálogo.</p>
                  <button onClick={() => setSubTab('editor')} className="px-4 py-2 bg-amber-500 text-white rounded-xl font-bold text-sm shadow">Ir a Cargar Netflix, HBO, AutoCAD...</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                  {catalogItems.map(item => {
                    const isSelected = item.id === currentProduct?.id;
                    return (
                      <div key={item.id} onClick={() => { setSelectedProductId(item.id); setRandomSeed(Math.floor(Math.random() * 35)); setFooterSeed(Math.floor(Math.random() * 10)); }} className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex justify-between items-center ${isSelected ? 'border-amber-500 bg-amber-50/60 shadow-sm' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                        <div><div className="font-bold text-slate-800 text-sm">{item.nombre}</div><div className="text-[11px] text-slate-500 font-medium">{item.categoriaCatalogo || 'Catálogo'}</div></div>
                        {item.precio && <div className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-black text-xs rounded-lg">S/ {item.precio}</div>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-800 flex items-center"><Gift className="w-5 h-5 mr-2 text-pink-500" /> 3. Aplicar Promoción o Descuento (Opcional)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[{ label: 'Precio Normal', value: 0 }, { label: '🔥 -10% Dscto', value: 10 }, { label: '🔥 -15% Dscto', value: 15 }, { label: '🔥 -20% Dscto', value: 20 }].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDiscountPercent(opt.value)}
                    className={`py-3 px-3 rounded-xl font-bold text-xs border-2 transition-all ${discountPercent === opt.value ? 'bg-pink-600 text-white border-pink-600 shadow-md' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {currentProduct?.precio && (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl text-sm">
                  <span className="font-bold text-emerald-900">Precio calculado en el mensaje:</span>
                  <div className="font-black text-emerald-700 text-base">
                    {discountPercent > 0 ? (
                      <>
                        <span className="line-through text-slate-400 text-xs mr-2">S/ {currentProduct.precio}</span>
                        <span>S/ {(parseFloat(currentProduct.precio) * (1 - discountPercent / 100)).toFixed(2).replace(/\.00$/, '')} (-{discountPercent}%)</span>
                      </>
                    ) : (
                      <span>S/ {currentProduct.precio}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl flex flex-col h-full justify-between space-y-5">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 block">Sistema Anti-Spam Activo</span>
                    <h3 className="text-lg font-bold">Vista Previa del Mensaje</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRandomSeed(prev => (prev + 1) % 35);
                      setFooterSeed(prev => (prev + 1) % 10);
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl text-xs font-bold flex items-center border border-slate-700 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Cambiar Cabecera ({randomSeed + 1}/35)
                  </button>
                </div>

                <div className="bg-emerald-950/60 border border-emerald-800/60 rounded-2xl p-4 font-sans text-xs text-emerald-50 whitespace-pre-wrap max-h-[420px] overflow-y-auto leading-relaxed">
                  {previewMsg}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleSendWhatsAppOffer}
                  disabled={!currentProduct || !clientPhone.trim()}
                  className="w-full py-4 bg-green-500 hover:bg-green-600 disabled:opacity-40 text-white font-black rounded-2xl shadow-lg flex items-center justify-center text-base transition-all"
                >
                  <MessageCircle className="w-5 h-5 mr-2" /> Enviar Oferta por WhatsApp
                </button>
                <p className="text-[11px] text-slate-400 text-center">
                  Cada vez que envías un mensaje, la cabecera y la despedida rotan automáticamente entre 350 combinaciones para evitar bloqueos en WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CatalogoOfertasView;
