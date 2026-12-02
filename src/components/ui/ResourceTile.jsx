import React from 'react';
import { getIconUrl } from '../../assets/assetPaths';

export function ResourceTile({ name, asset, value, subtitle }) {
  return (
    <div className="resource-tile">
      <img src={getIconUrl(asset)} alt="" />
      <b>{name}</b>
      <strong>{value}</strong>
      {subtitle && <small>{subtitle}</small>}
    </div>
  );
}
