import React from 'react';
import { getWeaponUrl } from '../../assets/assetPaths';

const WEAPON_FILES = {
  wrench: { file: 'Wrench-GTAV.png', alt: 'Cờ Lê' },
  machete: { file: 'Machete-GTAV.png', alt: 'Machete' },
  unarmed: { file: 'Emptyhanded-GTAV.png', alt: 'Tay Không' }
};

export function WeaponIcon({ type = 'wrench', variant = 'card' }) {
  const meta = WEAPON_FILES[type] || WEAPON_FILES.wrench;

  return (
    <img
      className={`weapon-img weapon-img--${variant} weapon-img--type-${type}`}
      src={getWeaponUrl(meta.file)}
      alt={meta.alt}
    />
  );
}
