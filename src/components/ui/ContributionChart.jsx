import React, { useMemo, useState } from 'react';
import { computeChartSeries } from '../../services/contributionService';
import { money } from '../../utils/formatters';

export function ContributionChart({
  reports,
  baselineReports,
  isPersonal = false,
  period = 'all',
  periodOffset = 0
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const { series, maxVal, ticks, subtitle, cashLegendLabel } = useMemo(
    () => computeChartSeries(reports, baselineReports, isPersonal, period, periodOffset),
    [reports, baselineReports, isPersonal, period, periodOffset]
  );

  const plotLeft = 52;
  const plotRight = 498;
  const plotTop = 14;
  const plotBottom = 176;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;
  const slotW = plotW / series.length;
  const barW = 40;

  const yOf = val => plotBottom - (Math.min(val, maxVal) / maxVal) * plotH;

  const points = series.map((d, i) => ({
    ...d,
    cx: plotLeft + slotW * (i + 0.5),
    barY: yOf(d.items),
    lineY: yOf(d.cashUnit)
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.lineY.toFixed(1)}`).join(' ');

  return (
    <div className="panel chart-panel-card">
      <div className="chart-card-head">
        <h2>
          {isPersonal ? 'Thống Kê Của Tôi' : 'Thống Kê Cống Hiến'} <span>{subtitle}</span>
        </h2>
      </div>
      <div className="chart-card-body">
        <div className="chart-svg-wrap">
          <svg viewBox="0 0 510 206" className="combo-chart-svg" role="img" aria-label="Thống kê cống hiến 7 ngày gần nhất">
            <defs>
              <linearGradient id="purpleBarGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9474f7" />
                <stop offset="48%" stopColor="#7756dc" />
                <stop offset="100%" stopColor="#4c32a8" />
              </linearGradient>
              <linearGradient id="purpleBarHover" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#aa8eff" />
                <stop offset="50%" stopColor="#8666eb" />
                <stop offset="100%" stopColor="#5a3ec0" />
              </linearGradient>
              <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {ticks.map((t, idx) => {
              const y = yOf(t);
              const isZero = t === 0;
              return (
                <g key={idx}>
                  <text x={plotLeft - 10} y={y + 3.5} textAnchor="end" className="chart-axis-text">
                    {money(t)}
                  </text>
                  <line
                    x1={plotLeft}
                    y1={y}
                    x2={plotRight}
                    y2={y}
                    stroke={isZero ? 'rgba(203, 213, 232, 0.34)' : 'rgba(175, 190, 220, 0.11)'}
                    strokeWidth={isZero ? '1.15' : '1'}
                  />
                  <circle cx={plotLeft} cy={y} r="1.4" fill="rgba(216, 224, 240, 0.65)" />
                  {isZero && <circle cx={plotRight} cy={y} r="1.4" fill="rgba(216, 224, 240, 0.65)" />}
                </g>
              );
            })}

            {points.map((p, i) => {
              const x = p.cx - barW / 2;
              const h = Math.max(0, plotBottom - p.barY);
              const r = Math.min(4, h / 2);
              const barPath =
                h > 0
                  ? `M ${x} ${plotBottom} L ${x} ${p.barY + r} Q ${x} ${p.barY} ${x + r} ${p.barY} L ${x + barW - r} ${p.barY} Q ${x + barW} ${p.barY} ${x + barW} ${p.barY + r} L ${x + barW} ${plotBottom} Z`
                  : '';
              return (
                <g
                  key={p.ddmm}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                  style={{ cursor: 'pointer' }}
                >
                  {barPath && (
                    <path
                      d={barPath}
                      fill={hoverIdx === i ? 'url(#purpleBarHover)' : 'url(#purpleBarGrad)'}
                      stroke="rgba(196, 178, 255, 0.25)"
                      strokeWidth="0.7"
                    />
                  )}
                  <text x={p.cx} y={plotBottom + 19} textAnchor="middle" className="chart-axis-text x-label">
                    {p.ddmm}
                  </text>
                  <rect x={plotLeft + slotW * i} y={plotTop} width={slotW} height={plotH} fill="transparent" />
                </g>
              );
            })}

            <path
              d={linePath}
              fill="none"
              stroke="#f5be41"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#goldGlow)"
              style={{ pointerEvents: 'none' }}
            />

            {points.map((p, i) => (
              <g key={`pt-${p.ddmm}`} style={{ pointerEvents: 'none' }}>
                <circle cx={p.cx} cy={p.lineY} r={hoverIdx === i ? '6.5' : '5'} fill="rgba(245, 190, 65, 0.28)" />
                <circle cx={p.cx} cy={p.lineY} r={hoverIdx === i ? '4.3' : '3.6'} fill="#ffd666" stroke="#fff3c4" strokeWidth="0.9" filter="url(#goldGlow)" />
              </g>
            ))}

            {hoverIdx !== null && points[hoverIdx] && (() => {
              const p = points[hoverIdx];
              const tipW = 148;
              const tipH = 44;
              const tipX = Math.min(Math.max(plotLeft + 4, p.cx - tipW / 2), plotRight - tipW - 4);
              const tipY = Math.max(4, Math.min(p.barY, p.lineY) - tipH - 10);
              return (
                <g style={{ pointerEvents: 'none' }}>
                  <rect x={tipX} y={tipY} width={tipW} height={tipH} rx="7" fill="#0d121ef2" stroke="#475269" strokeWidth="1" />
                  <text x={tipX + 9} y={tipY + 15} fill="#cbd5e8" fontSize="9.2" fontWeight="700">
                    {p.tooltipTitle || `Ngày ${p.ddmm}/2026`}
                  </text>
                  <text x={tipX + 9} y={tipY + 28} fill="#b89eff" fontSize="9">
                    Tài nguyên: {money(p.items)}
                  </text>
                  <text x={tipX + 9} y={tipY + 39} fill="#ffd363" fontSize="9">
                    Tiền IG: $ {money(p.rawCash)}
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>

        <div className="chart-side-legend">
          <div className="side-legend-item">
            <span className="swatch-purple" />
            <span>Số lượng tài nguyên</span>
          </div>
          <div className="side-legend-item">
            <span className="swatch-gold-line"><i /></span>
            <span>{cashLegendLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
