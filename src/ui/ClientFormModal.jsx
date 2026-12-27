import React, { useState, useMemo } from 'react';
import {
  ShieldCheck, Briefcase, MonitorPlay, X, Smartphone, AlertTriangle,
  Server, UserPlus, Key, Edit, Check, Calendar, MessageCircle
} from 'lucide-react';
import { getToday, addMonthsToDate, parseLicenseText } from '../services/utils';

const ClientFormModal = ({
  editingClient,
  initialCategory,
  integrantes,
  clientes,
  cuentasMaster,
  stockAV,
  plantillas,
  syncStatus,
  onClose,
  onSave
}) => {
  const isEdit = !!editingClient;
  const isAntivirus = initialCategory === 'antivirus';
  const isSoftware = initialCategory === 'software';
  const todayStr = getToday().toISOString().split('T')[0];
  const defaultMonths = isAntivirus ? 12 : 1;

  const [formData, setFormData] = useState(
    editingClient || {
      nombre: '',
      telefono: '',
      servicio: isAntivirus ? 'ESET NOD32 Premium' : isSoftware ? (plantillas[0]?.nombre || 'Software') : 'Netflix',
      categoria: initialCategory,
      fechaInicio: todayStr,
      fechaVencimiento: addMonthsToDate(todayStr, defaultMonths),
      idIntegrante: integrantes[0]?.id || '',
      proveedorKey: '',
      detallesLicencia: '',
      idMaster: '',
      perfil: '',
      pin: '',
      correoExterno: '',
      claveExterna: '',
      perfilExterno: ''
    }
  );

  const [duracionMeses, setDuracionMeses] = useState(editingClient ? '' : String(defaultMonths));
  const [tipoCuenta, setTipoCuenta] = useState(editingClient ? (editingClient.idMaster ? 'master' : 'externo') : isSoftware ? 'externo' : 'master');
  const [origenKey, setOrigenKey] = useState(editingClient ? 'manual' : 'inventario');
  const [idLlaveSeleccionada, setIdLlaveSeleccionada] = useState('');
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [perfilesAdicionales, setPerfilesAdicionales] = useState([]);

  const parsedPreview = useMemo(() => parseLicenseText(formData.detallesLicencia), [formData.detallesLicencia]);

  const clientesUnicos = useMemo(() => {
    const map = new Map();
    clientes.forEach(c => {
      if (!map.has(c.telefono) && c.nombre) map.set(c.telefono, c);
    });
    return Array.from(map.values());
  }, [clientes]);

  const filteredSuggestions = clientesUnicos.filter(
    c => c.nombre.toLowerCase().includes(formData.nombre.toLowerCase()) || String(c.telefono).includes(formData.nombre)
  );
  const existingClient = clientes.find(c => c.telefono === formData.telefono && (!editingClient || c.id !== editingClient.id));

  const plataformasAntivirus = Array.from(
    new Set(['ESET NOD32 Premium', 'ESET Internet Security', 'ESET Mobile Security', 'Kaspersky Plus', 'McAfee Total Protection', ...stockAV.map(k => k.producto)])
  ).sort();

  let plataformasDisponibles = [];
  if (isAntivirus) plataformasDisponibles = plataformasAntivirus;
  else if (isSoftware) plataformasDisponibles = plantillas.map(p => p.nombre);
  else plataformasDisponibles = Array.from(new Set(['Netflix', 'Disney+', 'Max', 'Amazon Prime', 'Spotify', ...cuentasMaster.map(m => m.plataforma)])).sort();

  const llavesDisponibles = stockAV.filter(k => k.producto === formData.servicio && k.estado === 'Disponible');

  return (
    <div className="fixed inset-0 bg-slate-900/80 z-[100] flex items-center justify-center p-4 md:p-6">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[95vh]">
        <div className={`p-6 text-white flex justify-between items-center rounded-t-3xl ${isAntivirus ? 'bg-gradient-to-r from-purple-700 to-purple-500' : isSoftware ? 'bg-gradient-to-r from-cyan-700 to-cyan-500' : 'bg-gradient-to-r from-blue-700 to-blue-500'}`}>
          <h3 className="font-bold text-2xl flex items-center">
            {isAntivirus ? <ShieldCheck className="w-7 h-7 mr-2" /> : isSoftware ? <Briefcase className="w-7 h-7 mr-2" /> : <MonitorPlay className="w-7 h-7 mr-2" />}
            {isAntivirus ? 'Vender Antivirus' : isSoftware ? 'Prospecto / Profesional' : 'Vender Perfil de Streaming'}
          </h3>
          <button onClick={onClose} className="bg-black/20 p-2 rounded-full hover:bg-black/40">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1 bg-slate-50">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-slate-800 flex items-center">
                <Smartphone className="w-5 h-5 mr-2 text-slate-400" /> Datos del {isSoftware ? 'Profesional' : 'Cliente'}
              </h4>
              <div className="text-xs bg-blue-50 text-blue-600 font-bold px-2 py-1 rounded border border-blue-200">
                ⚡ {clientesUnicos.length} en memoria
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-xs font-bold text-slate-500 mb-2">Nombre *</label>
                <input
                  className="w-full border-2 rounded-xl p-3 bg-slate-50 focus:bg-white"
                  value={formData.nombre}
                  onFocus={() => setShowAutocomplete(true)}
                  onChange={e => { setFormData({ ...formData, nombre: e.target.value }); setShowAutocomplete(true); }}
                  placeholder={isSoftware ? 'Ej. Ing. Sofía' : 'Ej. Carlos Pérez'}
                  onKeyDown={(e) => {
                    if ((e.key === 'Tab' || e.key === 'Enter') && showAutocomplete && filteredSuggestions.length > 0) {
                      e.preventDefault();
                      setFormData({ ...formData, nombre: filteredSuggestions[0].nombre, telefono: filteredSuggestions[0].telefono });
                      setShowAutocomplete(false);
                    }
                  }}
                />
                {showAutocomplete && formData.nombre.length > 0 && filteredSuggestions.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-white border-2 border-blue-200 rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                    {filteredSuggestions.map(s => (
                      <div
                        key={s.id}
                        className="p-3 hover:bg-blue-50 cursor-pointer border-b border-slate-100 flex justify-between items-center"
                        onClick={() => { setFormData({ ...formData, nombre: s.nombre, telefono: s.telefono }); setShowAutocomplete(false); }}
                      >
                        <span className="font-bold text-slate-700">{s.nombre}</span>
                        <span className="text-xs text-slate-400">+{s.telefono}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">WhatsApp (Sin código) *</label>
                <input
                  type="tel"
                  className="w-full border-2 rounded-xl p-3 bg-slate-50 focus:bg-white font-medium"
                  value={formData.telefono}
                  onChange={e => setFormData({ ...formData, telefono: e.target.value.replace(/\D/g, '') })}
                  placeholder="999888777"
                />
                {existingClient && (
                  <div className="text-xs text-orange-600 mt-2 font-bold flex items-center bg-orange-50 p-2 rounded-lg border border-orange-200">
                    <AlertTriangle className="w-4 h-4 mr-1.5" /> Ya registrado: {existingClient.nombre}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h4 className="font-bold text-slate-800 mb-4 flex items-center">
              <Server className="w-5 h-5 mr-2 text-slate-400" /> Asignación de Servicio
            </h4>
            <div className="mb-5">
              <label className="block text-xs font-bold text-slate-500 mb-2">Software / Producto *</label>
              <select
                className="w-full border-2 rounded-xl p-3 font-bold bg-slate-50"
                value={formData.servicio}
                onChange={e => {
                  setFormData({ ...formData, servicio: e.target.value, idMaster: '', proveedorKey: '' });
                  setIdLlaveSeleccionada('');
                  setPerfilesAdicionales([]);
                }}
              >
                {plataformasDisponibles.map(plat => <option key={plat} value={plat}>{plat}</option>)}
              </select>
              {isSoftware && plantillas.length === 0 && (
                <p className="text-xs text-red-500 mt-2 font-bold">⚠ No has creado ningún producto. Ve a la pestaña "Configuración".</p>
              )}
            </div>

            {!isAntivirus && (
              <div className={`${isSoftware ? 'bg-cyan-50 border-cyan-100' : 'bg-orange-50 border-orange-100'} border-2 rounded-2xl p-5 space-y-4`}>
                <div className="flex space-x-2 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
                  <button type="button" onClick={() => setTipoCuenta('externo')} className={`flex-1 py-2 text-sm font-bold rounded-lg ${tipoCuenta === 'externo' ? (isSoftware ? 'bg-cyan-600 text-white' : 'bg-indigo-500 text-white') : 'text-slate-500'}`}>
                    Asignar Acceso / Invitación
                  </button>
                  {!isSoftware && (
                    <button type="button" onClick={() => setTipoCuenta('master')} className={`flex-1 py-2 text-sm font-bold rounded-lg ${tipoCuenta === 'master' ? 'bg-orange-500 text-white' : 'text-slate-500'}`}>
                      Mis Cuentas Máster
                    </button>
                  )}
                </div>

                {tipoCuenta === 'master' && !isSoftware ? (
                  <div>
                    <select
                      className="w-full border-2 border-orange-200 rounded-xl p-3 font-medium bg-white"
                      value={formData.idMaster}
                      onChange={e => {
                        const mId = e.target.value;
                        if (!mId) return setFormData({ ...formData, idMaster: '', perfil: '' });
                        const ocupados = clientes.filter(c => c.idMaster === mId && c.id !== editingClient?.id).map(c => parseInt(c.perfil));
                        let sigPerfil = 1;
                        while (ocupados.includes(sigPerfil)) sigPerfil++;
                        setFormData({ ...formData, idMaster: mId, perfil: sigPerfil.toString() });
                      }}
                    >
                      <option value="">-- Seleccionar Cuenta Máster --</option>
                      {cuentasMaster.filter(m => formData.servicio.includes(m.plataforma) || m.plataforma.includes(formData.servicio)).map(m => (
                        <option key={m.id} value={m.id}>
                          {m.correo} (Libres: {(parseInt(m.limitePerfiles) || 5) - clientes.filter(c => c.idMaster === m.id && c.id !== editingClient?.id).length})
                        </option>
                      ))}
                    </select>
                    {formData.idMaster && (
                      <div className="space-y-3 mt-4">
                        <div className="flex gap-4 items-start">
                          <div className="w-1/3 flex items-center justify-center text-sm font-bold text-green-800 bg-green-100 rounded-xl border border-green-200 h-[52px]">Perfil {formData.perfil}</div>
                          <div className="w-2/3">
                            <input type="text" className="w-full border-2 border-orange-200 rounded-xl p-3.5 font-bold text-orange-900 bg-white" value={formData.pin || ''} onChange={(e) => setFormData({ ...formData, pin: e.target.value })} placeholder="PIN o Correo (Invitación)" />
                          </div>
                        </div>

                        {perfilesAdicionales.map((extra, idx) => (
                          <div key={idx} className="flex gap-4 items-start relative bg-orange-100/50 p-2 rounded-xl border border-orange-200 border-dashed">
                            <div className="w-1/3">
                              <input type="text" className="w-full border-2 border-orange-200 rounded-xl p-2.5 font-bold text-center text-green-800 bg-white" value={extra.perfil || ''} onChange={(e) => { const n = [...perfilesAdicionales]; n[idx].perfil = e.target.value; setPerfilesAdicionales(n); }} placeholder="Nº Perfil" />
                            </div>
                            <div className="w-2/3 relative">
                              <input type="text" className="w-full border-2 border-orange-200 rounded-xl p-2.5 font-bold text-orange-900 bg-white pr-10" value={extra.pin || ''} onChange={(e) => { const n = [...perfilesAdicionales]; n[idx].pin = e.target.value; setPerfilesAdicionales(n); }} placeholder="PIN o Correo (Extra)" />
                              <button type="button" onClick={() => setPerfilesAdicionales(perfilesAdicionales.filter((_, i) => i !== idx))} className="absolute right-2 top-2.5 text-red-500 hover:text-red-700"><X className="w-5 h-5" /></button>
                            </div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => {
                            const mId = formData.idMaster;
                            const ocupados = clientes.filter(c => c.idMaster === mId && c.id !== editingClient?.id).map(c => parseInt(c.perfil));
                            const ocupadosLocales = [parseInt(formData.perfil), ...perfilesAdicionales.map(p => parseInt(p.perfil))];
                            const todosOcupados = [...ocupados, ...ocupadosLocales];
                            let sigPerfil = 1;
                            while (todosOcupados.includes(sigPerfil)) sigPerfil++;
                            setPerfilesAdicionales([...perfilesAdicionales, { idMaster: mId, perfil: sigPerfil.toString(), pin: '' }]);
                          }}
                          className="w-full py-3 mt-2 bg-white border-2 border-orange-300 border-dashed text-orange-600 font-bold rounded-xl hover:bg-orange-50 flex items-center justify-center transition-colors"
                        >
                          <UserPlus className="w-5 h-5 mr-2" /> + Añadir otro perfil a esta venta
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <input type="email" placeholder="Correo Asignado" value={formData.correoExterno || ''} onChange={e => setFormData({ ...formData, correoExterno: e.target.value })} className={`col-span-2 md:col-span-1 border-2 ${isSoftware ? 'border-cyan-200' : 'border-indigo-100'} rounded-xl p-3 font-medium`} />
                      <input type="text" placeholder="Clave (Opcional)" value={formData.claveExterna || ''} onChange={e => setFormData({ ...formData, claveExterna: e.target.value })} className={`col-span-2 md:col-span-1 border-2 ${isSoftware ? 'border-cyan-200' : 'border-indigo-100'} rounded-xl p-3 font-medium`} />
                      {!isSoftware && <input type="text" placeholder="Perfil (Ej. P3)" value={formData.perfilExterno || ''} onChange={e => setFormData({ ...formData, perfilExterno: e.target.value })} className="border-2 border-indigo-100 rounded-xl p-3 font-bold text-center" />}
                      {!isSoftware && <input type="text" placeholder="PIN / Invitación" value={formData.pin || ''} onChange={e => setFormData({ ...formData, pin: e.target.value })} className="border-2 border-indigo-100 rounded-xl p-3 font-bold text-center" />}
                    </div>

                    {!isSoftware && perfilesAdicionales.map((extra, idx) => (
                      <div key={idx} className="flex gap-4 items-center bg-indigo-50/50 p-2 rounded-xl border border-indigo-200 border-dashed relative">
                        <div className="w-1/2">
                          <input type="text" placeholder="Perfil Extra (Ej. P4)" value={extra.perfilExterno || ''} onChange={(e) => { const n = [...perfilesAdicionales]; n[idx].perfilExterno = e.target.value; setPerfilesAdicionales(n); }} className="w-full border-2 border-indigo-100 rounded-xl p-2.5 font-bold text-center" />
                        </div>
                        <div className="w-1/2 relative">
                          <input type="text" placeholder="PIN Extra" value={extra.pin || ''} onChange={(e) => { const n = [...perfilesAdicionales]; n[idx].pin = e.target.value; setPerfilesAdicionales(n); }} className="w-full border-2 border-indigo-100 rounded-xl p-2.5 font-bold text-center pr-8" />
                          <button type="button" onClick={() => setPerfilesAdicionales(perfilesAdicionales.filter((_, i) => i !== idx))} className="absolute right-2 top-2.5 text-red-500 hover:text-red-700"><X className="w-5 h-5" /></button>
                        </div>
                      </div>
                    ))}

                    {!isSoftware && (
                      <button
                        type="button"
                        onClick={() => setPerfilesAdicionales([...perfilesAdicionales, { correoExterno: formData.correoExterno, claveExterna: formData.claveExterna, perfilExterno: '', pin: '' }])}
                        className="w-full py-3 bg-white border-2 border-indigo-200 border-dashed text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 flex items-center justify-center transition-colors"
                      >
                        <UserPlus className="w-5 h-5 mr-2" /> + Añadir otro perfil externo a esta venta
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {isAntivirus && (
              <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-5 mt-4">
                {!isEdit && (
                  <div className="flex space-x-2 bg-white p-1 rounded-xl shadow-sm border border-purple-200 mb-4">
                    <button type="button" onClick={() => setOrigenKey('inventario')} className={`flex-1 py-2 text-sm font-bold rounded-lg ${origenKey === 'inventario' ? 'bg-emerald-500 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
                      <Key className="w-4 h-4 inline mr-1" /> Usar de Inventario
                    </button>
                    <button type="button" onClick={() => { setOrigenKey('manual'); setFormData({ ...formData, proveedorKey: '' }); setIdLlaveSeleccionada(''); }} className={`flex-1 py-2 text-sm font-bold rounded-lg ${origenKey === 'manual' ? 'bg-purple-500 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
                      <Edit className="w-4 h-4 inline mr-1" /> Ingreso Manual
                    </button>
                  </div>
                )}

                {origenKey === 'inventario' && !isEdit ? (
                  <div>
                    <label className="block text-xs font-bold text-emerald-800 mb-2">Selecciona una KEY disponible ({llavesDisponibles.length} Libres)</label>
                    <select
                      className="w-full border-2 border-emerald-300 rounded-xl p-4 font-mono font-bold text-emerald-900 bg-white"
                      value={idLlaveSeleccionada}
                      onChange={e => {
                        const selectedId = e.target.value;
                        setIdLlaveSeleccionada(selectedId);
                        const keyObj = stockAV.find(k => k.id === selectedId);
                        if (keyObj) setFormData({ ...formData, proveedorKey: keyObj.llave });
                      }}
                    >
                      <option value="">-- Elige una KEY del inventario --</option>
                      {llavesDisponibles.map(k => <option key={k.id} value={k.id}>{k.llave}</option>)}
                    </select>
                    {llavesDisponibles.length === 0 && <p className="text-xs text-red-500 mt-2 font-bold">No tienes llaves disponibles para este producto.</p>}
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-black text-purple-900 mb-3 tracking-wide">KEY DEL PROVEEDOR *</label>
                    <input className="w-full border-2 border-purple-300 rounded-xl p-4 font-mono font-bold text-lg text-center uppercase bg-white focus:border-purple-600" value={formData.proveedorKey || ''} onChange={e => setFormData({ ...formData, proveedorKey: e.target.value.toUpperCase() })} placeholder="XXXX-XXXX-XXXX-XXXX" />
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-purple-200/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-black text-purple-900 uppercase tracking-wide">
                      📋 Datos del Equipo / Suscripción (Pega todo en una sola caja)
                    </label>
                    {parsedPreview?.codigo && !formData.proveedorKey && (
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, proveedorKey: parsedPreview.codigo })}
                        className="text-[11px] bg-purple-600 text-white px-2.5 py-1 rounded-lg font-bold hover:bg-purple-700"
                      >
                        Usar código "{parsedPreview.codigo}" como KEY
                      </button>
                    )}
                  </div>
                  <textarea
                    rows="5"
                    className="w-full border-2 border-purple-200 rounded-xl p-3 font-mono text-xs bg-white focus:border-purple-500 outline-none leading-relaxed"
                    placeholder={"Código de la suscripción: 3BD-DHS-SCM\nNombre de usuario: EAV-0506588304\nNombre del dispositivo: DESKTOP-91K1Q2J\nNombre del puesto: DESKTOP-91K1Q2J\nNombre de la aplicación: ESET NOD32 Antivirus\nVersión de la aplicación: 20.0.7.0\nSistema operativo: Windows 11 Pro(64-bit)\nMáquina: Intel(R) Core(TM) i3-1005G1 CPU @ 1.20GHz"}
                    value={formData.detallesLicencia || ''}
                    onChange={e => setFormData({ ...formData, detallesLicencia: e.target.value })}
                  />

                  {parsedPreview && (
                    <div className="bg-white border-2 border-emerald-200 rounded-xl p-3.5 space-y-2">
                      <div className="text-[11px] font-black uppercase text-emerald-700 flex items-center">
                        <Check className="w-4 h-4 mr-1" /> Desglose Ordenado Detectado Automáticamente:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {parsedPreview.codigo && <div className="bg-slate-50 p-2 rounded-lg border border-slate-100"><span className="text-slate-400 font-bold block text-[10px] uppercase">Código de Suscripción</span><span className="font-mono font-bold text-slate-800">{parsedPreview.codigo}</span></div>}
                        {parsedPreview.usuario && <div className="bg-slate-50 p-2 rounded-lg border border-slate-100"><span className="text-slate-400 font-bold block text-[10px] uppercase">Nombre de Usuario</span><span className="font-mono font-bold text-purple-700">{parsedPreview.usuario}</span></div>}
                        {parsedPreview.dispositivo && <div className="bg-slate-50 p-2 rounded-lg border border-slate-100"><span className="text-slate-400 font-bold block text-[10px] uppercase">Nombre del Dispositivo</span><span className="font-mono font-bold text-slate-800">{parsedPreview.dispositivo}</span></div>}
                        {parsedPreview.puesto && <div className="bg-slate-50 p-2 rounded-lg border border-slate-100"><span className="text-slate-400 font-bold block text-[10px] uppercase">Nombre del Puesto</span><span className="font-mono font-bold text-slate-800">{parsedPreview.puesto}</span></div>}
                        {parsedPreview.aplicacion && <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 sm:col-span-2"><span className="text-slate-400 font-bold block text-[10px] uppercase">Aplicación y Versión</span><span className="font-bold text-slate-800">{parsedPreview.aplicacion} {parsedPreview.version ? `(Versión ${parsedPreview.version})` : ''}</span></div>}
                        {parsedPreview.so && <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 sm:col-span-2"><span className="text-slate-400 font-bold block text-[10px] uppercase">Sistema Operativo</span><span className="text-slate-700 font-medium">{parsedPreview.so}</span></div>}
                        {parsedPreview.maquina && <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 sm:col-span-2"><span className="text-slate-400 font-bold block text-[10px] uppercase">Máquina / Hardware</span><span className="text-slate-700 font-medium">{parsedPreview.maquina}</span></div>}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h4 className="font-bold text-slate-800 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-slate-400" /> Duración del Servicio
              </h4>
              {isAntivirus && (
                <span className="text-[11px] font-bold bg-purple-100 text-purple-800 px-2.5 py-1 rounded-lg">
                  🛡️ Predefinido a 1 Año (Puedes elegir cualquier fecha o mes)
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">Inicio del Servicio (Cualquier fecha) *</label>
                <input
                  type="date"
                  className="w-full border-2 border-slate-200 rounded-xl p-3 font-bold bg-slate-50 focus:border-blue-500 outline-none"
                  value={formData.fechaInicio}
                  onChange={e => {
                    const nuevaFechaInicio = e.target.value;
                    const mesesParaSumar = duracionMeses ? parseInt(duracionMeses, 10) : (isAntivirus ? 12 : null);
                    setFormData({
                      ...formData,
                      fechaInicio: nuevaFechaInicio,
                      fechaVencimiento: (nuevaFechaInicio && mesesParaSumar)
                        ? addMonthsToDate(nuevaFechaInicio, mesesParaSumar)
                        : formData.fechaVencimiento
                    });
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">Duración Rápida</label>
                <select
                  className="w-full border-2 border-slate-200 rounded-xl p-3 bg-slate-50 text-sm font-bold focus:border-blue-500 outline-none"
                  value={duracionMeses}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDuracionMeses(val);
                    if (val) {
                      setFormData({
                        ...formData,
                        fechaVencimiento: addMonthsToDate(formData.fechaInicio, parseInt(val, 10))
                      });
                    }
                  }}
                >
                  <option value="">-- Fecha Manual Libre --</option>
                  <option value="1">1 Mes</option>
                  <option value="2">2 Meses</option>
                  <option value="3">3 Meses</option>
                  <option value="6">6 Meses</option>
                  <option value="12">1 Año (12 Meses)</option>
                  <option value="24">2 Años (24 Meses)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">Vencimiento Exacto (Editable) *</label>
                <input
                  type="date"
                  className="w-full border-2 border-blue-200 rounded-xl p-3 font-bold text-blue-900 bg-blue-50 focus:border-blue-600 outline-none"
                  value={formData.fechaVencimiento}
                  onChange={e => {
                    setDuracionMeses('');
                    setFormData({ ...formData, fechaVencimiento: e.target.value });
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t bg-white flex flex-col-reverse md:flex-row justify-end gap-3 rounded-b-3xl">
          <button onClick={onClose} className="px-6 py-3.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200">Cancelar</button>
          <button onClick={() => onSave(formData, false, tipoCuenta, idLlaveSeleccionada, perfilesAdicionales)} disabled={syncStatus === 'sincronizando' || !formData.nombre} className="px-6 py-3.5 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 disabled:opacity-50 flex items-center justify-center">
            Solo Guardar {perfilesAdicionales.length > 0 && `(${perfilesAdicionales.length + 1})`}
          </button>
          <button onClick={() => onSave(formData, true, tipoCuenta, idLlaveSeleccionada, perfilesAdicionales)} disabled={syncStatus === 'sincronizando' || !formData.nombre || (isSoftware && plantillas.length === 0)} className={`px-6 py-3.5 ${isAntivirus ? 'bg-purple-600' : isSoftware ? 'bg-cyan-600' : 'bg-green-500'} text-white rounded-xl font-bold shadow-lg disabled:opacity-50 flex items-center justify-center`}>
            <MessageCircle className="w-5 h-5 mr-2" /> Guardar y Notificar {perfilesAdicionales.length > 0 && `(${perfilesAdicionales.length + 1})`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientFormModal;
