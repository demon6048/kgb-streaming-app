import React, { useState, useEffect, useMemo } from 'react';
import { Menu, DownloadCloud, RefreshCw } from 'lucide-react';
import './index.css';

// Configuración y Servicios Híbridos (Firebase Jefe + Sheets Empleado)
import { parametros, ADMIN_PASSWORD, LOGO_URL } from './config/constants';
import { getToday, getDaysRemaining, addMonthsToDate } from './services/utils';
import { subscribeToAllCollections } from './services/firebaseApi';
import {
  executeHybridSync,
  setSheetsBackupStatusListener,
  migrateFromSheetsToFirebase,
  backupAllFirebaseToSheets
} from './services/dataService';
import {
  buildStandardWhatsAppMessage,
  buildEsetGiftMessage,
  openWhatsApp,
  setWhatsAppLauncherListener
} from './services/whatsapp';

// Interfaz Compartida (UI)
import KgbNeonLogo from './ui/KgbNeonLogo';
import Sidebar from './ui/Sidebar';
import LoginScreen from './ui/LoginScreen';
import {
  SyncIndicator,
  DatabaseCenterModal,
  ToastContainer,
  ConfirmModal,
  EsetGiftModal
} from './ui/FeedbackUI';
import ClientFormModal from './ui/ClientFormModal';
import WaActionModal from './ui/WaActionModal';
import WhatsAppFallbackModal from './ui/WhatsAppFallbackModal';

