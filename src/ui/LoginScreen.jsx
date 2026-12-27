import React from 'react';
import { Lock, Loader2, Terminal } from 'lucide-react';
import KgbNeonLogo from './KgbNeonLogo';
import { parametros } from '../config/constants';

const LoginScreen = ({ passwordInput, setPasswordInput, isAuthenticating, loginError, handleLogin }) => (
  <div className="flex min-h-screen w-full bg-[#040511] items-center justify-center font-sans text-slate-300 relative overflow-hidden px-4">
    <div className="relative z-10 w-full max-w-md p-2 sm:p-8">
      <div className="bg-[#080a1c] border-2 border-cyan-400/30 p-6 sm:p-8 rounded-3xl shadow-2xl flex flex-col items-center relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500"></div>

        <div className="mb-5 relative">
          <KgbNeonLogo size="xl" showText={false} />
          {isAuthenticating && (
            <div className="absolute -bottom-2 -right-2 bg-[#080a1c] p-1.5 rounded-full border border-cyan-400">
              <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
            </div>
          )}
        </div>

        <h1 className="text-3xl font-black italic tracking-wider bg-gradient-to-r from-cyan-300 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent mb-1 uppercase">
          {parametros.nombreNegocio}
        </h1>
        <p className="text-slate-400 text-xs font-bold tracking-wide mb-8 text-center">
          {isAuthenticating ? '⚡ Desencriptando base de datos y sincronizando...' : 'ACCESO EXCLUSIVO • CENTRAL OPERATIVA'}
        </p>

        <form onSubmit={handleLogin} className="w-full space-y-5">
          <div className="relative">
            <Lock className="w-5 h-5 absolute left-4 top-3.5 text-cyan-400" />
            <input
              type="password"
              autoFocus
              disabled={isAuthenticating}
              placeholder="Ingrese su contraseña"
              className={`w-full bg-[#040511] border-2 ${loginError ? 'border-red-500 focus:border-red-500' : 'border-cyan-500/30 focus:border-fuchsia-500'} rounded-xl py-3.5 pl-12 pr-4 text-white placeholder:text-slate-600 outline-none transition-colors font-mono tracking-widest`}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
            />
            {loginError && (
              <p className="text-xs text-red-400 font-bold mt-2 absolute -bottom-5 left-1">
                Contraseña incorrecta, acceso denegado.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isAuthenticating || !passwordInput}
            className="w-full bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:from-cyan-400 hover:to-fuchsia-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black rounded-xl py-3.5 transition-colors flex items-center justify-center shadow-lg uppercase tracking-wider text-sm"
          >
            {isAuthenticating ? (
              <>Iniciando Sistema <Loader2 className="w-5 h-5 ml-2 animate-spin" /></>
            ) : (
              <>Entrar al Panel <Terminal className="w-5 h-5 ml-2" /></>
            )}
          </button>
        </form>
      </div>
      <div className="text-center mt-6 text-xs text-cyan-400/60 font-mono tracking-widest">KGB NEON SHIELD • 256-BIT ENCRYPTED</div>
    </div>
  </div>
);

export default LoginScreen;
