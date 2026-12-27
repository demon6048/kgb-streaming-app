import React, { useState } from 'react';
import { LOGO_URL } from '../config/constants';

const KgbNeonLogo = ({ size = 'md', showText = false }) => {
  const [imgError, setImgError] = useState(false);
  const dimensions =
    size === 'xl'
      ? 'w-28 h-28 sm:w-32 sm:h-32'
      : size === 'lg'
      ? 'w-12 h-12 sm:w-16 sm:h-16'
      : size === 'sm'
      ? 'w-8 h-8 sm:w-9 sm:h-9'
      : 'w-10 h-10 sm:w-12 sm:h-12';

  return (
    <div className="inline-flex items-center select-none flex-shrink-0">
      <div className={`relative ${dimensions} flex items-center justify-center flex-shrink-0`}>
        {!imgError ? (
          <img
            src={LOGO_URL}
            alt="KGB Streaming"
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => setImgError(true)}
            className="relative z-10 w-full h-full object-contain"
          />
        ) : (
          <svg viewBox="0 0 240 240" className="relative z-10 w-full h-full">
            <defs>
              <linearGradient id="kgbNeonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00f2fe" />
                <stop offset="45%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#d946ef" />
              </linearGradient>
              <linearGradient id="kgbTextGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00f5ff" />
                <stop offset="50%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#e879f9" />
              </linearGradient>
            </defs>
            <path d="M40 55 L22 40 L35 72 L18 85" stroke="#00f2fe" strokeWidth="2.5" fill="none" opacity="0.85" />
            <path d="M200 55 L218 40 L205 72 L222 85" stroke="#d946ef" strokeWidth="2.5" fill="none" opacity="0.85" />
            <path d="M38 175 L20 190 L48 195" stroke="#00f2fe" strokeWidth="2.5" fill="none" opacity="0.8" />
            <path d="M202 175 L220 190 L192 195" stroke="#d946ef" strokeWidth="2.5" fill="none" opacity="0.8" />
            <polygon points="120,14 214,62 196,174 120,226 44,174 26,62" fill="#050614" stroke="url(#kgbNeonGrad)" strokeWidth="7" />
            <polygon points="120,24 203,67 187,167 120,214 53,167 37,67" fill="none" stroke="url(#kgbNeonGrad)" strokeWidth="2" opacity="0.7" />
            <text x="120" y="132" textAnchor="middle" fill="url(#kgbTextGrad)" stroke="#ffffff" strokeWidth="1.5" fontFamily="Arial Black, Impact, sans-serif" fontWeight="900" fontStyle="italic" fontSize="64" letterSpacing="1">KGB</text>
            <polygon points="117,106 117,122 131,114" fill="#e879f9" />
            <text x="120" y="162" textAnchor="middle" fill="#ffffff" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="16" letterSpacing="5.5">STREAMING</text>
          </svg>
        )}
      </div>

      {showText && (
        <div className="ml-3 flex flex-col">
          <div className="flex items-center font-black text-xl tracking-wider italic leading-none">
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent">KGB</span>
            <span className="text-fuchsia-400 text-xs ml-1.5 not-italic font-extrabold px-1.5 py-0.5 rounded bg-fuchsia-500/10 border border-fuchsia-500/30">PRO</span>
          </div>
          <span className="text-[10px] font-black tracking-[0.28em] text-slate-300 uppercase mt-1">STREAMING</span>
        </div>
      )}
    </div>
  );
};

export default KgbNeonLogo;