// Módulos Independientes
import Dashboard from './modules/Dashboard';
import CatalogoOfertasView from './modules/CatalogoOfertasView';
import RegalosVipHboView from './modules/RegalosVipHboView';
import EngancheConocidosView from './modules/EngancheConocidosView';
import AgradecerRecomendadosView from './modules/AgradecerRecomendadosView';
import StreamingList from './modules/StreamingList';
import SoftwareList from './modules/SoftwareList';
import AntivirusList from './modules/AntivirusList';
import CampanasList from './modules/CampanasList';
import MasterAccountsList from './modules/MasterAccountsList';
import StockAntivirusList from './modules/StockAntivirusList';
import Configuracion from './modules/Configuracion';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('kgb_auth') === 'true');
  const [passwordInput, setPasswordInput] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [loginError, setLoginError] = useState(false);

  const [clientes, setClientes] = useState([]);
  const [cuentasMaster, setCuentasMaster] = useState([]);
  const [stockAV, setStockAV] = useState([]);
  const [plantillas, setPlantillas] = useState([]);
  const [integrantes, setIntegrantes] = useState([{ id: 'int1', nombre: 'Equipo Principal', telefono: '51999999999' }]);

  const [syncStatus, setSyncStatus] = useState('conectando');
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [sheetsBackupStatus, setSheetsBackupStatus] = useState('ok');
  const [sheetsPending, setSheetsPending] = useState(0);
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [dbBusyText, setDbBusyText] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [esetGiftClient, setEsetGiftClient] = useState(null);

  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [initialCategory, setInitialCategory] = useState('streaming');
  const [waActionModal, setWaActionModal] = useState(null);
  const [waFallbackData, setWaFallbackData] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setLoginError(false);
    setTimeout(() => {
      if (passwordInput === ADMIN_PASSWORD) {
        localStorage.setItem('kgb_auth', 'true');
        setIsAuthenticated(true);
      } else {
        setLoginError(true);
        setIsAuthenticating(false);
      }
    }, 900);
  };

  // Escucha el modal de respaldo cuando un navegador bloquea la ventana emergente de WhatsApp
  useEffect(() => {
    setWhatsAppLauncherListener((data) => {
      setWaFallbackData(data);
    });
    return () => setWhatsAppLauncherListener(null);
  }, []);

  // Escucha el estado del respaldo en segundo plano a Google Sheets ("El Empleado")
  useEffect(() => {
    setSheetsBackupStatusListener((status, pending) => {
      setSheetsBackupStatus(status);
      setSheetsPending(pending);
    });
    return () => setSheetsBackupStatusListener(null);
  }, []);

  // Conexión en tiempo real a Firebase Firestore ("El Jefe")
  useEffect(() => {
    if (!isAuthenticated) return;
    setSyncStatus('conectando');

    const unsubscribe = subscribeToAllCollections({
      onClientes: (rows) => setClientes(rows),
      onMasters: (rows) => setCuentasMaster(rows),
      onStockAV: (rows) => setStockAV(rows),
      onPlantillas: (rows) => setPlantillas(rows),
      onIntegrantes: (rows) => setIntegrantes(rows),
      onInitialLoadComplete: () => {
        setFirebaseReady(true);
        setSyncStatus('sincronizado');
      },
      onError: () => {
        setSyncStatus('error');
      }
    });

    return () => unsubscribe();
  }, [isAuthenticated]);

  const syncToSheets = async (accion, payload) => {
    setSyncStatus('sincronizando');
    try {
      await executeHybridSync(accion, payload);
      setSyncStatus('sincronizado');
      return true;
    } catch (error) {
      console.error('[Firebase Jefe] Error al guardar:', error);
      setSyncStatus('error');
      showToast('Error al guardar en Firebase (revisa reglas o conexión)', 'error');
      return false;
    }
  };

  const handleMigrateFromSheets = async () => {
    if (dbBusyText) return;
    setDbBusyText('Conectando con Google Sheets...');
    try {
      const counts = await migrateFromSheetsToFirebase((msg) => setDbBusyText(msg));
      const total = counts.clientes + counts.masters + counts.stockAV + counts.plantillas + counts.integrantes;
      showToast(`🚀 ¡Listo! ${total} registros migrados a Firebase (${counts.clientes} clientes)`);
      setIsDbModalOpen(false);
    } catch (err) {
      console.error('Error migrando desde Sheets:', err);
      showToast('No se pudo importar desde Google Sheets', 'error');
    } finally {
      setDbBusyText('');
    }
  };

  const handleForceBackupToSheets = async () => {
    if (dbBusyText) return;
    setDbBusyText('Iniciando respaldo total a Google Sheets...');
    try {
      const total = await backupAllFirebaseToSheets(
        { clientes, cuentasMaster, stockAV, plantillas },
        (msg) => setDbBusyText(msg)
      );
      showToast(`📋 ¡Respaldo completo! ${total} registros espejados en Google Sheets`);
    } catch (err) {
      console.error('Error respaldando a Sheets:', err);
      showToast('Error parcial respaldando a Google Sheets', 'error');
    } finally {
      setDbBusyText('');
    }
  };

  useEffect(() => {
    document.title = 'KGB STREAMING';
    ['icon', 'shortcut icon', 'apple-touch-icon'].forEach((rel) => {
      let link = document.querySelector(`link[rel="${rel}"]`);
      if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.type = 'image/png';
      link.href = LOGO_URL;
    });
  }, []);

  const processedClients = useMemo(() => {
    return clientes.map(client => {
      const rawCat = String(client.categoria || '').trim().toLowerCase();
      let normalizedCat = 'streaming';
      if (rawCat === 'antivirus' || (!rawCat && client.proveedorKey)) normalizedCat = 'antivirus';
      else if (rawCat === 'software') normalizedCat = 'software';

      const days = getDaysRemaining(client.fechaVencimiento);
      let statusInfo = { text: 'Activo', color: 'bg-green-100 text-green-800', urgency: 0 };
      if (days < 0) statusInfo = { text: 'Vencido', color: 'bg-gray-200 text-gray-800', urgency: 5 };
      else if (days === 0) statusInfo = { text: 'Vence hoy', color: 'bg-red-600 text-white', urgency: 4 };
      else if (days === 1) statusInfo = { text: 'Vence mañana', color: 'bg-red-100 text-red-800', urgency: 3 };
      else if (days <= 3) statusInfo = { text: 'Aviso Importante', color: 'bg-orange-100 text-orange-800', urgency: 2 };
      else if (days <= parametros.diasAlerta) statusInfo = { text: 'Próximo a vencer', color: 'bg-yellow-100 text-yellow-800', urgency: 1 };
      return { ...client, categoria: normalizedCat, daysRemaining: days, statusInfo };
    });
  }, [clientes]);

  const urgentClients = useMemo(() => {
    return processedClients.filter(c => c.statusInfo.urgency > 0).sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [processedClients]);

  const stats = useMemo(() => ({
    streamingPropios: clientes.filter(c => c.categoria === 'streaming' && c.idMaster).length,
    streamingExternos: clientes.filter(c => c.categoria === 'streaming' && !c.idMaster).length,
    software: clientes.filter(c => c.categoria === 'software').length,
    alertasPropias: urgentClients.filter(c => c.categoria === 'streaming' && c.idMaster && c.daysRemaining >= 0).length,
    alertasExternas: urgentClients.filter(c => c.categoria === 'streaming' && !c.idMaster && c.daysRemaining >= 0).length,
    antivirus: clientes.filter(c => c.categoria === 'antivirus').length,
    inactivos: processedClients.filter(c => c.daysRemaining < 0).length,
    llavesDisponibles: stockAV.filter(k => k.estado === 'Disponible').length
  }), [clientes, urgentClients, processedClients, stockAV]);

  const handleDeleteClient = (id) => {
    setConfirmAction({
      message: '¿Eliminar este registro permanentemente?',
      onConfirm: async () => {
        setClientes(prev => prev.filter(c => c.id !== id));
        setConfirmAction(null);
        showToast('Registro eliminado');
        await syncToSheets('eliminarCliente', { id });
      }
    });
  };

  // Blindado con try/catch + cuentasMaster para enviar correo y clave + respaldo si hay popup blocker
  const triggerWhatsAppAlert = (client, type, tipoCuenta, arrayClientesMultiples = null, customOfferOptions = null) => {
    try {
      const msg = buildStandardWhatsAppMessage({
        client,
        type,
        tipoCuenta,
        arrayClientesMultiples,
        customOfferOptions,
        plantillas,
        cuentasMaster
      });
      setWaActionModal(null);
      openWhatsApp(client?.telefono, msg, parametros.codigoPais);
    } catch (err) {
      console.error('[WhatsApp] Error generando mensaje:', err);
      showToast('Error al armar el mensaje de WhatsApp', 'error');
    }
  };

  // Abre WhatsApp SINCRÓNICAMENTE antes de los await para que ningún navegador lo bloquee
  const handleSaveClient = async (clientData, sendWhatsApp = false, tipoCuenta = 'master', idLlaveUsada = null, perfilesAdicionales = []) => {
    setIsClientModalOpen(false);
    showToast('Guardado al instante en Firebase ⚡');

    const isNew = !clientData.id;
    const finalClient = { ...clientData, id: isNew ? `C_${Date.now()}` : clientData.id };
    const clientesAGuardar = [finalClient];

    perfilesAdicionales.forEach((extraProfile, index) => {
      if (extraProfile.idMaster || extraProfile.perfilExterno || extraProfile.correoExterno) {
        clientesAGuardar.push({
          ...finalClient,
          id: `C_${Date.now()}_${index + 1}`,
          idMaster: extraProfile.idMaster || '',
          perfil: extraProfile.perfil || '',
          pin: extraProfile.pin || '',
          correoExterno: extraProfile.correoExterno || '',
          claveExterna: extraProfile.claveExterna || '',
          perfilExterno: extraProfile.perfilExterno || ''
        });
      }
    });

    // 1. Abrir WhatsApp INMEDIATAMENTE dentro del gesto del usuario (evita bloqueo de popup)
    if (sendWhatsApp) {
      triggerWhatsAppAlert(finalClient, 'venta', tipoCuenta, clientesAGuardar);
    }

    // 2. Guardar en Firebase y respaldar en Google Sheets
    for (const c of clientesAGuardar) {
      await syncToSheets('guardarCliente', c);
    }

    if (idLlaveUsada) {
      const llave = stockAV.find(k => k.id === idLlaveUsada);
      if (llave) {
        const updatedLlave = { ...llave, estado: 'Usada', idCliente: finalClient.id };
        await syncToSheets('guardarLlave', updatedLlave);
      }
    }
  };

  const handleGiveGift = (client) => {
    const llaveDisponible = stockAV.find(k => k.producto && String(k.producto).includes('ESET') && k.estado === 'Disponible');
    if (!llaveDisponible) {
      showToast('No hay llaves de ESET disponibles en inventario', 'error');
      return;
    }
    setEsetGiftClient(client);
  };

  const executeGiveGift = async (client, isAsiduo) => {
    setEsetGiftClient(null);
    const llaveDisponible = stockAV.find(k => k.producto && String(k.producto).includes('ESET') && k.estado === 'Disponible');
    if (!llaveDisponible) {
      showToast('No hay llaves de ESET disponibles en inventario', 'error');
      return;
    }

    const fechaInicio = getToday().toISOString().split('T')[0];
    const fechaVencimiento = addMonthsToDate(fechaInicio, 1);

    // 1. Abrir WhatsApp INMEDIATAMENTE dentro del clic del usuario
    const msg = buildEsetGiftMessage({ client, llave: llaveDisponible.llave, fechaVencimiento, isAsiduo });
    openWhatsApp(client.telefono, msg, parametros.codigoPais);

    // 2. Descontar llave y registrar regalo en Firebase + Sheets
    const updatedLlave = { ...llaveDisponible, estado: 'Usada', idCliente: client.id };
    await syncToSheets('guardarLlave', updatedLlave);

    const registroRegalo = {
      id: `C_${Date.now()}_GIFT`,
      nombre: client.nombre,
      telefono: client.telefono,
      servicio: 'ESET Mobile Security',
      categoria: 'antivirus',
      fechaInicio,
      fechaVencimiento,
      idIntegrante: integrantes[0]?.id || '',
      proveedorKey: llaveDisponible.llave,
      detallesLicencia: 'Regalo Promocional',
      idMaster: '', perfil: '', pin: '', correoExterno: '', claveExterna: '', perfilExterno: ''
    };

    showToast('Regalo guardado en Firebase y respaldado en Sheets');
    await syncToSheets('guardarCliente', registroRegalo);
  };

  const isFirebaseEmpty =
    firebaseReady &&
    clientes.length === 0 &&
    cuentasMaster.length === 0 &&
    stockAV.length === 0 &&
    plantillas.length === 0;

  if (!isAuthenticated) {
    return (
      <LoginScreen
        passwordInput={passwordInput}
        setPasswordInput={setPasswordInput}
        isAuthenticating={isAuthenticating}
        loginError={loginError}
        handleLogin={handleLogin}
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#f3f5fb] font-sans text-slate-900 overflow-hidden overscroll-none">
      <Sidebar
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setIsAuthenticated={setIsAuthenticated}
      />
      <div className="flex-1 flex flex-col h-full min-w-0 w-full overflow-hidden">
        <header className="bg-[#080a1c] text-white shadow-md border-b border-cyan-500/30 px-3 sm:px-6 py-3 flex justify-between items-center z-10 relative">
          <div className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500"></div>
          <div className="flex items-center min-w-0">
            <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden mr-2.5 text-cyan-400 hover:bg-white/10 p-1.5 rounded-lg flex-shrink-0">
              <Menu className="w-6 h-6" />
            </button>
            <div className="mr-2.5 flex-shrink-0"><KgbNeonLogo size="sm" showText={false} /></div>
            <div className="font-black tracking-wider uppercase text-xs md:text-sm truncate flex items-center min-w-0">
              <span className="hidden sm:inline text-slate-400 mr-2">PLATAFORMA OPERATIVA •</span>
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent truncate">{parametros.nombreNegocio}</span>
            </div>
          </div>
          <div className="flex-shrink-0 ml-2">
            <SyncIndicator
              syncStatus={syncStatus}
              sheetsBackupStatus={sheetsBackupStatus}
              sheetsPending={sheetsPending}
              onOpenDbCenter={() => setIsDbModalOpen(true)}
            />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5 md:p-8 bg-[#f3f5fb] relative">
          <div className="hidden md:flex fixed inset-0 left-64 items-center justify-center pointer-events-none select-none z-0 overflow-hidden">
            <img src={LOGO_URL} alt="" referrerPolicy="no-referrer" decoding="async" className="w-[420px] h-[420px] object-contain opacity-[0.04]" />
          </div>

          <div className="max-w-7xl mx-auto h-full relative z-10 space-y-6">
            {isFirebaseEmpty && (
              <div className="bg-gradient-to-r from-[#070818] via-[#0e1940] to-[#1d0b36] text-white p-5 sm:p-6 rounded-3xl border-2 border-cyan-400/50 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[11px] font-black uppercase">
                    👑 Firebase Conectado y Listo (Día 1)
                  </div>
                  <h2 className="text-lg sm:text-xl font-black">¿Traemos todos tus clientes desde Google Sheets a Firebase ahora?</h2>
                  <p className="text-xs text-slate-300">
                    Con 1 clic copiamos tus clientes, cuentas máster, stock de antivirus y catálogo a Firebase.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!!dbBusyText}
                  onClick={handleMigrateFromSheets}
                  className="px-5 py-3.5 bg-gradient-to-r from-cyan-400 to-fuchsia-500 hover:from-cyan-300 hover:to-fuchsia-400 disabled:opacity-50 text-slate-950 font-black rounded-2xl shadow-lg flex items-center justify-center text-sm flex-shrink-0"
                >
                  {dbBusyText ? (
                    <>
                      <RefreshCw className="w-5 h-5 mr-2 animate-spin" /> {dbBusyText}
                    </>
                  ) : (
                    <>
                      <DownloadCloud className="w-5 h-5 mr-2" /> Importar Base de Sheets (1 Clic)
                    </>
                  )}
                </button>
              </div>
            )}

            {activeTab === 'dashboard' && <Dashboard stats={stats} urgentClients={urgentClients} setWaActionModal={setWaActionModal} processedClients={processedClients} stockAV={stockAV} handleGiveGift={handleGiveGift} setActiveTab={setActiveTab} showToast={showToast} />}
            {activeTab === 'catalogo' && <CatalogoOfertasView plantillas={plantillas} setPlantillas={setPlantillas} clientes={clientes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'regalos_vip' && <RegalosVipHboView cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} setClientes={setClientes} plantillas={plantillas} setPlantillas={setPlantillas} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'enganche_conocidos' && <EngancheConocidosView cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} setClientes={setClientes} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'recomendados' && <AgradecerRecomendadosView cuentasMaster={cuentasMaster} clientes={clientes} setClientes={setClientes} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'streaming' && <StreamingList processedClients={processedClients} cuentasMaster={cuentasMaster} setWaActionModal={setWaActionModal} setEditingClient={setEditingClient} setInitialCategory={setInitialCategory} setIsClientModalOpen={setIsClientModalOpen} handleDeleteClient={handleDeleteClient} />}
            {activeTab === 'software' && <SoftwareList processedClients={processedClients} setWaActionModal={setWaActionModal} setEditingClient={setEditingClient} setInitialCategory={setInitialCategory} setIsClientModalOpen={setIsClientModalOpen} handleDeleteClient={handleDeleteClient} />}
            {activeTab === 'antivirus' && <AntivirusList processedClients={processedClients} setWaActionModal={setWaActionModal} setEditingClient={setEditingClient} setInitialCategory={setInitialCategory} setIsClientModalOpen={setIsClientModalOpen} handleDeleteClient={handleDeleteClient} />}
            {activeTab === 'campanas' && <CampanasList processedClients={processedClients} stockAV={stockAV} handleGiveGift={handleGiveGift} triggerWhatsAppAlert={triggerWhatsAppAlert} syncStatus={syncStatus} />}
            {activeTab === 'masters' && <MasterAccountsList cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} syncToSheets={syncToSheets} showToast={showToast} syncStatus={syncStatus} />}
            {activeTab === 'stock_av' && <StockAntivirusList stockAV={stockAV} setStockAV={setStockAV} syncToSheets={syncToSheets} showToast={showToast} setConfirmAction={setConfirmAction} syncStatus={syncStatus} />}
            {activeTab === 'configuracion' && <Configuracion plantillas={plantillas} setPlantillas={setPlantillas} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
          </div>
        </main>
      </div>

      {isClientModalOpen && (
        <ClientFormModal
          editingClient={editingClient}
          initialCategory={initialCategory}
          integrantes={integrantes}
          clientes={clientes}
          cuentasMaster={cuentasMaster}
          stockAV={stockAV}
          plantillas={plantillas}
          syncStatus={syncStatus}
          onClose={() => setIsClientModalOpen(false)}
          onSave={handleSaveClient}
        />
      )}

      {waActionModal && (
        <WaActionModal
          client={waActionModal}
          plantillas={plantillas}
          onClose={() => setWaActionModal(null)}
          triggerWhatsAppAlert={triggerWhatsAppAlert}
        />
      )}

      <WhatsAppFallbackModal
        fallbackData={waFallbackData}
        onClose={() => setWaFallbackData(null)}
      />

      <DatabaseCenterModal
        isOpen={isDbModalOpen}
        onClose={() => setIsDbModalOpen(false)}
        counts={{
          clientes: clientes.length,
          masters: cuentasMaster.length,
          stockAV: stockAV.length,
          plantillas: plantillas.length
        }}
        syncStatus={syncStatus}
        sheetsBackupStatus={sheetsBackupStatus}
        busyText={dbBusyText}
        onImportFromSheets={handleMigrateFromSheets}
        onBackupToSheets={handleForceBackupToSheets}
      />

      <EsetGiftModal client={esetGiftClient} onSelect={executeGiveGift} onClose={() => setEsetGiftClient(null)} />
      <ToastContainer toast={toast} />
      <ConfirmModal confirmAction={confirmAction} onClose={() => setConfirmAction(null)} />
    </div>
  );
}
