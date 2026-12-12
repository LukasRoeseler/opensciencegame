import React from 'react';
import type { CharacterId, Mood } from '../data/cases';

interface Props {
  characterId: CharacterId;
  mood: Mood;
  size?: 'sm' | 'md' | 'lg';
}

export const CharacterPortrait: React.FC<Props> = ({ characterId, mood, size = 'md' }) => {
  const sizeClass =
    size === 'sm' ? 'w-12 h-12' : size === 'lg' ? 'w-28 h-28' : 'w-20 h-20';

  const palettes: Record<
    CharacterId,
    { bg: string; skin: string; hair: string; shirt: string; accent: string; glasses?: boolean; beard?: boolean; headphones?: boolean }
  > = {
    lena: {
      bg: '#1c3b42',
      skin: '#f4cbb0',
      hair: '#4a2c20',
      shirt: '#38bdf8',
      accent: '#0284c7',
      glasses: true,
    },
    tariq: {
      bg: '#1b3a34',
      skin: '#c98e63',
      hair: '#1f1a18',
      shirt: '#10b981',
      accent: '#047857',
      beard: true,
    },
    maya: {
      bg: '#233146',
      skin: '#f6d5be',
      hair: '#e08b3b',
      shirt: '#6366f1',
      accent: '#4338ca',
      headphones: true,
    },
    clara: {
      bg: '#382a3d',
      skin: '#f0c3a6',
      hair: '#a8a29e',
      shirt: '#d97706',
      accent: '#b45309',
      glasses: true,
    },
  };

  const p = palettes[characterId];

  // Mouth path by mood
  const mouthPath =
    mood === 'thinking'
      ? 'M 43 63 Q 50 61 57 63'
      : mood === 'curious'
        ? 'M 44 62 Q 50 67 56 62'
        : mood === 'happy'
          ? 'M 41 60 Q 50 70 59 60'
          : 'M 40 59 Q 50 72 60 59';

  const browOffset = mood === 'thinking' ? -2 : mood === 'curious' ? -3 : 0;

  return (
    <div
      className={`${sizeClass} relative shrink-0 rounded-2xl overflow-hidden border border-white/15 shadow-inner select-none`}
      style={{ backgroundColor: p.bg }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Warm window backdrop glow */}
        <defs>
          <radialGradient id={`glow-${characterId}`} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fff7e6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#glow-${characterId})`} />

        {/* Subtle window blind lines */}
        <g opacity="0.12" stroke="#ffffff" strokeWidth="1.5">
          <line x1="0" y1="16" x2="100" y2="16" />
          <line x1="0" y1="28" x2="100" y2="28" />
          <line x1="0" y1="40" x2="100" y2="40" />
        </g>

        {/* Shoulders & Shirt */}
        <path d="M 16 102 C 18 78, 32 74, 50 74 C 68 74, 82 78, 84 102 Z" fill={p.shirt} />
        <path d="M 38 74 L 50 86 L 62 74" fill={p.accent} opacity="0.65" />

        {/* Neck */}
        <rect x="43" y="64" width="14" height="14" rx="5" fill={p.skin} />

        {/* Back hair for Lena & Maya */}
        {(characterId === 'lena' || characterId === 'maya') && (
          <path d="M 24 44 C 22 68, 28 76, 36 74 L 64 74 C 72 76, 78 68, 76 44 Z" fill={p.hair} />
        )}

        {/* Ears */}
        <circle cx="29" cy="51" r="5" fill={p.skin} />
        <circle cx="71" cy="51" r="5" fill={p.skin} />

        {/* Head */}
        <rect x="30" y="25" width="40" height="46" rx="19" fill={p.skin} />

        {/* Hair Top */}
        {characterId === 'clara' ? (
          <path d="M 27 45 C 26 22, 42 16, 52 18 C 68 18, 75 28, 73 45 C 68 33, 56 29, 44 31 C 34 32, 31 38, 27 45 Z" fill={p.hair} />
        ) : characterId === 'tariq' ? (
          <path d="M 29 42 C 29 22, 42 18, 50 18 C 62 18, 71 24, 71 42 C 66 32, 58 29, 50 29 C 41 29, 34 33, 29 42 Z" fill={p.hair} />
        ) : (
          <path d="M 27 44 C 27 21, 41 16, 51 17 C 66 17, 74 26, 73 44 C 66 31, 56 28, 43 32 C 35 34, 31 38, 27 44 Z" fill={p.hair} />
        )}

        {/* Beard for Tariq */}
        {p.beard && (
          <path d="M 31 54 C 31 68, 40 73, 50 73 C 60 73, 69 68, 69 54 C 65 62, 58 64, 50 64 C 42 64, 35 62, 31 54 Z" fill={p.hair} opacity="0.88" />
        )}

        {/* Eyebrows */}
        <g stroke={p.hair} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d={`M 37 ${43 + browOffset} Q 41 ${41 + browOffset} 45 ${43 + browOffset}`} />
          <path d={`M 55 ${43 + browOffset} Q 59 ${41 + browOffset} 63 ${43 + browOffset}`} />
        </g>

        {/* Eyes */}
        {mood === 'proud' ? (
          <g stroke="#1c1917" strokeWidth="2.6" strokeLinecap="round" fill="none">
            <path d="M 38 49 Q 41.5 45 45 49" />
            <path d="M 55 49 Q 58.5 45 62 49" />
          </g>
        ) : (
          <g fill="#1c1917">
            <circle cx="41.5" cy="49" r="2.7" />
            <circle cx="58.5" cy="49" r="2.7" />
            <circle cx="42.4" cy="48" r="0.9" fill="#ffffff" />
            <circle cx="59.4" cy="48" r="0.9" fill="#ffffff" />
          </g>
        )}

        {/* Blush when happy/proud */}
        {(mood === 'happy' || mood === 'proud') && (
          <g fill="#f43f5e" opacity="0.22">
            <ellipse cx="36" cy="56" rx="4" ry="2.2" />
            <ellipse cx="64" cy="56" rx="4" ry="2.2" />
          </g>
        )}

        {/* Glasses */}
        {p.glasses && (
          <g stroke="#1e293b" strokeWidth="2" fill="rgba(255,255,255,0.16)">
            <rect x="34.5" y="44" width="13.5" height="10" rx="3" />
            <rect x="52" y="44" width="13.5" height="10" rx="3" />
            <line x1="48" y1="49" x2="52" y2="49" />
          </g>
        )}

        {/* Mouth */}
        <path
          d={mouthPath}
          stroke={p.beard ? '#f8f3e8' : '#7c3a2d'}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Headphones around neck for Maya */}
        {p.headphones && (
          <g>
            <path d="M 34 74 Q 50 85 66 74" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect x="30" y="70" width="7" height="12" rx="3" fill="#38bdf8" />
            <rect x="63" y="70" width="7" height="12" rx="3" fill="#38bdf8" />
          </g>
        )}

        {/* Sparkle badge when proud */}
        {mood === 'proud' && (
          <g transform="translate(76, 12)" fill="#fbbf24">
            <path d="M 7 0 L 8.8 5.2 L 14 7 L 8.8 8.8 L 7 14 L 5.2 8.8 L 0 7 L 5.2 5.2 Z" />
          </g>
        )}
      </svg>
    </div>
  );
};
