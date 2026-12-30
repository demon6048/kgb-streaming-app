import React, { useState } from 'react';
import { MessageCircle, Copy, Check, ExternalLink, X, AlertTriangle } from 'lucide-react';

const WhatsAppFallbackModal = ({ fallbackData, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!fallbackData) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fallbackData.message || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // Fallback clásico si clipboard API no está disponible
      const ta = document.createElement('textarea');
      ta.value = fallbackData.message || '';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 z-[260] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        <div className="p-5 bg-gradient-to-r from-emerald-600 to-green-500 text-white flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-6 h-6" />
            <div>
              <h3 className="font-black text-base">Mensaje de WhatsApp Listo</h3>
              <p className="text-xs text-emerald-100">
                {fallbackData.phone ? `Destino: +${fallbackData.phone}` : 'Verifica el número de destino'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-black/20 hover:bg-black/30"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {fallbackData.error ? (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{fallbackData.error}</span>
            </div>
          ) : (
            <p className="text-xs text-slate-600 font-medium">
              Tu navegador retuvo la ventana emergente automática. Toca el botón verde para abrir WhatsApp directamente o copia el mensaje:
            </p>
          )}

          <div className="bg-slate-900 text-emerald-100 rounded-2xl p-3.5 text-xs whitespace-pre-wrap max-h-52 overflow-y-auto font-sans leading-relaxed border border-slate-700">
            {fallbackData.message}
          </div>

          <div className="space-y-2.5">
            {fallbackData.url && (
              <a
                href={fallbackData.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" /> Abrir WhatsApp Ahora
              </a>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copied ? '¡Copiado!' : 'Copiar Texto'}
              </button>

              {fallbackData.url ? (
                <a
                  href={fallbackData.url}
                  className="py-2.5 px-3 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 font-bold text-xs flex items-center justify-center gap-1.5 text-center"
                >
                  Abrir Aquí Mismo
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 text-white font-bold text-xs"
                >
                  Cerrar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppFallbackModal;
