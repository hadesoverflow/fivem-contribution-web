import React from 'react';
import { getWeaponUrl } from '../../assets/assetPaths';

export function WeaponIcon({ type = 'wrench', variant = 'card' }) {
  const file = type === 'machete' ? 'Machete-GTAV.png' : 'Wrench-GTAV.png';
  const alt = type === 'machete' ? 'Machete' : 'Cờ Lê';

  return (
    <img
      className={`weapon-img weapon-img--${variant}`}
      src={getWeaponUrl(file)}
      alt={alt}
    />
  );
}
