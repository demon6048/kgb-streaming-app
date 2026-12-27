import React from 'react';
import {
  X, LayoutDashboard, Star, Gift, UserPlus, MonitorPlay,
  Briefcase, ShieldCheck, Server, Key, Settings, LogOut
} from 'lucide-react';
import KgbNeonLogo from './KgbNeonLogo';

const Sidebar = ({ isMobileMenuOpen, setIsMobileMenuOpen, activeTab, setActiveTab, setIsAuthenticated }) => {
  const go = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/75 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}
      <aside className={`fixed md:static inset-y-0 left-0 w-64 flex-shrink-0 bg-[#060716] text-slate-300 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-200 ease-out z-50 flex flex-col shadow-xl border-r border-cyan-500/20`}>
        <div className="p-4 sm:p-5 bg-[#040510] flex justify-between items-center border-b border-fuchsia-500/20 relative overflow-hidden">
          <KgbNeonLogo size="md" showText={true} />
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-slate-400 hover:text-cyan-400 p-1">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 flex flex-col space-y-1.5 px-3 relative">
          <div className="text-[11px] font-black text-cyan-400/70 uppercase tracking-widest mb-2 px-3 mt-2">Principal</div>
          <button onClick={() => go('dashboard')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-gradient-to-r from-cyan-500/20 via-blue-600/20 to-fuchsia-600/20 text-cyan-300 font-black border border-cyan-400/40 shadow-[0_0_15px_rgba(0,242,254,0.2)]' : 'hover:bg-white/5 hover:text-cyan-200'}`}>
            <LayoutDashboard className="w-5 h-5 mr-3 text-cyan-400" /> Panel de Control
          </button>
          <button onClick={() => go('catalogo')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'catalogo' ? 'bg-gradient-to-r from-cyan-500/20 to-fuchsia-600/20 text-fuchsia-300 font-black border border-fuchsia-400/40 shadow-[0_0_15px_rgba(217,70,239,0.2)]' : 'hover:bg-white/5 hover:text-fuchsia-200'}`}>
            <Star className="w-5 h-5 mr-3 text-fuchsia-400" /> Catálogo y Ofertas
          </button>
          <button onClick={() => go('campanas')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'campanas' ? 'bg-gradient-to-r from-fuchsia-600/20 to-purple-600/20 text-pink-300 font-black border border-pink-400/40 shadow-[0_0_15px_rgba(236,72,153,0.2)]' : 'hover:bg-white/5 hover:text-pink-200'}`}>
            <Gift className="w-5 h-5 mr-3 text-pink-400" /> Campañas y Regalos
          </button>
          <button onClick={() => go('regalos_vip')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'regalos_vip' ? 'bg-gradient-to-r from-cyan-500/20 via-indigo-600/25 to-fuchsia-600/25 text-cyan-200 font-black border border-cyan-400/40 shadow-[0_0_18px_rgba(168,85,247,0.25)]' : 'hover:bg-white/5 hover:text-indigo-200'}`}>
            <Gift className="w-5 h-5 mr-3 text-cyan-400" /> Regalos VIP (HBO)
          </button>
          <button onClick={() => go('enganche_conocidos')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'enganche_conocidos' ? 'bg-gradient-to-r from-emerald-500/25 via-cyan-500/20 to-blue-600/25 text-emerald-300 font-black border border-emerald-400/50 shadow-[0_0_18px_rgba(16,185,129,0.25)]' : 'hover:bg-white/5 hover:text-emerald-200'}`}>
            <UserPlus className="w-5 h-5 mr-3 text-emerald-400" /> Enganche Conocidos
          </button>
          <button onClick={() => go('recomendados')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'recomendados' ? 'bg-gradient-to-r from-amber-500/25 via-fuchsia-500/20 to-pink-600/25 text-amber-300 font-black border border-amber-400/50 shadow-[0_0_18px_rgba(245,158,11,0.25)]' : 'hover:bg-white/5 hover:text-amber-200'}`}>
            <Star className="w-5 h-5 mr-3 text-amber-400" /> Agradecer Recomendados
          </button>

          <div className="text-[11px] font-black text-fuchsia-400/70 uppercase tracking-widest mb-2 px-3 mt-6">Servicios y Licencias</div>
          <button onClick={() => go('streaming')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'streaming' ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-300 font-black border border-cyan-400/40 shadow-[0_0_15px_rgba(0,242,254,0.2)]' : 'hover:bg-white/5 hover:text-cyan-200'}`}>
            <MonitorPlay className="w-5 h-5 mr-3 text-cyan-400" /> Streaming
          </button>
          <button onClick={() => go('software')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'software' ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 font-black border border-cyan-400/40 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'hover:bg-white/5 hover:text-cyan-200'}`}>
            <Briefcase className="w-5 h-5 mr-3 text-cyan-400" /> Software Profesional
          </button>
          <button onClick={() => go('antivirus')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'antivirus' ? 'bg-gradient-to-r from-purple-600/25 to-fuchsia-600/25 text-fuchsia-300 font-black border border-fuchsia-400/40 shadow-[0_0_15px_rgba(217,70,239,0.2)]' : 'hover:bg-white/5 hover:text-fuchsia-200'}`}>
            <ShieldCheck className="w-5 h-5 mr-3 text-fuchsia-400" /> Antivirus
          </button>
          <button onClick={() => go('masters')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'masters' ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-indigo-300 font-black border border-indigo-400/40 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'hover:bg-white/5 hover:text-indigo-200'}`}>
            <Server className="w-5 h-5 mr-3 text-indigo-400" /> Cuentas Máster
          </button>
          <button onClick={() => go('stock_av')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'stock_av' ? 'bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 text-cyan-300 font-black border border-cyan-400/40 shadow-[0_0_15px_rgba(0,242,254,0.2)]' : 'hover:bg-white/5 hover:text-emerald-200'}`}>
            <Key className="w-5 h-5 mr-3 text-cyan-400" /> Stock Antivirus
          </button>

          <div className="text-[11px] font-black text-cyan-400/70 uppercase tracking-widest mb-2 px-3 mt-6">Administración</div>
          <button onClick={() => go('configuracion')} className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${activeTab === 'configuracion' ? 'bg-gradient-to-r from-cyan-500/20 to-fuchsia-500/20 text-white font-black border border-cyan-400/40' : 'hover:bg-white/5 hover:text-slate-100'}`}>
            <Settings className="w-5 h-5 mr-3 text-fuchsia-400" /> Configuración
          </button>
        </div>

        <div className="p-4 border-t border-cyan-500/20 bg-[#040510]">
          <button
            onClick={() => {
              localStorage.removeItem('kgb_auth');
              setIsAuthenticated(false);
            }}
            className="flex items-center justify-center w-full px-4 py-2.5 bg-gradient-to-r from-red-600/15 to-fuchsia-600/15 text-red-400 border border-red-500/30 hover:from-red-600 hover:to-fuchsia-600 hover:text-white rounded-xl transition-all font-bold text-sm shadow-sm"
          >
            <LogOut className="w-4 h-4 mr-2" /> Cerrar Sesión
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
