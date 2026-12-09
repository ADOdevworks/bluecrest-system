'use client';

import React from 'react';

interface BlueCrestLogoProps {
  variant?: 'shield' | 'full' | 'watermark' | 'seal' | 'gold';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
  isWhite?: boolean;
}

export default function BlueCrestLogo({
  variant = 'shield',
  size = 'sm',
  showText = false,
  className = '',
  isWhite = false,
}: BlueCrestLogoProps) {
  // Strict height caps for mobile and desktop
  const sizeMap = {
    xs: { shield: 'h-6 w-6', textTitle: 'text-[11px]', textSub: 'text-[7px]', boxH: 'h-6' },
    sm: { shield: 'h-7 w-7 sm:h-8 sm:w-8', textTitle: 'text-xs sm:text-sm', textSub: 'text-[8px] sm:text-[9px]', boxH: 'h-7 sm:h-8' },
    md: { shield: 'h-9 w-9 sm:h-10 sm:w-10', textTitle: 'text-sm sm:text-base', textSub: 'text-[9px] sm:text-[10px]', boxH: 'h-9 sm:h-10' },
    lg: { shield: 'h-12 w-12 sm:h-14 sm:w-14', textTitle: 'text-lg sm:text-xl', textSub: 'text-xs', boxH: 'h-12 sm:h-14' },
    xl: { shield: 'h-16 w-16 sm:h-20 sm:w-20', textTitle: 'text-xl sm:text-2xl', textSub: 'text-xs sm:text-sm', boxH: 'h-16 sm:h-20' },
  };

  const currentSize = sizeMap[size] || sizeMap.sm;

  // Watermark for certificate background
  if (variant === 'watermark') {
    return (
      <div className={`pointer-events-none select-none flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 200 240" className="w-full h-full opacity-[0.06]" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M100 10 L180 50 V130 C180 185 100 225 100 225 C100 225 20 185 20 130 V50 Z" fill="#0b2b6b" stroke="#f59e0b" strokeWidth="8" />
          <path d="M100 35 L160 65 V125 C160 168 100 200 100 200 C100 200 40 168 40 125 V65 Z" fill="#ffffff" />
          <path d="M100 60 L120 100 H80 Z" fill="#0b2b6b" />
          <path d="M70 120 H130 V145 H70 Z" fill="#f59e0b" />
        </svg>
      </div>
    );
  }

  // Official Gold Academic Seal for Credentials
  if (variant === 'seal') {
    return (
      <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
        <svg viewBox="0 0 120 120" className="w-16 h-16 sm:w-20 sm:h-20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="60" r="56" fill="#fef3c7" stroke="#d97706" strokeWidth="4" strokeDasharray="4 2" />
          <circle cx="60" cy="60" r="48" fill="#0b2b6b" />
          <circle cx="60" cy="60" r="44" stroke="#f59e0b" strokeWidth="1.5" />
          <path d="M60 25 L75 42 L98 44 L81 60 L86 83 L60 71 L34 83 L39 60 L22 44 L45 42 Z" fill="#f59e0b" />
          <circle cx="60" cy="55" r="14" fill="#0b2b6b" stroke="#fef3c7" strokeWidth="1.5" />
          <text x="60" y="59" textAnchor="middle" fill="#fef3c7" fontSize="10" fontWeight="900" fontFamily="sans-serif">BCUC</text>
        </svg>
      </div>
    );
  }

  // Responsive Shield + Optional Typography Lockup
  return (
    <div className={`inline-flex items-center gap-2 sm:gap-2.5 shrink-0 select-none ${currentSize.boxH} ${className}`}>
      {/* Precision Vector Shield Icon */}
      <div className={`relative shrink-0 ${currentSize.shield} flex items-center justify-center`}>
        <svg viewBox="0 0 100 120" className="w-full h-full drop-shadow-sm" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Outer Shield Shell */}
          <path
            d="M50 4 L92 24 V64 C92 92 50 114 50 114 C50 114 8 92 8 64 V24 Z"
            fill={isWhite ? '#ffffff' : '#0b2b6b'}
            stroke="#f59e0b"
            strokeWidth="5"
          />
          {/* Inner Golden Inlay */}
          <path
            d="M50 16 L80 30 V60 C80 81 50 98 50 98 C50 98 20 81 20 60 V30 Z"
            fill={isWhite ? '#0b2b6b' : '#0d388a'}
          />
          {/* Gold Cross Hatching Motif */}
          <path d="M50 24 V90" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          <path d="M28 48 H72" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          {/* Center Academic Crest Star */}
          <polygon points="50,42 53,49 61,49 55,54 57,61 50,57 43,61 45,54 39,49 47,49" fill="#f59e0b" />
        </svg>
      </div>

      {/* Typography Lockup (Responsive for Mobile) */}
      {(showText || variant === 'full') && (
        <div className="flex flex-col justify-center leading-none tracking-tight">
          <div className="flex items-center gap-1">
            <span className={`font-black uppercase tracking-wider ${isWhite ? 'text-white' : 'text-white'} ${currentSize.textTitle}`}>
              BLUECREST
            </span>
          </div>
          <span className={`font-bold tracking-widest text-[#f59e0b] uppercase ${currentSize.textSub}`}>
            COLLEGE GHANA
          </span>
        </div>
      )}
    </div>
  );
}