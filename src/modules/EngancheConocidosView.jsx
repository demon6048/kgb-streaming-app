import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  UserPlus, Smartphone, MonitorPlay, Star, RefreshCw,
  MessageCircle, Plus, Edit, Trash2
} from 'lucide-react';
import {
  CABECERAS_ENGANCHE_CONOCIDOS,
  CIERRES_ENGANCHE_CONOCIDOS,
  SERIES_GANCHO_SUGERIDAS,
  CATALOG_URL
} from '../config/constants';
import {
  getToday,
  addMonthsToDate,
  addDaysToDate,
  getDaysRemaining,
  formatDateToLocal,
  parseDateString
} from '../services/utils';
import { buildEngancheConocidosMessage, openWhatsApp } from '../services/whatsapp';

const EngancheConocidosView = ({
  cuentasMaster,
  setCuentasMaster,
  clientes,
  setClientes,
  integrantes,
  codigoPais,
  showToast,
  syncToSheets,
  syncStatus
}) => {
  const [subTab, setSubTab] = useState('enviar');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filtroSinStreaming, setFiltroSinStreaming] = useState(true);
  const [searchProspecto, setSearchProspecto] = useState('');

  const [modoCuenta, setModoCuenta] = useState('guardada');
  const [selectedMasterId, setSelectedMasterId] = useState('');
  const [manualPlatform, setManualPlatform] = useState('HBO Max');
  const [manualCorreo, setManualCorreo] = useState('');
  const [manualClave, setManualClave] = useState('');
  const [assignedProfile, setAssignedProfile] = useState('1');
  const [assignedPin, setAssignedPin] = useState('');

  const [giftDays, setGiftDays] = useState(15);
  const [serieGancho, setSerieGancho] = useState('');
  const [headerSeed, setHeaderSeed] = useState(() => Math.floor(Math.random() * CABECERAS_ENGANCHE_CONOCIDOS.length));
  const [footerSeed, setFooterSeed] = useState(() => Math.floor(Math.random() * CIERRES_ENGANCHE_CONOCIDOS.length));

  const [newPromoAcc, setNewPromoAcc] = useState({
    id: null,
    plataforma: 'HBO Max',
    correo: '',
    clave: '',
    limitePerfiles: 5,
    fechaRenovacion: addMonthsToDate(getToday().toISOString().split('T')[0], 1)
  });
  const [isCustomPromoPlat, setIsCustomPromoPlat] = useState(false);

  const cuentasDisponibles = useMemo(() => {
    const promos = cuentasMaster.filter(m => String(m.id).startsWith('MPROMO_') || String(m.id).startsWith('MVIP_'));
    const otras = cuentasMaster.filter(m => !String(m.id).startsWith('MPROMO_') && !String(m.id).startsWith('MVIP_'));
    return [...promos, ...otras];
  }, [cuentasMaster]);

  const calcularPerfilLibre = useCallback((masterId) => {
    if (!masterId) return '1';
    const ocupados = clientes
      .filter(c => c.idMaster === masterId && getDaysRemaining(c.fechaVencimiento) >= 0)
      .map(c => parseInt(c.perfil, 10))
      .filter(n => !isNaN(n));
    let sig = 1;
    while (ocupados.includes(sig)) sig++;
    return String(sig);
  }, [clientes]);

  useEffect(() => {
    if (!selectedMasterId && cuentasDisponibles.length > 0) {
      const firstId = cuentasDisponibles[0].id;
      setSelectedMasterId(firstId);
      setAssignedProfile(calcularPerfilLibre(firstId));
    }
  }, [cuentasDisponibles, selectedMasterId, calcularPerfilLibre]);

  const currentMaster = cuentasMaster.find(m => m.id === selectedMasterId) || cuentasDisponibles[0] || null;
  const activePlatformName = modoCuenta === 'guardada' ? (currentMaster?.plataforma || 'HBO Max') : manualPlatform;
  const activeCorreo = modoCuenta === 'guardada' ? (currentMaster?.correo || '') : manualCorreo;
  const activeClave = modoCuenta === 'guardada' ? (currentMaster?.clave || '') : manualClave;

  const prospectosBD = useMemo(() => {
    const telefonosConStreaming = new Set(
      clientes
        .filter(c => {
          const cat = String(c.categoria || 'streaming').toLowerCase();
          return cat === 'streaming' && !String(c.servicio || '').includes('(Enganche');
        })
        .map(c => String(c.telefono || '').trim())
    );

    const map = new Map();
    clientes.forEach(c => {
      const tel = String(c.telefono || '').trim();
      if (!tel || !c.nombre) return;
      if (!map.has(tel)) {
        map.set(tel, {
          id: c.id,
          nombre: c.nombre,
          telefono: tel,
          servicio: c.servicio,
          categoria: String(c.categoria || 'streaming').toLowerCase(),
          tieneStreaming: telefonosConStreaming.has(tel)
        });
      }
    });
    return Array.from(map.values());
  }, [clientes]);

  const sugerencias = useMemo(() => {
    const term = clientName.trim().toLowerCase();
    if (!term) return prospectosBD.slice(0, 15);
    return prospectosBD.filter(c => c.nombre.toLowerCase().includes(term) || c.telefono.includes(term)).slice(0, 15);
  }, [prospectosBD, clientName]);

  const listaProspectosRapida = useMemo(() => {
    const term = searchProspecto.trim().toLowerCase();
    return prospectosBD
      .filter(c => (filtroSinStreaming ? !c.tieneStreaming : true))
      .filter(c => !term || c.nombre.toLowerCase().includes(term) || c.telefono.includes(term) || String(c.servicio || '').toLowerCase().includes(term))
      .slice(0, 18);
  }, [prospectosBD, filtroSinStreaming, searchProspecto]);

  const sugerenciasSeries = useMemo(() => {
    const platLower = String(activePlatformName || '').toLowerCase();
    if (platLower.includes('hbo') || platLower.includes('max')) return SERIES_GANCHO_SUGERIDAS['HBO Max'];
    if (platLower.includes('apple')) return SERIES_GANCHO_SUGERIDAS['Apple TV+'];
    if (platLower.includes('crunchy')) return SERIES_GANCHO_SUGERIDAS['Crunchyroll'];
    if (platLower.includes('cine')) return SERIES_GANCHO_SUGERIDAS['Cine Star'];
    if (platLower.includes('disney')) return SERIES_GANCHO_SUGERIDAS['Disney+'];
    if (platLower.includes('netflix')) return SERIES_GANCHO_SUGERIDAS['Netflix'];
    return ['The Last of Us', 'Silo', 'Solo Leveling', 'Shōgun'];
  }, [activePlatformName]);

  const todayStr = getToday().toISOString().split('T')[0];
  const calculatedExpiryStr = addDaysToDate(todayStr, giftDays);

  const previewMsg = useMemo(() => {
    return buildEngancheConocidosMessage({
      clientName: clientName.trim() || 'Amigo/a',
      platformName: activePlatformName || 'HBO Max',
      days: giftDays,
      correo: activeCorreo || 'cuenta@ejemplo.com',
      clave: activeClave || 'ClavePromo123',
      perfil: assignedProfile || '1',
      pin: assignedPin,
      serieGancho,
      headerIdx: headerSeed,
      footerIdx: footerSeed
    });
  }, [clientName, activePlatformName, giftDays, activeCorreo, activeClave, assignedProfile, assignedPin, serieGancho, headerSeed, footerSeed]);

  const handleEnviarCortesia = async () => {
    if (!clientName.trim() || !clientPhone.trim()) return showToast('Escribe o selecciona el nombre y WhatsApp del contacto', 'error');
    if (modoCuenta === 'guardada' && !currentMaster) return showToast('Primero sube una cuenta en promoción o usa el modo Manual', 'error');
    if (modoCuenta === 'manual' && (!manualCorreo.trim() || !manualClave.trim())) return showToast('Completa el correo y contraseña de la cuenta promocional', 'error');

    const nuevoRegistro = {
      id: `C_${Date.now()}_ENG`,
      nombre: clientName.trim(),
      telefono: clientPhone.trim(),
      servicio: `${activePlatformName} (Enganche ${giftDays}d)`,
      categoria: 'streaming',
      fechaInicio: todayStr,
      fechaVencimiento: calculatedExpiryStr,
      idIntegrante: integrantes[0]?.id || '',
      idMaster: modoCuenta === 'guardada' && currentMaster ? currentMaster.id : '',
      perfil: modoCuenta === 'guardada' ? (assignedProfile || '1') : '',
      pin: assignedPin || '',
      correoExterno: modoCuenta === 'manual' ? manualCorreo.trim() : '',
      claveExterna: modoCuenta === 'manual' ? manualClave.trim() : '',
      perfilExterno: modoCuenta === 'manual' ? `Perfil ${assignedProfile || '1'}` : '',
      proveedorKey: '',
      detallesLicencia: `Enganche Conocidos ${giftDays} días${serieGancho ? ` | Rec: ${serieGancho.trim()}` : ''}`
    };

    const msgToSend = previewMsg;
    setClientes(prev => [nuevoRegistro, ...prev]);
    showToast(`Cortesía de ${giftDays} días registrada para ${clientName.trim()}`);
    setHeaderSeed(Math.floor(Math.random() * CABECERAS_ENGANCHE_CONOCIDOS.length));
    setFooterSeed(Math.floor(Math.random() * CIERRES_ENGANCHE_CONOCIDOS.length));

    openWhatsApp(clientPhone, msgToSend, codigoPais);
    await syncToSheets('guardarCliente', nuevoRegistro);
  };

  const handleSavePromoMaster = async (e) => {
    e.preventDefault();
    const isEditing = !!newPromoAcc.id;
    const newId = isEditing ? newPromoAcc.id : `MPROMO_${Date.now()}`;
    const obj = { ...newPromoAcc, id: newId };

    if (isEditing) setCuentasMaster(prev => prev.map(m => m.id === newId ? obj : m));
    else setCuentasMaster(prev => [obj, ...prev]);

    setSelectedMasterId(newId);
    setModoCuenta('guardada');
    setAssignedProfile('1');
    setNewPromoAcc({
      id: null,
      plataforma: 'HBO Max',
      correo: '',
      clave: '',
      limitePerfiles: 5,
      fechaRenovacion: addMonthsToDate(getToday().toISOString().split('T')[0], 1)
    });
    setIsCustomPromoPlat(false);
    showToast(isEditing ? 'Cuenta promocional actualizada' : 'Cuenta promocional guardada en Sheets');
    await syncToSheets('guardarMaster', obj);
  };

  const handleDeletePromoMaster = async (id) => {
    setCuentasMaster(prev => prev.filter(m => m.id !== id));
    showToast('Cuenta promocional eliminada');
    await syncToSheets('eliminarMaster', { id });
  };

  const enganchadosList = useMemo(() => {
    return clientes
      .filter(c =>
        String(c.servicio || '').includes('(Enganche') ||
        String(c.detallesLicencia || '').includes('Enganche Conocidos') ||
        String(c.id || '').endsWith('_ENG')
      )
      .sort((a, b) => new Date(a.fechaVencimiento) - new Date(b.fechaVencimiento));
  }, [clientes]);

  const enviarSeguimientoDia7 = (c) => {
    const platLimpia = String(c.servicio || 'Streaming').replace(/\s*\(Enganche.*?\)/i, '').trim();
    const msg = `¡Hola *${c.nombre}*! 😊 ¿Pudiste entrar bien a *${platLimpia}*? Cualquier cosita si necesitas ayuda para ponerlo en tu TV o celu, me avisas con confianza. 🙌🍿`;
    openWhatsApp(c.telefono, msg, codigoPais);
  };

  const enviarSeguimientoDia14 = (c) => {
    const platLimpia = String(c.servicio || 'Streaming').replace(/\s*\(Enganche.*?\)/i, '').trim();
    const msg = `¡Hola *${c.nombre}*! 👋 Ya casi se cumplen los días de prueba de *${platLimpia}*. ¿Qué tal te pareció el servicio? 😊\n\nSi te gustó y quieres conservar tu perfil fijo (o prefieres Disney+, Netflix u otra opción de mi catálogo 👉 ${CATALOG_URL}), me avisas y te lo dejo activo con precio especial 😊🙌.`;
    openWhatsApp(c.telefono, msg, codigoPais);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase tracking-wider mb-2">
            🚀 Plan 150 → 400 Clientes • 30 Mensajes Unificados Anti-Spam
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 flex items-center">
            <UserPlus className="w-8 h-8 mr-3 text-emerald-600" /> Enganche de Conocidos (15 Días Gratis)
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Regala 1 cortesía amigable a tus amigos, familiares y clientes de servicio técnico para engancharlos y llevarlos a tu nuevo catálogo web.
          </p>
        </div>

        <div className="flex flex-wrap bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm gap-1">
          <button type="button" onClick={() => setSubTab('enviar')} className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${subTab === 'enviar' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}`}>🎁 1. Enviar Cortesía ({CABECERAS_ENGANCHE_CONOCIDOS.length}x)</button>
          <button type="button" onClick={() => setSubTab('seguimiento')} className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${subTab === 'seguimiento' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}`}>📅 2. Seguimiento Día 7 / 14 ({enganchadosList.length})</button>
          <button type="button" onClick={() => setSubTab('cuentas')} className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${subTab === 'cuentas' ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}`}>🗄️ 3. Cuentas Promo ({cuentasMaster.filter(m => String(m.id).startsWith('MPROMO_')).length})</button>
        </div>
      </div>

      {subTab === 'enviar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h3 className="font-bold text-slate-800 flex items-center"><Smartphone className="w-5 h-5 mr-2 text-emerald-600" /> 1. ¿A quién le damos la cortesía hoy?</h3>
                <span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-200">🎯 {prospectosBD.filter(p => !p.tieneStreaming).length} clientes PC/AV sin Streaming</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">Nombre (Amigo, familiar o cliente PC) *</label>
                  <input type="text" className="w-full border-2 border-slate-200 rounded-xl p-3 bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none font-bold" placeholder="Ej. Julio, Tío Carlos, Andrea..." value={clientName} onFocus={() => setShowSuggestions(true)} onBlur={() => setTimeout(() => setShowSuggestions(false), 180)} onChange={(e) => { setClientName(e.target.value); setShowSuggestions(true); }} onKeyDown={(e) => { if ((e.key === 'Tab' || e.key === 'Enter') && showSuggestions && sugerencias.length > 0) { e.preventDefault(); setClientName(sugerencias[0].nombre); setClientPhone(sugerencias[0].telefono); setShowSuggestions(false); } }} />
                  {showSuggestions && sugerencias.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white border-2 border-emerald-300 rounded-xl shadow-2xl max-h-52 overflow-y-auto">
                      {sugerencias.map(s => (
                        <div key={s.id} onMouseDown={() => { setClientName(s.nombre); setClientPhone(s.telefono); setShowSuggestions(false); }} className="p-3 hover:bg-emerald-50 cursor-pointer border-b border-slate-100 flex justify-between items-center">
                          <div>
                            <div className="font-bold text-slate-800">{s.nombre}</div>
                            <div className="text-[10px] text-slate-400">{s.tieneStreaming ? '📺 Ya tiene Streaming' : `💻 Cliente ${s.categoria.toUpperCase()} (${s.servicio}) — SIN Streaming`}</div>
                          </div>
                          <span className="text-xs font-mono text-slate-500">+{s.telefono}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">WhatsApp (Sin código de país) *</label>
                  <input type="tel" className="w-full border-2 border-slate-200 rounded-xl p-3 bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none font-mono font-bold" placeholder="999888777" value={clientPhone} onChange={(e) => setClientPhone(e.target.value.replace(/\D/g, ''))} />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setFiltroSinStreaming(true)} className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${filtroSinStreaming ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>💻 Solo PC / Antivirus sin Streaming</button>
                    <button type="button" onClick={() => setFiltroSinStreaming(false)} className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${!filtroSinStreaming ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'}`}>🌐 Todos ({prospectosBD.length})</button>
                  </div>
                  <input type="text" placeholder="Filtrar nombre..." className="text-xs border border-slate-200 rounded-lg px-2.5 py-1 outline-none focus:border-emerald-500" value={searchProspecto} onChange={(e) => setSearchProspecto(e.target.value)} />
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {listaProspectosRapida.map(p => (
                    <button key={p.id} type="button" onClick={() => { setClientName(p.nombre); setClientPhone(p.telefono); }} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${clientPhone === p.telefono ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300'}`}>
                      {p.nombre} <span className="opacity-70 font-normal">({p.servicio})</span>
                    </button>
                  ))}
                  {listaProspectosRapida.length === 0 && (
                    <span className="text-xs text-slate-400">Puedes escribir arriba directamente el nombre y celular de cualquier amigo o familiar nuevo.</span>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h3 className="font-bold text-slate-800 flex items-center"><MonitorPlay className="w-5 h-5 mr-2 text-blue-600" /> 2. Cuenta de Cortesía (HBO, Apple TV+, Crunchyroll...)</h3>
                <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
                  <button type="button" onClick={() => setModoCuenta('guardada')} className={`px-3 py-1 rounded-lg ${modoCuenta === 'guardada' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}>Mis Cuentas ({cuentasDisponibles.length})</button>
                  <button type="button" onClick={() => setModoCuenta('manual')} className={`px-3 py-1 rounded-lg ${modoCuenta === 'manual' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}>Ingreso Rápido Manual</button>
                </div>
              </div>

              {modoCuenta === 'guardada' ? (
                cuentasDisponibles.length === 0 ? (
                  <div className="p-5 bg-blue-50 border-2 border-blue-200 border-dashed rounded-2xl text-center space-y-2">
                    <p className="text-sm font-bold text-blue-900">Aún no tienes cuentas cargadas en tu bóveda.</p>
                    <button type="button" onClick={() => setSubTab('cuentas')} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black shadow">+ Subir Cuenta Promo (HBO / Apple TV+ / Crunchyroll)</button>
                  </div>
                ) : (
                  <select className="w-full border-2 border-blue-200 rounded-xl p-3 font-bold bg-blue-50/40 text-slate-800 outline-none focus:border-blue-500" value={currentMaster?.id || ''} onChange={(e) => { const mId = e.target.value; setSelectedMasterId(mId); setAssignedProfile(calcularPerfilLibre(mId)); }}>
                    {cuentasDisponibles.map(m => {
                      const ocupados = clientes.filter(c => c.idMaster === m.id && getDaysRemaining(c.fechaVencimiento) >= 0).length;
                      const limit = parseInt(m.limitePerfiles, 10) || 5;
                      const tag = String(m.id).startsWith('MPROMO_') ? '🎁 PROMO' : String(m.id).startsWith('MVIP_') ? '👑 VIP' : '📺 MÁSTER';
                      return (
                        <option key={m.id} value={m.id}>
                          {tag} • {m.plataforma} — {m.correo} (Libres: {Math.max(0, limit - ocupados)}/{limit})
                        </option>
                      );
                    })}
                  </select>
                )
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Plataforma</label>
                    <select className="w-full border-2 border-slate-200 rounded-xl p-2.5 font-bold bg-white text-sm" value={manualPlatform} onChange={(e) => setManualPlatform(e.target.value)}>
                      <option value="HBO Max">HBO Max</option>
                      <option value="Apple TV+">Apple TV+</option>
                      <option value="Crunchyroll">Crunchyroll</option>
                      <option value="Cine Star">Cine Star</option>
                      <option value="Disney+">Disney+</option>
                      <option value="Netflix">Netflix</option>
                    </select>
                  </div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Correo *</label><input type="email" className="w-full border-2 border-slate-200 rounded-xl p-2.5 text-sm font-medium" placeholder="correo@promo.com" value={manualCorreo} onChange={(e) => setManualCorreo(e.target.value)} /></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Contraseña *</label><input type="text" className="w-full border-2 border-slate-200 rounded-xl p-2.5 text-sm font-medium" placeholder="Clave123" value={manualClave} onChange={(e) => setManualClave(e.target.value)} /></div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div><label className="block text-xs font-bold text-slate-500 mb-1">Nº de Perfil</label><input type="text" className="w-full border-2 border-slate-200 rounded-xl p-2.5 font-bold bg-slate-50" value={assignedProfile} onChange={(e) => setAssignedProfile(e.target.value)} /></div>
                <div><label className="block text-xs font-bold text-slate-500 mb-1">PIN (Opcional)</label><input type="text" className="w-full border-2 border-slate-200 rounded-xl p-2.5 font-bold bg-slate-50" placeholder="Vacío si no usa" value={assignedPin} onChange={(e) => setAssignedPin(e.target.value)} /></div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 mb-1">Días de Cortesía</label>
                  <div className="flex gap-1">
                    {[10, 15, 30].map(d => (
                      <button key={d} type="button" onClick={() => setGiftDays(d)} className={`flex-1 py-2.5 rounded-xl font-black text-xs border-2 ${giftDays === d ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>{d}d</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800 flex items-center text-sm sm:text-base"><Star className="w-5 h-5 mr-2 text-amber-500" /> 3. Serie o Película Recomendada (Opcional para enganchar)</h3>
                {serieGancho && <button type="button" onClick={() => setSerieGancho('')} className="text-xs font-bold text-slate-400 hover:text-red-500">Limpiar</button>}
              </div>
              <input type="text" className="w-full border-2 border-amber-200 rounded-xl p-3 bg-amber-50/30 focus:bg-white focus:border-amber-500 outline-none text-sm font-bold" placeholder="Ej. Te recomiendo empezar viendo The Last of Us o Silo..." value={serieGancho} onChange={(e) => setSerieGancho(e.target.value)} />
              <div className="flex flex-wrap gap-1.5">
                {sugerenciasSeries.map(s => (
                  <button key={s} type="button" onClick={() => setSerieGancho(s)} className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${serieGancho === s ? 'bg-amber-500 text-white border-amber-500' : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'}`}>🎬 {s}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#070818] text-white p-6 rounded-3xl shadow-xl border-2 border-emerald-500/40 flex flex-col h-full justify-between space-y-5">
              <div>
                <div className="flex justify-between items-center gap-2 mb-4">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400 block">30 Mensajes Unificados Anti-Spam</span>
                    <h3 className="text-lg font-bold">Vista Previa WhatsApp</h3>
                  </div>
                  <button type="button" onClick={() => { setHeaderSeed(prev => (prev + 1) % CABECERAS_ENGANCHE_CONOCIDOS.length); setFooterSeed(prev => (prev + 1) % CIERRES_ENGANCHE_CONOCIDOS.length); }} className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-emerald-300 rounded-xl text-xs font-bold flex items-center border border-emerald-400/30">
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Rotar ({headerSeed + 1}/30)
                  </button>
                </div>
                <div className="bg-emerald-950/60 border border-emerald-700/60 rounded-2xl p-4 font-sans text-xs text-emerald-50 whitespace-pre-wrap max-h-[430px] overflow-y-auto leading-relaxed">
                  {previewMsg}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between text-xs bg-white/5 px-3.5 py-2.5 rounded-xl border border-white/10">
                  <span className="text-slate-300">Vence en tu control el:</span>
                  <span className="font-black text-cyan-300">{formatDateToLocal(calculatedExpiryStr)} ({giftDays} días)</span>
                </div>
                <button type="button" onClick={handleEnviarCortesia} disabled={syncStatus === 'sincronizando' || !clientPhone.trim() || !clientName.trim()} className="w-full py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 disabled:opacity-40 text-slate-950 font-black rounded-2xl shadow-lg flex items-center justify-center text-sm sm:text-base transition-colors">
                  <MessageCircle className="w-5 h-5 mr-2" /> Registrar {giftDays} Días y Enviar por WhatsApp
                </button>
                <p className="text-[11px] text-slate-400 text-center">Incluye automáticamente tu nuevo catálogo oficial <strong>kgb-streaming.vercel.app</strong>.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'seguimiento' && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-black text-slate-800 text-lg">Seguimiento Suave de Enganchados (Día 7 y Día 14)</h3>
              <p className="text-xs text-slate-500 mt-0.5">Envía el saludo del Día 7 a mitad de prueba y el cierre suave del Día 14 con tu catálogo.</p>
            </div>
            <span className="px-3 py-1.5 bg-blue-100 text-blue-800 font-black text-xs rounded-full w-fit">{enganchadosList.length} Cortesías Registradas</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold text-xs uppercase"><tr><th className="px-6 py-4">Conocido / Cliente</th><th className="px-6 py-4">Plataforma de Cortesía</th><th className="px-6 py-4">Avance / Vencimiento</th><th className="px-6 py-4 text-right">Seguimiento 1 Clic</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {enganchadosList.map(c => {
                  const daysLeft = getDaysRemaining(c.fechaVencimiento);
                  const inicioDate = parseDateString(c.fechaInicio) || getToday();
                  const diasTranscurridos = Math.max(1, Math.floor((getToday() - inicioDate) / (1000 * 60 * 60 * 24)) + 1);
                  const masterObj = cuentasMaster.find(m => m.id === c.idMaster);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4"><div className="font-bold text-slate-800">{c.nombre}</div><div className="text-xs text-slate-500">+{c.telefono}</div></td>
                      <td className="px-6 py-4"><div className="font-bold text-emerald-700">{c.servicio}</div><div className="text-xs text-slate-500 font-mono">{masterObj ? `${masterObj.correo} (P${c.perfil || '1'})` : `${c.correoExterno || 'Manual'} ${c.perfilExterno || ''}`}</div></td>
                      <td className="px-6 py-4"><div className="font-bold text-slate-700">Día {diasTranscurridos} • Vence {formatDateToLocal(c.fechaVencimiento)}</div><span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${daysLeft < 0 ? 'bg-red-100 text-red-800' : daysLeft <= 2 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>{daysLeft < 0 ? `Terminó hace ${Math.abs(daysLeft)}d` : `Quedan ${daysLeft} días`}</span></td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          <button type="button" onClick={() => enviarSeguimientoDia7(c)} className="px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold rounded-xl text-xs inline-flex items-center"><MessageCircle className="w-3.5 h-3.5 mr-1" /> Día 7 (¿Todo bien?)</button>
                          <button type="button" onClick={() => enviarSeguimientoDia14(c)} className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs inline-flex items-center shadow-sm"><Star className="w-3.5 h-3.5 mr-1" /> Día 14 (Cerrar Venta)</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {enganchadosList.length === 0 && <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400 font-medium">Aún no has enviado cortesías desde Enganche de Conocidos.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'cuentas' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-emerald-200">
            <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center"><Plus className="w-5 h-5 mr-2 text-emerald-600" /> Subir Cuenta Promocional para Enganche</h3>
            <form onSubmit={handleSavePromoMaster} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4 items-end">
              <div className="xl:col-span-1">
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Plataforma</label>
                {!isCustomPromoPlat ? (
                  <select className="w-full border-2 border-emerald-200 rounded-xl p-3 font-bold bg-white" value={newPromoAcc.plataforma} onChange={(e) => { if (e.target.value === 'OTRA') { setIsCustomPromoPlat(true); setNewPromoAcc({ ...newPromoAcc, plataforma: '' }); } else setNewPromoAcc({ ...newPromoAcc, plataforma: e.target.value }); }}>
                    <option value="HBO Max">HBO Max</option>
                    <option value="Apple TV+">Apple TV+</option>
                    <option value="Crunchyroll">Crunchyroll</option>
                    <option value="Cine Star">Cine Star</option>
                    <option value="Disney+">Disney+</option>
                    <option value="Paramount+">Paramount+</option>
                    <option value="OTRA">➕ Otra plataforma...</option>
                  </select>
                ) : (
                  <input type="text" required autoFocus placeholder="Plataforma..." className="w-full border-2 border-emerald-200 rounded-xl p-3 font-bold" value={newPromoAcc.plataforma} onChange={(e) => setNewPromoAcc({ ...newPromoAcc, plataforma: e.target.value })} />
                )}
              </div>
              <div className="xl:col-span-2"><label className="block text-xs font-bold text-slate-500 mb-1.5">Correo de la Cuenta *</label><input type="email" required placeholder="ejemplo@promo.com" className="w-full border-2 border-slate-200 rounded-xl p-3 font-medium" value={newPromoAcc.correo} onChange={(e) => setNewPromoAcc({ ...newPromoAcc, correo: e.target.value })} /></div>
              <div className="xl:col-span-1"><label className="block text-xs font-bold text-slate-500 mb-1.5">Contraseña *</label><input type="text" required placeholder="Clave123" className="w-full border-2 border-slate-200 rounded-xl p-3 font-medium" value={newPromoAcc.clave} onChange={(e) => setNewPromoAcc({ ...newPromoAcc, clave: e.target.value })} /></div>
              <div className="xl:col-span-1 flex gap-2">
                <div className="w-1/2"><label className="block text-xs font-bold text-slate-500 mb-1.5">Perfiles</label><input type="number" min="1" required className="w-full border-2 border-slate-200 rounded-xl p-3 font-bold" value={newPromoAcc.limitePerfiles} onChange={(e) => setNewPromoAcc({ ...newPromoAcc, limitePerfiles: e.target.value })} /></div>
                <div className="w-1/2"><label className="block text-xs font-bold text-slate-500 mb-1.5">Vence</label><input type="date" required className="w-full border-2 border-slate-200 rounded-xl p-3 font-bold text-xs" value={newPromoAcc.fechaRenovacion} onChange={(e) => setNewPromoAcc({ ...newPromoAcc, fechaRenovacion: e.target.value })} /></div>
              </div>
              <div className="xl:col-span-1"><button type="submit" disabled={syncStatus === 'sincronizando'} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl p-3 shadow-lg flex justify-center items-center disabled:opacity-50"><Plus className="w-5 h-5 mr-1.5" /> {newPromoAcc.id ? 'Actualizar' : 'Guardar'}</button></div>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {cuentasMaster.filter(m => String(m.id).startsWith('MPROMO_')).map(master => {
              const activos = clientes.filter(c => c.idMaster === master.id && getDaysRemaining(c.fechaVencimiento) >= 0).length;
              const limit = parseInt(master.limitePerfiles, 10) || 5;
              const isFull = activos >= limit;
              return (
                <div key={master.id} className="p-5 rounded-2xl bg-white border-2 border-emerald-200 shadow-sm flex flex-col justify-between space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[11px] font-black uppercase">🎁 Cuenta Promo Enganche</span>
                      <div className="font-black text-slate-800 text-lg mt-1">{master.plataforma}</div>
                      <div className="font-mono text-xs text-slate-600 mt-0.5">👤 {master.correo}</div>
                      <div className="font-mono text-xs text-slate-500">🔑 {master.clave}</div>
                    </div>
                    <div className="flex space-x-1">
                      <button onClick={() => setNewPromoAcc(master)} className="p-2 text-slate-400 hover:text-blue-600"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDeletePromoMaster(master.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5"><span>Cupos de Prueba Ocupados</span><span className={isFull ? 'text-red-600' : 'text-emerald-600'}>{activos} / {limit}</span></div>
                    <div className="w-full bg-slate-200 rounded-full h-2"><div className={`h-full rounded-full ${isFull ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, (activos / limit) * 100)}%` }} /></div>
                  </div>
                  <button type="button" onClick={() => { setSelectedMasterId(master.id); setModoCuenta('guardada'); setAssignedProfile(calcularPerfilLibre(master.id)); setSubTab('enviar'); }} className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs transition-colors">🎁 Usar para enganchar conocidos ahora</button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default EngancheConocidosView;
