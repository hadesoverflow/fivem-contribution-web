import React from 'react';

const AVATAR_THEMES = [
  { bg1: '#5c1d24', bg2: '#23121a', shirt: '#b92b3a', hair: '#2a1812', skin: '#f1c3a2' },
  { bg1: '#3d3022', bg2: '#18151f', shirt: '#334155', hair: '#1e1b18', skin: '#ecc19c' },
  { bg1: '#2e2546', bg2: '#141322', shirt: '#e2e8f0', hair: '#3b2316', skin: '#f2c6a6' },
  { bg1: '#233846', bg2: '#111824', shirt: '#cbd5e1', hair: '#1c1917', skin: '#eab996' },
  { bg1: '#2b3548', bg2: '#131926', shirt: '#475569', hair: '#0f172a', skin: '#edd0b4' }
];

export function PlayerAvatar({ name = '', seed = '', size = 32 }) {
  const hash = String(seed + name).split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const t = AVATAR_THEMES[hash % AVATAR_THEMES.length];
  const gid = `av-${(seed || name).replace(/\W/g, '')}-${hash}-${size}`;

  return (
    <div className="rp-avatar" style={{ width: size, height: size }} title={name}>
      <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={t.bg1} />
            <stop offset="100%" stopColor={t.bg2} />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="20" fill={`url(#${gid})`} />
        <path d="M7 39c1.5-7 6.5-10.5 13-10.5S31.5 32 33 39" fill={t.shirt} />
        <path d="M15 28.5L20 33l5-4.5" fill="rgba(0,0,0,0.22)" />
        <rect x="17.2" y="23.5" width="5.6" height="6" rx="2.5" fill={t.skin} />
        <ellipse cx="20" cy="18.2" rx="6.6" ry="7.4" fill={t.skin} />
        <path d="M13.2 17.2c0-5.4 3.1-8.8 7-8.8 3.8 0 6.7 3.1 6.7 8.5-.9-1.9-2.5-3.1-4.8-3.4-1.8-.2-3.9.4-5.7 0-1.4-.3-2.4.9-3.2 3.7z" fill={t.hair} />
        <circle cx="17.6" cy="18.4" r="0.85" fill="#231815" />
        <circle cx="22.4" cy="18.4" r="0.85" fill="#231815" />
        <path d="M18.3 21.8q1.7 1.1 3.4 0" stroke="#8c5440" strokeWidth="1" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}
