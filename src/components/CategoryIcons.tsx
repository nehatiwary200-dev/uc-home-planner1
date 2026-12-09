import React from 'react';

interface IconProps {
  iconKey: string;
}

/**
 * Crisp, tactile layered 3D-inspired SVG illustrations matching the Urban Company
 * homepage category tiles and Native Smart Products so they load instantaneously
 * with zero broken external images.
 */
export const CategoryTileArt: React.FC<IconProps> = ({ iconKey }) => {
  switch (iconKey) {
    case 'instahelp':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="caddyBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="sprayBottle" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          {/* Spray bottle */}
          <path d="M48 16h12v5h-6l2 4h-8z" fill="#1D4ED8" />
          <rect x="44" y="25" width="14" height="24" rx="5" fill="url(#sprayBottle)" />
          <rect x="46" y="31" width="10" height="7" rx="1.5" fill="#EFF6FF" opacity="0.85" />
          {/* Yellow cloth draped */}
          <path d="M18 35c0-4 3-7 7-7h14c3 0 6 3 6 7v17H18V35z" fill="#FACC15" />
          <path d="M20 35c0-2 2-4 4-4h12v19H20V35z" fill="#FEF08A" opacity="0.55" />
          {/* Blue bucket */}
          <path d="M14 42h52l-4 24c-.5 3-3 5-6 5H24c-3 0-5.5-2-6-5l-4-24z" fill="url(#caddyBlue)" />
          <rect x="12" y="39" width="56" height="6" rx="3" fill="#60A5FA" />
          <rect x="33" y="49" width="14" height="4" rx="2" fill="#93C5FD" opacity="0.8" />
        </svg>
      );

    case 'salon-women':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="towelWrap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5ECE1" />
              <stop offset="100%" stopColor="#D9C5B2" />
            </linearGradient>
          </defs>
          {/* Shoulders / robe */}
          <path d="M18 72c2-13 11-20 22-20s20 7 22 20H18z" fill="#EFEAE4" />
          <path d="M31 53l9 13 9-13" fill="#E2D7CB" />
          {/* Neck */}
          <rect x="35" y="45" width="10" height="10" rx="4" fill="#E5B293" />
          {/* Head / towel */}
          <path d="M23 30c0-11 7-19 17-19s17 8 17 19c0 3-1 6-2 8H25c-1-2-2-5-2-8z" fill="url(#towelWrap)" />
          <ellipse cx="40" cy="36" rx="13" ry="15" fill="#E9B89A" />
          {/* Green spa mask */}
          <path d="M29 33c0-6 5-10 11-10s11 4 11 10c0 8-5 14-11 14s-11-6-11-14z" fill="#84A98C" opacity="0.9" />
          {/* Closed eyes */}
          <path d="M33 34c1.5 1.5 3.5 1.5 5 0" stroke="#4A5D4E" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M42 34c1.5 1.5 3.5 1.5 5 0" stroke="#4A5D4E" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          {/* Soft lips */}
          <path d="M37 42c1.8 1.2 4.2 1.2 6 0" stroke="#C97B63" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'salon-men':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          {/* Robe shoulders */}
          <path d="M17 72c2-13 12-19 23-19s21 6 23 19H17z" fill="#EBE7E1" />
          <path d="M32 54l8 12 8-12" fill="#DDD6CC" />
          {/* Neck */}
          <rect x="35" y="45" width="10" height="10" rx="4" fill="#DCAA8C" />
          {/* Hair */}
          <path d="M25 27c0-9 6-14 15-14s15 5 15 14v5H25v-5z" fill="#3B2B23" />
          {/* Face */}
          <rect x="27" y="23" width="26" height="27" rx="12" fill="#E3B395" />
          {/* Cucumber / eye patches */}
          <ellipse cx="34" cy="34" rx="4" ry="2.2" fill="#74A57F" />
          <ellipse cx="46" cy="34" rx="4" ry="2.2" fill="#74A57F" />
          {/* Shaving foam beard */}
          <path d="M27 37c0 8 5 14 13 14s13-6 13-14c-2 2-5 3-7 2-2 1-4 1-6 0-2 1-4 1-6 0-2 1-5 0-7-2z" fill="#F8FAFC" />
          <path d="M36 42c2 1 6 1 8 0" stroke="#B68065" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'cleaning-pest':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="vacRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>
          </defs>
          {/* Hose curve */}
          <path d="M35 28c-10 0-14 12-10 24" stroke="#374151" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          {/* Handle */}
          <rect x="37" y="13" width="6" height="14" rx="3" fill="#1F2937" />
          {/* Body */}
          <rect x="29" y="25" width="22" height="33" rx="9" fill="url(#vacRed)" />
          <rect x="34" y="31" width="12" height="14" rx="4" fill="#7F1D1D" opacity="0.4" />
          {/* Base nozzle */}
          <rect x="20" y="56" width="40" height="8" rx="3" fill="#1F2937" />
          {/* Wheels */}
          <circle cx="27" cy="60" r="4.5" fill="#4B5563" />
          <circle cx="53" cy="60" r="4.5" fill="#4B5563" />
        </svg>
      );

    case 'wall-panels':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          {/* Marble backing tile */}
          <rect x="24" y="14" width="38" height="44" rx="4" fill="#E5E7EB" />
          <path d="M28 24l18 14M44 18l12 22" stroke="#D1D5DB" strokeWidth="1.5" />
          {/* Wood slat panel foreground */}
          <rect x="17" y="24" width="38" height="42" rx="4" fill="#C69C72" />
          <rect x="21" y="24" width="4" height="42" fill="#9A714C" />
          <rect x="29" y="24" width="4" height="42" fill="#9A714C" />
          <rect x="37" y="24" width="4" height="42" fill="#9A714C" />
          <rect x="45" y="24" width="4" height="42" fill="#9A714C" />
        </svg>
      );

    case 'painting':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          {/* Yellow roller */}
          <rect x="19" y="15" width="38" height="15" rx="5" fill="#FACC15" />
          <rect x="19" y="24" width="38" height="6" rx="3" fill="#EAB308" />
          {/* Wire frame */}
          <path d="M57 22h5v11c0 3-2 5-5 5H40v9" stroke="#6B7280" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Wooden handle */}
          <rect x="35" y="45" width="10" height="22" rx="4" fill="#D97736" />
          <rect x="37" y="47" width="3" height="18" rx="1.5" fill="#F59E0B" opacity="0.45" />
        </svg>
      );

    case 'ac-appliance':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="washerBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D1D5DB" />
              <stop offset="100%" stopColor="#9CA3AF" />
            </linearGradient>
          </defs>
          {/* Machine body */}
          <rect x="18" y="14" width="44" height="52" rx="6" fill="url(#washerBody)" />
          {/* Control panel */}
          <rect x="18" y="14" width="44" height="12" rx="5" fill="#374151" />
          <circle cx="48" cy="20" r="3" fill="#9CA3AF" />
          <rect x="24" y="18" width="12" height="4" rx="1" fill="#6B7280" />
          {/* Drum */}
          <circle cx="40" cy="46" r="14" fill="#4B5563" />
          <circle cx="40" cy="46" r="10.5" fill="#1F2937" />
          <path d="M33 43c3-4 11-4 14 0" stroke="#9CA3AF" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5" />
        </svg>
      );

    case 'electrician-plumber':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          {/* Wrench */}
          <path d="M24 22l34 34c2 2 2 5 0 7s-5 2-7 0L17 29l7-7z" fill="#64748B" />
          <circle cx="22" cy="24" r="9" fill="#64748B" />
          <rect x="13" y="15" width="8" height="8" rx="2" transform="rotate(45 17 19)" fill="#F5F5F5" />
          {/* Screwdriver shaft */}
          <path d="M56 20L30 46" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M55 17l7 3-4 6-5-5 2-4z" fill="#64748B" />
          {/* Screwdriver red handle */}
          <path d="M34 42l-13 13c-2.5 2.5-2.5 6.5 0 9s6.5 2.5 9 0l13-13-9-9z" fill="#EA580C" />
        </svg>
      );

    case 'water-purifier':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <rect x="23" y="13" width="34" height="54" rx="6" fill="#27272A" />
          <rect x="25" y="15" width="30" height="36" rx="4" fill="#3F3F46" />
          <circle cx="40" cy="28" r="6" fill="none" stroke="#E4E4E7" strokeWidth="1.5" />
          <circle cx="40" cy="28" r="2" fill="#38BDF8" />
          <rect x="35" y="51" width="10" height="5" rx="1.5" fill="#71717A" />
          <rect x="26" y="61" width="28" height="3" rx="1.5" fill="#52525B" />
        </svg>
      );

    case 'smart-lock':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          {/* Lock body back */}
          <rect x="22" y="14" width="16" height="52" rx="4" fill="#8C6A52" />
          <circle cx="30" cy="26" r="3" fill="#27272A" />
          {/* Front lock keypad */}
          <rect x="42" y="16" width="15" height="48" rx="4" fill="#27272A" />
          <circle cx="49.5" cy="26" r="2.2" fill="#A1A1AA" />
          {/* Lever handle */}
          <rect x="45" y="38" width="24" height="6" rx="3" fill="#3F3F46" />
        </svg>
      );

    case 'native-ac':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          {/* Cool airflow mist */}
          <path d="M18 46h44l6 18H12l6-18z" fill="#BAE6FD" opacity="0.55" />
          <path d="M24 46h32l4 14H20l4-14z" fill="#7DD3FC" opacity="0.45" />
          {/* AC unit */}
          <rect x="10" y="22" width="60" height="24" rx="5" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <rect x="16" y="38" width="48" height="3.5" rx="1.5" fill="#D1D5DB" />
          <rect x="52" y="29" width="10" height="3" rx="1.5" fill="#94A3B8" />
        </svg>
      );

    default:
      return null;
  }
};
