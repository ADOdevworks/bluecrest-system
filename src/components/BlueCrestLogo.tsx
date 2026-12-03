'use client';

import React from 'react';

interface BlueCrestLogoProps {
  className?: string;
  size?: number;
  variant?: 'shield' | 'full' | 'watermark' | 'seal' | 'gold';
}

export default function BlueCrestLogo({
  className = '',
  size = 48,
  variant = 'shield'
}: BlueCrestLogoProps) {
  // Watermark Style for Official Documents
  if (variant === 'watermark') {
    return (
      <div className={`pointer-events-none select-none opacity-[0.04] ${className}`}>
        <svg width={size} height={size} viewBox="0 0 300 320" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M150 10 L280 40 V150 C280 230 150 300 150 300 C150 300 20 230 20 150 V40 Z" fill="#0b2b6b" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`} style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 300 330"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md"
      >
        <defs>
          {/* Shield Primary Navy Gradient */}
          <linearGradient id="bcucShieldGrad" x1="150" y1="20" x2="150" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0b2b6b" />
            <stop offset="45%" stopColor="#123e94" />
            <stop offset="75%" stopColor="#0a255c" />
            <stop offset="100%" stopColor="#051433" />
          </linearGradient>

          {/* Silver Castle Gradient */}
          <linearGradient id="bcucSilverGrad" x1="80" y1="40" x2="220" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>

          {/* Silver Arc Swoosh Gradient */}
          <linearGradient id="bcucArcGrad" x1="10" y1="120" x2="290" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.2" />
            <stop offset="30%" stopColor="#f8fafc" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="70%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.2" />
          </linearGradient>

          {/* Ribbon Navy Gradient */}
          <linearGradient id="bcucRibbonGrad" x1="150" y1="260" x2="150" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#081e4a" />
            <stop offset="100%" stopColor="#040f26" />
          </linearGradient>

          {/* Gold Accent for Stamp Variant */}
          <linearGradient id="bcucGoldGrad" x1="0" y1="0" x2="300" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>

        {/* 1. MAIN SHIELD BODY */}
        <path
          d="M150 18 C220 18 275 35 285 45 C285 100 280 200 150 282 C20 200 15 100 15 45 C25 35 80 18 150 18 Z"
          fill="url(#bcucShieldGrad)"
          stroke="#ffffff"
          strokeWidth="3.5"
        />

        {/* Outer Fine Border */}
        <path
          d="M150 25 C215 25 268 40 276 49 C276 100 270 195 150 273 C30 195 24 100 24 49 C32 40 85 25 150 25 Z"
          stroke="#93c5fd"
          strokeWidth="1.2"
          strokeOpacity="0.6"
        />

        {/* 2. SILVER CASTLE TOWERS (5 Pillars) */}
        <g fill="url(#bcucSilverGrad)">
          {/* Pillar 1 (Left Outer) */}
          <rect x="88" y="78" width="18" height="38" rx="1.5" />
          {/* Pillar 2 */}
          <rect x="114" y="62" width="18" height="54" rx="1.5" />
          {/* Pillar 3 (Center Tallest) */}
          <rect x="141" y="48" width="18" height="68" rx="1.5" />
          {/* Pillar 4 */}
          <rect x="168" y="62" width="18" height="54" rx="1.5" />
          {/* Pillar 5 (Right Outer) */}
          <rect x="194" y="78" width="18" height="38" rx="1.5" />
        </g>

        {/* 3. SILVER HORIZON SWOOSH / BRIDGE ARC */}
        <path
          d="M10 142 C70 95 230 95 290 142 C235 110 65 110 10 142 Z"
          fill="url(#bcucArcGrad)"
        />

        {/* 4. "BlueCrest" INSTITUTIONAL TYPOGRAPHY */}
        <text
          x="150"
          y="182"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="bold"
          fontSize="35"
          letterSpacing="0.5"
        >
          BlueCrest
        </text>

        {/* 5. BOTTOM FOLDED RIBBON BANNER */}
        <g>
          {/* Left Ribbon Tail */}
          <path d="M45 285 L65 258 L65 292 Z" fill="#040f26" />
          {/* Right Ribbon Tail */}
          <path d="M255 285 L235 258 L235 292 Z" fill="#040f26" />

          {/* Center Curved Ribbon Body */}
          <path
            d="M50 262 C100 248 200 248 250 262 C265 298 250 305 150 318 C50 305 35 298 50 262 Z"
            fill="url(#bcucRibbonGrad)"
            stroke="#ffffff"
            strokeWidth="2.5"
          />

          {/* Ribbon Inscription: "Education for Life" */}
          <text
            x="150"
            y="292"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="bold"
            fontSize="14.5"
            letterSpacing="1.2"
          >
            Education for Life
          </text>
        </g>
      </svg>
    </div>
  );
}
