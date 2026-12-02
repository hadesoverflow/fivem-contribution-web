import React from 'react';
import { getIconUrl } from '../../assets/assetPaths';

export function StatCard({ label, value, sub, asset }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        <img src={getIconUrl(asset || 'resource-crate.png')} alt="" />
      </div>
      <div className="stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{sub}</small>
      </div>
      <div className="stat-glow" />
    </div>
  );
}
