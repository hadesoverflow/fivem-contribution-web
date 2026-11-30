import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Archive,
  ArrowDownToLine,
  Award,
  Bell,
  Boxes,
  CalendarDays,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  Crown,
  Eye,
  EyeOff,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Minus,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Trophy,
  UserRound,
  Users,
  X
} from 'lucide-react';
import './style.css';

const ITEMS = [
  { key: 'flower', name: 'Hoa Mỹ Nhân', icon: '🌺', asset: 'flower.png' },
  { key: 'leafFlower', name: 'Lá Hoa Mỹ Nhân', icon: '🍃', asset: 'leaf.png' },
  { key: 'papaya', name: 'Trái Đu Đủ', icon: '🥭', asset: 'papaya.png' },
  { key: 'papayaLeaf', name: 'Lá Đu Đủ', icon: '🌿', asset: 'papaya-leaf.png' },
  { key: 'crystal', name: 'Mảnh Tinh Thạch', icon: '💎', asset: 'crystal.png' },
  { key: 'bomb', name: 'Trái Bom', icon: '💣', asset: 'bomb.png' },
  { key: 'fishing', name: 'Thẻ Cần Thủ', icon: '🎟️', asset: 'fishing-card.png' },
  { key: 'stone', name: 'Thẻ Đá', icon: '🪨', asset: 'stone.png' },
  { key: 'bandage', name: 'Băng Gạc Trắng', icon: '🩹', asset: 'bandage.png' },
  { key: 'cash', name: 'Tiền IG', icon: '💵', asset: 'money-stack.png' }
];

const RESOURCE_ITEMS = ITEMS.filter(i => i.key !== 'cash');

const initialUsers = [
  { id: 1, username: 'admin', password: 'admin123', role: 'Admin', igName: 'CaptainDino', igId: '1045', status: 'Active', created: '01/10/2026' },
  { id: 2, username: 'dinosaur', password: 'user123', role: 'User', igName: 'Dinosaur', igId: '1001', status: 'Active', created: '05/10/2026' },
  { id: 3, username: 'songnam', password: 'user123', role: 'User', igName: 'SongNam', igId: '1102', status: 'Active', created: '10/10/2026' },
  { id: 4, username: 'tvsn', password: 'user123', role: 'User', igName: 'TVSN', igId: '1158', status: 'Active', created: '12/10/2026' },
  { id: 5, username: 'understar', password: 'user123', role: 'User', igName: 'UnderStar', igId: '1203', status: 'Locked', created: '15/10/2026' }
];

const topReports = [
  { id: 1, userId: 2, igName: 'Dinosaur', igId: '1001', date: '28/11/2026 14:32', status: 'Approved', cash: 1200000, items: { flower: 150, leafFlower: 80, papaya: 50, crystal: 20 } },
  { id: 2, userId: 1, igName: 'CaptainDino', igId: '1045', date: '28/11/2026 13:20', status: 'Approved', cash: 800000, items: { leafFlower: 100, papaya: 50, papayaLeaf: 50, bomb: 10 } },
  { id: 3, userId: 3, igName: 'SongNam', igId: '1102', date: '28/11/2026 11:47', status: 'Approved', cash: 500000, items: { crystal: 50, bandage: 30, stone: 10 } },
  { id: 4, userId: 4, igName: 'TVSN', igId: '1158', date: '27/11/2026 22:15', status: 'Approved', cash: 750000, items: { flower: 80, leafFlower: 40, bandage: 20 } },
  { id: 5, userId: 5, igName: 'UnderStar', igId: '1203', date: '27/11/2026 20:02', status: 'Pending', cash: 300000, items: { bomb: 30, stone: 10, fishing: 5 } }
];

const extraPresets = [
  { u: 1, date: '27/11/2026 18:10', cash: 620000, items: { flower: 90, papaya: 40, crystal: 25 } },
  { u: 2, date: '27/11/2026 15:05', cash: 450000, items: { leafFlower: 70, bandage: 35, stone: 15 } },
  { u: 1, date: '26/11/2026 21:40', cash: 700000, items: { flower: 100, leafFlower: 50, papayaLeaf: 30 } },
  { u: 3, date: '26/11/2026 17:22', cash: 610000, items: { crystal: 45, bomb: 15, fishing: 10 } },
  { u: 0, date: '26/11/2026 12:18', cash: 540000, items: { papaya: 80, bandage: 25, stone: 20 } },
  { u: 1, date: '25/11/2026 20:50', cash: 550000, items: { flower: 75, crystal: 30, fishing: 8 } },
  { u: 2, date: '25/11/2026 14:12', cash: 500000, items: { leafFlower: 65, papayaLeaf: 45, bandage: 20 } },
  { u: 1, date: '24/11/2026 22:05', cash: 850000, items: { flower: 120, papaya: 55, stone: 30 } },
  { u: 3, date: '24/11/2026 16:30', cash: 580000, items: { crystal: 40, stone: 25, bandage: 30 } },
  { u: 0, date: '23/11/2026 19:45', cash: 640000, items: { leafFlower: 85, papaya: 45, fishing: 12 } },
  { u: 1, date: '23/11/2026 11:20', cash: 480000, items: { flower: 70, papayaLeaf: 35, stone: 15 } },
  { u: 1, date: '22/11/2026 21:15', cash: 520000, items: { flower: 80, leafFlower: 40, crystal: 20 } },
  { u: 2, date: '22/11/2026 13:50', cash: 400000, items: { flower: 60, leafFlower: 50, fishing: 6 } }
];

const initialReports = [
  ...topReports,
  ...Array.from({ length: 45 }, (_, idx) => {
    const preset = extraPresets[idx % extraPresets.length];
    const member = initialUsers[preset.u];
    const dayNum = Math.max(1, 21 - Math.floor((idx - extraPresets.length) / 2));
    const dateStr = idx < extraPresets.length
      ? preset.date
      : `${String(dayNum).padStart(2, '0')}/11/2026 ${String(10 + (idx % 12)).padStart(2, '0')}:${String((idx * 7) % 60).padStart(2, '0')}`;
    return {
      id: idx + 6,
      userId: member.id,
      igName: member.igName,
      igId: member.igId,
      date: dateStr,
      status: 'Approved',
      cash: preset.cash,
      items: preset.items
    };
  })
];

const CHART_BASE_DAYS = [
  { ddmm: '22/11', iso: '2026-11-22', items: 920, cashUnit: 910 },
  { ddmm: '23/11', iso: '2026-11-23', items: 950, cashUnit: 1120 },
  { ddmm: '24/11', iso: '2026-11-24', items: 1300, cashUnit: 1400 },
  { ddmm: '25/11', iso: '2026-11-25', items: 970, cashUnit: 1050 },
  { ddmm: '26/11', iso: '2026-11-26', items: 1290, cashUnit: 1510 },
  { ddmm: '27/11', iso: '2026-11-27', items: 1400, cashUnit: 1670 },
  { ddmm: '28/11', iso: '2026-11-28', items: 2180, cashUnit: 2180 }
];

const money = n => new Intl.NumberFormat('en-US').format(n || 0);
const sumItems = items => Object.values(items || {}).reduce((a, b) => a + (Number(b) || 0), 0);

function formatNowVN() {
  const d = new Date();
  const pad = v => String(v).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function extractDateInfo(str) {
  const m = String(str || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return null;
  const dd = m[1].padStart(2, '0');
  const mm = m[2].padStart(2, '0');
  const yyyy = m[3];
  return { ddmm: `${dd}/${mm}`, iso: `${yyyy}-${mm}-${dd}` };
}

function formatIsoToVN(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function niceAxisMax(peak) {
  if (peak <= 100) return 100;
  if (peak <= 250) return 250;
  if (peak <= 500) return Math.ceil(peak / 100) * 100;
  if (peak <= 1500) return Math.ceil(peak / 250) * 250;
  return Math.ceil(peak / 500) * 500;
}

function PlayerAvatar({ name = '', seed = '', size = 32 }) {
  const themes = [
    { bg1: '#5c1d24', bg2: '#23121a', shirt: '#b92b3a', hair: '#2a1812', skin: '#f1c3a2' },
    { bg1: '#3d3022', bg2: '#18151f', shirt: '#334155', hair: '#1e1b18', skin: '#ecc19c' },
    { bg1: '#2e2546', bg2: '#141322', shirt: '#e2e8f0', hair: '#3b2316', skin: '#f2c6a6' },
    { bg1: '#233846', bg2: '#111824', shirt: '#cbd5e1', hair: '#1c1917', skin: '#eab996' },
    { bg1: '#2b3548', bg2: '#131926', shirt: '#475569', hair: '#0f172a', skin: '#edd0b4' }
  ];
  const hash = String(seed + name).split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const t = themes[hash % themes.length];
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

function ContributionChart({ reports, baselineReports, isPersonal = false }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const cashDivisor = isPersonal ? 10000 : 100000;
  const cashLegendLabel = isPersonal ? 'Tiền IG (x10.000)' : 'Tiền IG (x100.000)';

  const series = useMemo(() => {
    const sumByDay = list => {
      const map = {};
      for (const r of list) {
        const info = extractDateInfo(r.date);
        if (!info) continue;
        if (!map[info.ddmm]) map[info.ddmm] = { items: 0, cash: 0 };
        map[info.ddmm].items += sumItems(r.items);
        map[info.ddmm].cash += Number(r.cash) || 0;
      }
      return map;
    };

    const currMap = sumByDay(reports);

    if (isPersonal) {
      return CHART_BASE_DAYS.map(d => {
        const curr = currMap[d.ddmm] || { items: 0, cash: 0 };
        return {
          ddmm: d.ddmm,
          items: curr.items,
          cashUnit: Math.round(curr.cash / cashDivisor),
          rawCash: curr.cash
        };
      });
    }

    const baseMap = sumByDay(baselineReports);
    return CHART_BASE_DAYS.map(d => {
      const base = baseMap[d.ddmm] || { items: 0, cash: 0 };
      const curr = currMap[d.ddmm] || { items: 0, cash: 0 };
      const deltaItems = curr.items - base.items;
      const deltaCashUnit = Math.round((curr.cash - base.cash) / cashDivisor);
      const finalUnit = Math.max(0, d.cashUnit + deltaCashUnit);
      return {
        ddmm: d.ddmm,
        items: Math.max(0, d.items + deltaItems),
        cashUnit: finalUnit,
        rawCash: finalUnit * cashDivisor
      };
    });
  }, [reports, baselineReports, isPersonal, cashDivisor]);

  const maxVal = useMemo(() => {
    const peak = Math.max(isPersonal ? 100 : 2500, ...series.flatMap(d => [d.items, d.cashUnit]));
    return isPersonal ? niceAxisMax(peak * 1.12) : Math.ceil(peak / 500) * 500;
  }, [series, isPersonal]);

  const ticks = useMemo(() => {
    const step = maxVal / 5;
    return [5, 4, 3, 2, 1, 0].map(i => Math.round(i * step));
  }, [maxVal]);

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
          {isPersonal ? 'Thống Kê Của Tôi' : 'Thống Kê Cống Hiến'} <span>(7 Ngày Gần Nhất)</span>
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
              const barPath = h > 0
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
              const tipW = 138;
              const tipH = 44;
              const tipX = Math.min(Math.max(plotLeft + 4, p.cx - tipW / 2), plotRight - tipW - 4);
              const tipY = Math.max(4, Math.min(p.barY, p.lineY) - tipH - 10);
              return (
                <g style={{ pointerEvents: 'none' }}>
                  <rect x={tipX} y={tipY} width={tipW} height={tipH} rx="7" fill="#0d121ef2" stroke="#475269" strokeWidth="1" />
                  <text x={tipX + 9} y={tipY + 15} fill="#cbd5e8" fontSize="9.5" fontWeight="700">
                    Ngày {p.ddmm}/2026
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

function getPageNumbers(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, '...', total];
  if (current >= total - 2) return [1, '...', total - 2, total - 1, total];
  return [1, '...', current - 1, current, current + 1, '...', total];
}

function ContributionListPanel({
  title = 'Danh Sách Cống Hiến',
  reports,
  isAdmin,
  currentUserId,
  onOpenCreate,
  onEdit,
  onDelete,
  pageSize = 5
}) {
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('2026-11-01');
  const [dateTo, setDateTo] = useState('2026-11-28');
  const [showDatePop, setShowDatePop] = useState(false);
  const [itemFilter, setItemFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter(r => {
      if (q && !(r.igName + ' ' + r.igId).toLowerCase().includes(q)) return false;
      if (itemFilter !== 'all' && !(Number(r.items?.[itemFilter]) > 0)) return false;
      if (dateFrom || dateTo) {
        const info = extractDateInfo(r.date);
        if (info) {
          if (dateFrom && info.iso < dateFrom) return false;
          if (dateTo && info.iso > dateTo) return false;
        }
      }
      return true;
    });
  }, [reports, search, itemFilter, dateFrom, dateTo]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, itemFilter, dateFrom, dateTo, reports.length]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageRows = filtered.slice(startIdx, startIdx + pageSize);
  const pageNums = getPageNumbers(safePage, totalPages);

  const dateDisplay = dateFrom && dateTo
    ? `${formatIsoToVN(dateFrom)} – ${formatIsoToVN(dateTo)}`
    : dateFrom
      ? `Từ ${formatIsoToVN(dateFrom)}`
      : dateTo
        ? `Đến ${formatIsoToVN(dateTo)}`
        : 'Tất cả thời gian';

  const exportExcel = () => {
    const rows = [
      ['#', 'Mã IG', 'Tên IG', ...RESOURCE_ITEMS.map(i => i.name), 'Tổng Số Lượng', 'Tiền IG', 'Thời Gian'],
      ...filtered.map((r, idx) => [
        idx + 1,
        r.igId,
        r.igName,
        ...RESOURCE_ITEMS.map(i => r.items?.[i.key] || 0),
        sumItems(r.items),
        r.cash,
        r.date
      ])
    ];
    const csv = '\uFEFF' + rows.map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'danh-sach-cong-hien.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="panel contrib-panel">
      <div className="contrib-header">
        <div className="contrib-title">
          <span className="title-accent-bar" />
          <h2>{title}</h2>
        </div>

        <div className="contrib-controls">
          <div className="ctrl-search">
            <Search size={15} />
            <input
              placeholder={isAdmin ? 'Tìm theo Tên IG hoặc Mã IG...' : 'Tìm trong báo cáo của tôi...'}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="ctrl-date-wrap">
            <button
              type="button"
              className="ctrl-date-btn"
              onClick={() => setShowDatePop(v => !v)}
            >
              <CalendarDays size={15} />
              <span>{dateDisplay}</span>
            </button>
            {showDatePop && (
              <div className="date-popover">
                <div className="date-pop-row">
                  <label>Từ ngày</label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                </div>
                <div className="date-pop-row">
                  <label>Đến ngày</label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
                </div>
                <div className="date-pop-presets">
                  <button type="button" onClick={() => { setDateFrom('2026-11-01'); setDateTo('2026-11-28'); setShowDatePop(false); }}>Tháng 11/2026</button>
                  <button type="button" onClick={() => { setDateFrom('2026-11-22'); setDateTo('2026-11-28'); setShowDatePop(false); }}>7 ngày gần nhất</button>
                  <button type="button" onClick={() => { setDateFrom(''); setDateTo(''); setShowDatePop(false); }}>Tất cả</button>
                </div>
              </div>
            )}
          </div>

          <div className="ctrl-select-wrap">
            <select value={itemFilter} onChange={e => setItemFilter(e.target.value)}>
              <option value="all">Tất cả tài nguyên</option>
              {RESOURCE_ITEMS.map(i => (
                <option key={i.key} value={i.key}>{i.name}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>

          <button type="button" className="btn btn-excel" onClick={exportExcel}>
            <ArrowDownToLine size={15} /> Xuất Excel
          </button>

          <button type="button" className="btn btn-primary btn-add-report" onClick={onOpenCreate}>
            <Plus size={16} /> Thêm Báo Cáo
          </button>
        </div>
      </div>

      <div className="table-scroll">
        <table className="contrib-table">
          <thead>
            <tr>
              <th className="col-idx">#</th>
              <th>Mã IG</th>
              <th>Tên IG</th>
              <th>Tài Nguyên Cống Hiến</th>
              <th className="col-center">Tổng Số Lượng</th>
              <th>Tiền IG</th>
              <th>Thời Gian</th>
              <th className="col-center">Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty">Không tìm thấy bản ghi cống hiến phù hợp.</td>
              </tr>
            ) : (
              pageRows.map((r, idx) => {
                const canModify = isAdmin || r.userId === currentUserId;
                return (
                  <tr key={r.id}>
                    <td className="col-idx">{startIdx + idx + 1}</td>
                    <td><b className="ig-code">{r.igId}</b></td>
                    <td>
                      <div className="ig-cell">
                        <PlayerAvatar name={r.igName} seed={r.igId} />
                        <b>{r.igName}</b>
                      </div>
                    </td>
                    <td>
                      <div className="contrib-chips">
                        {RESOURCE_ITEMS.filter(i => r.items?.[i.key] > 0).map(i => (
                          <span className="contrib-chip" key={i.key} title={i.name}>
                            <img src={'/assets/icons/' + i.asset} alt={i.name} />
                            <b>{money(r.items[i.key])}</b>
                          </span>
                        ))}
                        {sumItems(r.items) === 0 && r.cash > 0 && (
                          <span className="only-cash-pill">💵 Đóng góp Tiền IG</span>
                        )}
                      </div>
                    </td>
                    <td className="col-center"><b className="total-qty">{money(sumItems(r.items))}</b></td>
                    <td className="gold-text">$ {money(r.cash)}</td>
                    <td className="time-cell">{r.date}</td>
                    <td className="col-center">
                      <div className="row-actions centered">
                        {canModify && (
                          <button className="action-btn edit-gold" title="Chỉnh sửa" onClick={() => onEdit(r)}>
                            <Pencil size={14} />
                          </button>
                        )}
                        {canModify && (
                          <button className="action-btn danger-red" title="Xóa" onClick={() => onDelete(r.id)}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="contrib-footer">
        <div className="record-summary">
          {filtered.length === 0
            ? 'Hiển thị 0 bản ghi'
            : `Hiển thị ${startIdx + 1} – ${Math.min(startIdx + pageSize, filtered.length)} của ${filtered.length} bản ghi`}
        </div>

        <div className="pagination">
          <button
            type="button"
            className="page-btn nav-arrow"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            aria-label="Trang trước"
          >
            <ChevronLeft size={14} />
          </button>
          {pageNums.map((num, idx) =>
            num === '...' ? (
              <span key={`dots-${idx}`} className="page-dots">...</span>
            ) : (
              <button
                key={num}
                type="button"
                className={'page-btn ' + (safePage === num ? 'active' : '')}
                onClick={() => setCurrentPage(num)}
              >
                {num}
              </button>
            )
          )}
          <button
            type="button"
            className="page-btn nav-arrow"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            aria-label="Trang sau"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}

function LeaderboardPanel({ users, reports, currentUserId }) {
  const [metric, setMetric] = useState('score');
  const [period, setPeriod] = useState('all');
  const [scope, setScope] = useState('top5');
  const [query, setQuery] = useState('');
  const [detailMember, setDetailMember] = useState(null);

  const ranked = useMemo(() => {
    const periodFiltered = reports.filter(r => {
      if (period === 'all') return true;
      const info = extractDateInfo(r.date);
      if (!info) return true;
      if (period === 'today') return info.iso === '2026-11-28';
      if (period === '7d') return info.iso >= '2026-11-22' && info.iso <= '2026-11-28';
      return true;
    });

    const memberMap = new Map();
    for (const u of users) {
      memberMap.set(u.id, {
        userId: u.id,
        igName: u.igName,
        igId: u.igId,
        role: u.role,
        totalItems: 0,
        totalCash: 0,
        reportCount: 0,
        itemBreakdown: {}
      });
    }

    for (const r of periodFiltered) {
      if (!memberMap.has(r.userId)) {
        memberMap.set(r.userId, {
          userId: r.userId,
          igName: r.igName,
          igId: r.igId,
          role: 'User',
          totalItems: 0,
          totalCash: 0,
          reportCount: 0,
          itemBreakdown: {}
        });
      }
      const entry = memberMap.get(r.userId);
      entry.totalItems += sumItems(r.items);
      entry.totalCash += Number(r.cash) || 0;
      entry.reportCount += 1;
      for (const [k, v] of Object.entries(r.items || {})) {
        entry.itemBreakdown[k] = (entry.itemBreakdown[k] || 0) + (Number(v) || 0);
      }
    }

    const list = Array.from(memberMap.values()).map(m => ({
      ...m,
      score: Math.round(m.totalItems + m.totalCash / 10000)
    }));

    list.sort((a, b) => {
      if (metric === 'items') return b.totalItems - a.totalItems || b.totalCash - a.totalCash;
      if (metric === 'cash') return b.totalCash - a.totalCash || b.totalItems - a.totalItems;
      if (metric === 'count') return b.reportCount - a.reportCount || b.score - a.score;
      return b.score - a.score;
    });

    const totalScore = Math.max(1, list.reduce((s, x) => s + x.score, 0));
    return list.map((m, idx) => ({
      ...m,
      rank: idx + 1,
      share: Math.round((m.score / totalScore) * 1000) / 10
    }));
  }, [users, reports, metric, period]);

  const myEntry = ranked.find(m => m.userId === currentUserId);
  const top5 = ranked.slice(0, 5);

  const visibleList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) return ranked.filter(m => (m.igName + ' ' + m.igId).toLowerCase().includes(q));
    return scope === 'top5' ? ranked.slice(0, 5) : ranked;
  }, [ranked, query, scope]);

  const rankIcon = r => (r === 1 ? '👑' : r === 2 ? '🥈' : r === 3 ? '🥉' : r === 4 ? '🏅' : '🎖️');

  return (
    <div className="leaderboard-wrap compact">
      {myEntry && (
        <div className="my-rank-banner compact">
          <div className="my-rank-left">
            <div className="my-rank-badge">#{myEntry.rank}</div>
            <PlayerAvatar name={myEntry.igName} seed={myEntry.igId} size={34} />
            <div>
              <div className="eyebrow">THỨ HẠNG CỦA BẠN</div>
              <h3>{myEntry.igName} <span>· Mã IG #{myEntry.igId}</span></h3>
            </div>
          </div>
          <div className="my-rank-metrics">
            <div><small>Điểm Cống Hiến</small><strong>{money(myEntry.score)} đ</strong></div>
            <div><small>Tổng Tài Nguyên</small><strong>{money(myEntry.totalItems)}</strong></div>
            <div><small>Tổng Tiền IG</small><strong className="gold-text">$ {money(myEntry.totalCash)}</strong></div>
            <div><small>Tỷ Lệ Đóng Góp</small><strong className="green-text">{myEntry.share}%</strong></div>
          </div>
        </div>
      )}

      {top5.length > 0 && (
        <section className="top5-grid">
          {top5.map(m => {
            const topItems = RESOURCE_ITEMS
              .filter(i => m.itemBreakdown[i.key] > 0)
              .sort((a, b) => (m.itemBreakdown[b.key] || 0) - (m.itemBreakdown[a.key] || 0))
              .slice(0, 3);
            return (
              <div
                key={m.userId}
                className={`top5-card rank-${m.rank} ${m.userId === currentUserId ? 'is-me' : ''}`}
                onClick={() => setDetailMember(m)}
              >
                <div className="top5-head">
                  <span className="top5-medal">{rankIcon(m.rank)} TOP {m.rank}</span>
                  <span className="top5-pts">{money(m.score)} đ</span>
                </div>

                <div className="top5-user">
                  <PlayerAvatar name={m.igName} seed={m.igId} size={38} />
                  <div className="top5-user-info">
                    <b>
                      {m.igName}
                      {m.userId === currentUserId && <em className="you-tag">Bạn</em>}
                    </b>
                    <small>#{m.igId} · {m.reportCount} lần</small>
                  </div>
                </div>

                <div className="top5-stats">
                  <div>
                    <small>Tài nguyên</small>
                    <b>{money(m.totalItems)}</b>
                  </div>
                  <div>
                    <small>Tiền IG</small>
                    <b className="gold-text">${money(m.totalCash)}</b>
                  </div>
                </div>

                <div className="top5-items">
                  {topItems.length === 0 ? (
                    <span className="muted-dash">Chưa có vật phẩm</span>
                  ) : (
                    topItems.map(i => (
                      <span key={i.key} title={`${i.name}: ${money(m.itemBreakdown[i.key])}`}>
                        <img src={'/assets/icons/' + i.asset} alt="" /> {money(m.itemBreakdown[i.key])}
                      </span>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      <section className="panel contrib-panel lb-table-panel">
        <div className="contrib-header">
          <div className="contrib-title">
            <span className="title-accent-bar" />
            <h2>{scope === 'top5' && !query.trim() ? 'Bảng Xếp Hạng Top 5' : 'Bảng Xếp Hạng Thành Viên'}</h2>
          </div>

          <div className="contrib-controls">
            <div className="rank-metric-tabs">
              <button
                type="button"
                className={'metric-tab ' + (scope === 'top5' ? 'active' : '')}
                onClick={() => setScope('top5')}
              >
                Top 5
              </button>
              <button
                type="button"
                className={'metric-tab ' + (scope === 'all' ? 'active' : '')}
                onClick={() => setScope('all')}
              >
                Tất cả ({ranked.length})
              </button>
            </div>

            <div className="rank-metric-tabs">
              {[
                ['score', 'Điểm Tổng Hợp'],
                ['items', 'Tài Nguyên'],
                ['cash', 'Tiền IG'],
                ['count', 'Số Lần']
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={'metric-tab ' + (metric === k ? 'active' : '')}
                  onClick={() => setMetric(k)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="ctrl-select-wrap">
              <select value={period} onChange={e => setPeriod(e.target.value)}>
                <option value="all">Tất cả thời gian</option>
                <option value="7d">7 ngày gần nhất</option>
                <option value="today">Hôm nay (28/11)</option>
              </select>
              <ChevronDown size={15} />
            </div>

            <div className="ctrl-search lb-search">
              <Search size={15} />
              <input
                placeholder="Tìm thành viên..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="table-scroll">
          <table className="contrib-table lb-compact-table">
            <thead>
              <tr>
                <th className="col-center" style={{ width: 64 }}>Hạng</th>
                <th>Thành Viên</th>
                <th>Mã IG</th>
                <th>Tài Nguyên Nổi Bật</th>
                <th className="col-center">Số Lần</th>
                <th className="col-center">Tổng Tài Nguyên</th>
                <th>Tổng Tiền IG</th>
                <th className="col-center">Điểm</th>
                <th>Tỷ Lệ</th>
                <th className="col-center">Chi Tiết</th>
              </tr>
            </thead>
            <tbody>
              {visibleList.map(m => {
                const topItems = RESOURCE_ITEMS
                  .filter(i => m.itemBreakdown[i.key] > 0)
                  .sort((a, b) => (m.itemBreakdown[b.key] || 0) - (m.itemBreakdown[a.key] || 0))
                  .slice(0, 4);
                return (
                  <tr key={m.userId} className={m.userId === currentUserId ? 'me-row' : ''}>
                    <td className="col-center">
                      <span className={`rank-pill r-${m.rank <= 5 ? m.rank : 'other'}`}>
                        {m.rank <= 5 ? `${rankIcon(m.rank)} ${m.rank}` : `#${m.rank}`}
                      </span>
                    </td>
                    <td>
                      <div className="ig-cell">
                        <PlayerAvatar name={m.igName} seed={m.igId} size={28} />
                        <b>{m.igName}</b>
                        {m.userId === currentUserId && <span className="you-tag">Bạn</span>}
                      </div>
                    </td>
                    <td><b className="ig-code">{m.igId}</b></td>
                    <td>
                      <div className="contrib-chips compact-chips">
                        {topItems.length === 0 ? (
                          <span className="muted-dash">—</span>
                        ) : (
                          topItems.map(i => (
                            <span className="contrib-chip" key={i.key} title={i.name}>
                              <img src={'/assets/icons/' + i.asset} alt={i.name} />
                              <b>{money(m.itemBreakdown[i.key])}</b>
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="col-center">{m.reportCount}</td>
                    <td className="col-center"><b className="total-qty">{money(m.totalItems)}</b></td>
                    <td className="gold-text">$ {money(m.totalCash)}</td>
                    <td className="col-center"><b className="score-text">{money(m.score)}</b></td>
                    <td style={{ minWidth: 128 }}>
                      <div className="share-bar-wrap">
                        <div className="share-bar-track">
                          <div className="share-bar-fill" style={{ width: `${Math.min(100, Math.max(4, m.share))}%` }} />
                        </div>
                        <span>{m.share}%</span>
                      </div>
                    </td>
                    <td className="col-center">
                      <button
                        type="button"
                        className="action-btn edit-gold"
                        title="Xem chi tiết đóng góp"
                        onClick={() => setDetailMember(m)}
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {detailMember && (
        <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setDetailMember(null)}>
          <div className="modal compact">
            <div className="modal-head">
              <div className="ig-cell" style={{ gap: 12 }}>
                <PlayerAvatar name={detailMember.igName} seed={detailMember.igId} size={46} />
                <div>
                  <span className="eyebrow">HẠNG #{detailMember.rank} · MÃ IG #{detailMember.igId}</span>
                  <h2 style={{ margin: '3px 0 0' }}>{detailMember.igName}</h2>
                </div>
              </div>
              <button type="button" className="icon-btn" onClick={() => setDetailMember(null)}><X size={18} /></button>
            </div>
            <p className="modal-desc">Chi tiết toàn bộ tài nguyên và Tiền IG đã cống hiến của thành viên.</p>
            <div className="resource-grid" style={{ marginBottom: 14 }}>
              {RESOURCE_ITEMS.map(it => (
                <div className="resource-tile" key={it.key}>
                  <img src={'/assets/icons/' + it.asset} alt="" />
                  <b>{it.name}</b>
                  <strong>{money(detailMember.itemBreakdown[it.key] || 0)}</strong>
                </div>
              ))}
              <div className="resource-tile">
                <img src="/assets/icons/money-stack.png" alt="" />
                <b>Tiền IG</b>
                <strong>$ {money(detailMember.totalCash)}</strong>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => setDetailMember(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem('fm_users_v2') || 'null') || initialUsers);
  const [reports, setReports] = useState(() => JSON.parse(localStorage.getItem('fm_reports_v3') || 'null') || initialReports);
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('fm_session') || 'null'));
  const [page, setPage] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState('');
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => localStorage.setItem('fm_users_v2', JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem('fm_reports_v3', JSON.stringify(reports)), [reports]);
  useEffect(() => {
    session ? localStorage.setItem('fm_session', JSON.stringify(session)) : localStorage.removeItem('fm_session');
  }, [session]);

  const notify = m => {
    setToast(m);
    setTimeout(() => setToast(''), 2600);
  };

  const login = (username, password) => {
    const u = users.find(x => x.username === username && x.password === password);
    if (!u) return notify('Tên đăng nhập hoặc mật khẩu không đúng');
    if (u.status !== 'Active') return notify('Tài khoản đã bị khóa. Vui lòng liên hệ Admin.');
    setSession({ id: u.id, username: u.username, role: u.role });
    setPage('dashboard');
  };

  const current = users.find(u => u.id === session?.id);
  if (!session || !current) return <Login onLogin={login} />;

  const isAdmin = current.role === 'Admin';
  const myReports = reports.filter(r => r.userId === current.id);
  const visibleReports = isAdmin ? reports : myReports;

  const navAdmin = [
    ['dashboard', 'Tổng Quan', LayoutDashboard],
    ['contributions', 'Báo Cáo Cống Hiến', ClipboardList],
    ['leaderboard', 'Bảng Xếp Hạng', Trophy],
    ['statistics', 'Thống Kê Tài Nguyên', ChartColumn],
    ['users', 'Quản Lý Người Dùng', Users],
    ['history', 'Lịch Sử Hoạt Động', Archive]
  ];
  const navUser = [
    ['dashboard', 'Tổng Quan', LayoutDashboard],
    ['myreports', 'Báo Cáo Cống Hiến', ClipboardList],
    ['leaderboard', 'Bảng Xếp Hạng', Trophy],
    ['history', 'Lịch Sử Của Tôi', Clock3],
    ['profile', 'Thông Tin Cá Nhân', UserRound]
  ];
  const nav = isAdmin ? navAdmin : navUser;

  const totals = RESOURCE_ITEMS.map(item => ({
    ...item,
    amount: reports.reduce((s, r) => s + (Number(r.items?.[item.key]) || 0), 0)
  }));
  const cashItem = ITEMS.find(i => i.key === 'cash');
  const totalCash = reports.reduce((s, r) => s + (Number(r.cash) || 0), 0);
  const myTotalCash = myReports.reduce((s, r) => s + (Number(r.cash) || 0), 0);
  const resourceTiles = [...totals, { ...cashItem, amount: totalCash, isCash: true }];

  const openCreate = () => {
    setEditing(null);
    setShowModal('report');
  };

  const saveReport = data => {
    if (editing) {
      setReports(rs => rs.map(r => (r.id === editing.id ? { ...r, ...data } : r)));
      notify('Đã cập nhật báo cáo');
    } else {
      setReports(rs => [
        {
          ...data,
          id: Date.now(),
          userId: current.id,
          igName: current.igName,
          igId: current.igId,
          date: formatNowVN(),
          status: 'Approved'
        },
        ...rs
      ]);
      notify('Đã thêm báo cáo cống hiến');
    }
    setShowModal('');
  };

  const deleteReport = id => {
    if (confirm('Bạn chắc chắn muốn xóa báo cáo này?')) {
      setReports(rs => rs.filter(r => r.id !== id));
      notify('Đã xóa báo cáo');
    }
  };

  const saveUser = data => {
    if (editing?.type === 'user') {
      setUsers(us => us.map(u => (u.id === editing.id ? { ...u, ...data, password: data.password || u.password } : u)));
      notify('Đã cập nhật tài khoản');
    } else {
      if (users.some(u => u.username === data.username)) return notify('Tên đăng nhập đã tồn tại');
      setUsers(us => [...us, { ...data, id: Date.now(), created: new Date().toLocaleDateString('vi-VN') }]);
      notify('Đã tạo tài khoản User');
    }
    setShowModal('');
  };

  const editReport = r => {
    setEditing(r);
    setShowModal('report');
  };

  const exportSummaryCsv = () => {
    const rows = [
      ['Tài nguyên', 'Tổng số lượng'],
      ...totals.map(i => [i.name, i.amount]),
      ['Tiền IG', totalCash]
    ];
    const csv = '\uFEFF' + rows.map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'thong-ke-tai-nguyen.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img className="brand-logo" src="/assets/branding/fivem-logo.png" alt="FiveM RP" />
        </div>
        <div className="server-mini">
          <span className="online-dot" /> Cửu Long Thành Trại RP <small>ONLINE · 128/256</small>
        </div>
        <div className="nav-label">MENU CHÍNH</div>
        {nav.map(([key, label, Icon]) => (
          <button
            key={key}
            className={'nav-link ' + (page === key ? 'active' : '')}
            onClick={() => {
              setPage(key);
              setSearch('');
            }}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
        <div className="sidebar-art" />
        <div className="sidebar-bottom">
          <div className="user-mini">
            <div className="avatar">{current.igName.slice(0, 1)}</div>
            <div>
              <b>{current.igName}</b>
              <small>{current.role}</small>
            </div>
            <button title="Đăng xuất" onClick={() => setSession(null)}>
              <LogOut size={17} />
            </button>
          </div>
          <div className="side-foot">FIVEM CONTRIBUTION SYSTEM · v1.0</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">{pageTitle(page, isAdmin).toUpperCase()} · GTA V ROLEPLAY SERVER</div>
            <h1>Hệ Thống Báo Cáo Cống Hiến Tài Nguyên</h1>
            <p>{isAdmin ? 'GTA V FiveM Roleplay Server' : `Tổng quan cá nhân · ${current.igName} (#${current.igId})`}</p>
          </div>
          <div className="top-actions">
            <div className="server-status">
              <span className="online-dot" />
              <b>Cửu Long Thành Trại RP</b>
              <small><i /> Online: 128/256</small>
            </div>
            <button className="icon-btn"><Bell size={18} /><i /></button>
            <div className="profile-chip">
              <div className="avatar">{current.igName.slice(0, 1)}</div>
              <div>
                <b>{current.igName}</b>
                <small>{current.role}</small>
              </div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        {page === 'dashboard' && (
          <>
            <section className={'stats-grid ' + (isAdmin ? 'cols-4' : 'cols-3')}>
              {(isAdmin
                ? [
                    [Users, 'Tổng Người Cống Hiến', users.length, '▲ +12% so với hôm qua', 'user-group.png'],
                    [ClipboardList, 'Tổng Tài Nguyên', money(reports.reduce((s, r) => s + sumItems(r.items), 0)), '▲ +18%', 'resource-crate.png'],
                    [CircleDollarSign, 'Tổng Tiền IG', '$ ' + money(totalCash), '▲ +25%', 'cash-stack.png'],
                    [ClipboardList, 'Lượt Cống Hiến Hôm Nay', reports.filter(r => r.date.startsWith('28/11/2026')).length, '▲ +9%', 'clipboard-check.png']
                  ]
                : [
                    [Boxes, 'Tổng Cống Hiến Của Tôi', money(myReports.reduce((s, r) => s + sumItems(r.items), 0)), 'Đơn vị tài nguyên cá nhân', 'resource-crate.png'],
                    [CircleDollarSign, 'Tổng Tiền IG Của Tôi', '$ ' + money(myTotalCash), 'Tiền IG bạn đã đóng góp', 'cash-stack.png'],
                    [ClipboardList, 'Số Lần Cống Hiến', myReports.length, 'Báo cáo bạn đã gửi', 'clipboard-check.png']
                  ]
              ).map(([Icon, label, value, sub, asset]) => (
                <div className="stat-card" key={label}>
                  <div className="stat-icon">
                    <img src={'/assets/icons/' + (asset || 'resource-crate.png')} alt="" />
                  </div>
                  <div className="stat-copy">
                    <span>{label}</span>
                    <strong>{value}</strong>
                    <small>{sub}</small>
                  </div>
                  <div className="stat-glow" />
                </div>
              ))}
            </section>

            <section className="dashboard-grid">
              <ContributionChart
                reports={visibleReports}
                baselineReports={initialReports}
                isPersonal={!isAdmin}
              />

              <div className="panel resource-panel">
                <div className="panel-head">
                  <div>
                    <h2>{isAdmin ? 'Tổng Hợp Tài Nguyên' : 'Tổng Hợp Tài Nguyên Của Tôi'}</h2>
                    <p>{isAdmin ? 'Toàn bộ tài nguyên đã được đóng góp' : 'Chỉ tính tài nguyên từ tài khoản của bạn'}</p>
                  </div>
                  <Boxes size={19} />
                </div>
                <div className="resource-grid">
                  {resourceTiles.map(it => {
                    const val = it.isCash
                      ? '$ ' + money(isAdmin ? totalCash : myTotalCash)
                      : money(isAdmin ? it.amount : myReports.reduce((s, r) => s + (Number(r.items?.[it.key]) || 0), 0));
                    return (
                      <div className="resource-tile" key={it.key}>
                        <img src={'/assets/icons/' + it.asset} alt="" />
                        <b>{it.name}</b>
                        <strong>{val}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <ContributionListPanel
              title={isAdmin ? 'Danh Sách Cống Hiến' : 'Danh Sách Cống Hiến Của Tôi'}
              reports={visibleReports}
              isAdmin={isAdmin}
              currentUserId={current.id}
              onOpenCreate={openCreate}
              onEdit={editReport}
              onDelete={deleteReport}
              pageSize={5}
            />
          </>
        )}

        {['contributions', 'myreports'].includes(page) && (
          <ContributionListPanel
            title={isAdmin ? 'Danh Sách Cống Hiến' : 'Báo Cáo Cống Hiến Của Tôi'}
            reports={visibleReports}
            isAdmin={isAdmin}
            currentUserId={current.id}
            onOpenCreate={openCreate}
            onEdit={editReport}
            onDelete={deleteReport}
            pageSize={8}
          />
        )}

        {page === 'leaderboard' && (
          <LeaderboardPanel
            users={users}
            reports={reports}
            currentUserId={current.id}
          />
        )}

        {page === 'users' && isAdmin && (
          <section className="panel table-panel">
            <div className="panel-head">
              <div>
                <h2>Quản Lý Người Dùng</h2>
                <p>Admin tạo và cấp tài khoản cho thành viên server.</p>
              </div>
              <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal('user'); }}>
                <Plus size={16} /> Đăng Ký User
              </button>
            </div>
            <div className="toolbar">
              <div className="searchbox">
                <Search size={17} />
                <input placeholder="Tìm username, Tên IG hoặc Mã IG..." value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <span className="tag">{users.length} TÀI KHOẢN</span>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>USERNAME</th>
                    <th>TÊN IG</th>
                    <th>MÃ IG</th>
                    <th>VAI TRÒ</th>
                    <th>TRẠNG THÁI</th>
                    <th>NGÀY TẠO</th>
                    <th>THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => (u.username + u.igName + u.igId).toLowerCase().includes(search.toLowerCase())).map(u => (
                    <tr key={u.id}>
                      <td><b>{u.username}</b></td>
                      <td>
                        <div className="ig-cell">
                          <PlayerAvatar name={u.igName} seed={u.igId} />
                          <b>{u.igName}</b>
                        </div>
                      </td>
                      <td>{u.igId}</td>
                      <td>
                        <span className={'role-pill ' + u.role.toLowerCase()}>
                          {u.role === 'Admin' ? <Crown size={12} /> : <UserRound size={12} />} {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={'status ' + (u.status === 'Active' ? 'approved' : 'rejected')}>
                          {u.status === 'Active' ? 'Đang hoạt động' : 'Đã khóa'}
                        </span>
                      </td>
                      <td>{u.created}</td>
                      <td>
                        <div className="row-actions">
                          <button className="action-btn edit-gold" title="Sửa" onClick={() => { setEditing({ ...u, type: 'user' }); setShowModal('user'); }}>
                            <Pencil size={15} />
                          </button>
                          <button
                            className="action-btn danger-red"
                            title={u.status === 'Active' ? 'Khóa tài khoản' : 'Mở khóa'}
                            onClick={() => setUsers(us => us.map(x => (x.id === u.id ? { ...x, status: x.status === 'Active' ? 'Locked' : 'Active' } : x)))}
                          >
                            <LockKeyhole size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {page === 'statistics' && isAdmin && (
          <>
            <div style={{ marginBottom: 14 }}>
              <ContributionChart reports={reports} baselineReports={initialReports} isPersonal={false} />
            </div>
            <section className="panel table-panel">
              <div className="panel-head">
                <div>
                  <h2>Thống Kê Tài Nguyên</h2>
                  <p>Tổng hợp số lượng từng loại tài nguyên được đóng góp.</p>
                </div>
                <button className="btn btn-excel" onClick={exportSummaryCsv}>
                  <ArrowDownToLine size={15} /> Xuất Excel
                </button>
              </div>
              <div className="resource-grid large">
                {resourceTiles.map(it => (
                  <div className="resource-tile" key={it.key}>
                    <img src={'/assets/icons/' + it.asset} alt="" />
                    <b>{it.name}</b>
                    <strong>{it.isCash ? '$ ' + money(totalCash) : money(it.amount)}</strong>
                    <small>Đã ghi nhận</small>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {page === 'history' && (
          <ContributionListPanel
            title={isAdmin ? 'Lịch Sử Hoạt Động' : 'Lịch Sử Cống Hiến Của Tôi'}
            reports={visibleReports}
            isAdmin={isAdmin}
            currentUserId={current.id}
            onOpenCreate={openCreate}
            onEdit={editReport}
            onDelete={deleteReport}
            pageSize={8}
          />
        )}

        {page === 'profile' && !isAdmin && (
          <section className="panel profile-panel">
            <div className="profile-cover">
              <PlayerAvatar name={current.igName} seed={current.igId} size={58} />
              <div>
                <h2>{current.igName}</h2>
                <span className="role-pill user">USER</span>
              </div>
            </div>
            <div className="profile-details">
              <div><small>TÊN ĐĂNG NHẬP</small><b>{current.username}</b></div>
              <div><small>TÊN IG</small><b>{current.igName}</b></div>
              <div><small>MÃ IG</small><b>{current.igId}</b></div>
              <div><small>VAI TRÒ</small><b>User</b></div>
              <div><small>TRẠNG THÁI</small><b className="green-text">Đang hoạt động</b></div>
              <div><small>NGÀY TẠO</small><b>{current.created}</b></div>
            </div>
          </section>
        )}

        <footer className="footer">© 2026 FiveM RP Contribution System <span>•</span> Built for Roleplay Community</footer>
      </main>

      {showModal === 'report' && (
        <ReportModal
          initial={editing}
          onClose={() => setShowModal('')}
          onSave={saveReport}
          onWarn={notify}
        />
      )}
      {showModal === 'user' && <UserModal initial={editing?.type === 'user' ? editing : null} onClose={() => setShowModal('')} onSave={saveUser} />}
      {toast && <div className="toast"><Check size={17} />{toast}</div>}
    </div>
  );
}

function pageTitle(page, isAdmin) {
  return ({
    dashboard: isAdmin ? 'Tổng Quan' : 'Tổng Quan Của Tôi',
    contributions: 'Báo Cáo Cống Hiến',
    myreports: 'Báo Cáo Của Tôi',
    leaderboard: 'Bảng Xếp Hạng',
    statistics: 'Thống Kê Tài Nguyên',
    users: 'Quản Lý Người Dùng',
    history: isAdmin ? 'Lịch Sử Hoạt Động' : 'Lịch Sử Của Tôi',
    profile: 'Thông Tin Cá Nhân'
  })[page] || 'Tổng Quan';
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [show, setShow] = useState(false);
  const submit = e => {
    e.preventDefault();
    onLogin(username, password);
  };
  return (
    <div className="login-screen">
      <div className="login-art">
        <div className="city-glow" />
        <img className="login-logo" src="/assets/branding/fivem-logo.png" alt="FiveM RP" />
        <div className="login-brand">
          <div className="brand-mark giant">V</div>
          <div className="eyebrow">LOS SANTOS ROLEPLAY</div>
          <h1>FiveM RP</h1>
          <h2>Hệ Thống Báo Cáo<br />Cống Hiến Tài Nguyên</h2>
          <p>Quản lý đóng góp tài nguyên server GTA V FiveM</p>
        </div>
        <div className="login-bottom">
          <span>LOS SANTOS</span>
          <small>COMMUNITY MANAGEMENT PLATFORM</small>
        </div>
      </div>
      <div className="login-side">
        <form className="login-card" onSubmit={submit}>
          <div className="login-icon"><ShieldCheck size={25} /></div>
          <div className="eyebrow">WELCOME BACK</div>
          <h2>Đăng Nhập Hệ Thống</h2>
          <p>Đăng nhập để tiếp tục quản lý cống hiến.</p>
          <label>Tên đăng nhập</label>
          <div className="input-wrap">
            <UserRound size={17} />
            <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Nhập tên đăng nhập" />
          </div>
          <label>Mật khẩu</label>
          <div className="input-wrap">
            <LockKeyhole size={17} />
            <input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Nhập mật khẩu" />
            <button type="button" onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
          <button className="btn btn-primary login-submit">ĐĂNG NHẬP <span>→</span></button>
          <div className="demo-box">
            <b>TÀI KHOẢN DEMO</b>
            <div><span>Admin</span><code>admin / admin123</code></div>
            <div><span>User</span><code>dinosaur / user123</code></div>
            <small>User được Admin tạo tài khoản, không có chức năng tự đăng ký.</small>
          </div>
        </form>
        <div className="login-copy">FIVEM CONTRIBUTION SYSTEM · v1.0</div>
      </div>
    </div>
  );
}

function ReportModal({ initial, onClose, onSave, onWarn }) {
  const initialActiveKeys = useMemo(() => {
    const keys = Object.entries(initial?.items || {})
      .filter(([, v]) => Number(v) > 0)
      .map(([k]) => k);
    if (Number(initial?.cash) > 0) keys.push('cash');
    return keys;
  }, [initial]);

  const [mode, setMode] = useState(() => (initial && initialActiveKeys.length > 1 ? 'multi' : initial ? (initialActiveKeys.length === 1 ? 'single' : 'multi') : 'multi'));
  const [singleKey, setSingleKey] = useState(() => initialActiveKeys[0] || 'flower');
  const [singleAmount, setSingleAmount] = useState(() => {
    if (!initialActiveKeys[0]) return '';
    return initialActiveKeys[0] === 'cash' ? String(initial?.cash || '') : String(initial?.items?.[initialActiveKeys[0]] || '');
  });

  const [selected, setSelected] = useState(() => new Set(initialActiveKeys));
  const [values, setValues] = useState(() => {
    const base = {};
    for (const [k, v] of Object.entries(initial?.items || {})) {
      if (Number(v) > 0) base[k] = String(v);
    }
    if (Number(initial?.cash) > 0) base.cash = String(initial.cash);
    return base;
  });
  const [note, setNote] = useState(initial?.note || '');

  const switchMode = nextMode => {
    if (nextMode === mode) return;
    if (nextMode === 'single') {
      const firstActive = Array.from(selected).find(k => Number(values[k]) > 0) || Array.from(selected)[0] || singleKey;
      setSingleKey(firstActive);
      setSingleAmount(values[firstActive] || '');
    } else {
      if (Number(singleAmount) > 0) {
        setSelected(prev => new Set([...prev, singleKey]));
        setValues(prev => ({ ...prev, [singleKey]: String(singleAmount) }));
      }
    }
    setMode(nextMode);
  };

  const toggleMultiKey = key => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const updateMultiValue = (key, rawVal) => {
    const clean = rawVal === '' ? '' : String(Math.max(0, Number(rawVal) || 0));
    setValues(prev => ({ ...prev, [key]: clean }));
    setSelected(prev => {
      const next = new Set(prev);
      if (Number(clean) > 0) next.add(key);
      return next;
    });
  };

  const stepMulti = (key, delta) => {
    const cur = Number(values[key]) || 0;
    const nextVal = Math.max(0, cur + delta);
    updateMultiValue(key, nextVal === 0 ? '' : String(nextVal));
    if (nextVal === 0) {
      setSelected(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const activeSummary = useMemo(() => {
    if (mode === 'single') {
      const num = Number(singleAmount) || 0;
      if (num <= 0) return [];
      const item = ITEMS.find(i => i.key === singleKey);
      return item ? [{ ...item, qty: num }] : [];
    }
    return ITEMS.filter(i => selected.has(i.key) && Number(values[i.key]) > 0).map(i => ({
      ...i,
      qty: Number(values[i.key])
    }));
  }, [mode, singleKey, singleAmount, selected, values]);

  const handleSubmit = e => {
    e.preventDefault();
    if (activeSummary.length === 0) {
      onWarn?.('Vui lòng chọn và nhập số lượng lớn hơn 0 cho ít nhất 1 mục.');
      return;
    }
    const itemsPayload = {};
    let cashPayload = 0;
    for (const entry of activeSummary) {
      if (entry.key === 'cash') cashPayload = entry.qty;
      else itemsPayload[entry.key] = entry.qty;
    }
    onSave({
      items: itemsPayload,
      cash: cashPayload,
      note,
      status: initial?.status || 'Approved'
    });
  };

  const singleItemObj = ITEMS.find(i => i.key === singleKey) || ITEMS[0];
  const quickPresets = singleKey === 'cash'
    ? [100000, 500000, 1000000, 5000000]
    : [10, 50, 100, 500];

  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="modal report-modal-v2" onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">CONTRIBUTION FORM</span>
            <h2>{initial ? 'Chỉnh Sửa Báo Cáo Cống Hiến' : 'Thêm Báo Cáo Cống Hiến'}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="report-mode-bar">
          <div className="mode-tabs">
            <button
              type="button"
              className={'mode-tab ' + (mode === 'single' ? 'active' : '')}
              onClick={() => switchMode('single')}
            >
              🎯 Báo cáo 1 loại
            </button>
            <button
              type="button"
              className={'mode-tab ' + (mode === 'multi' ? 'active' : '')}
              onClick={() => switchMode('multi')}
            >
              📦 Báo cáo nhiều loại
            </button>
          </div>

          {mode === 'multi' && (
            <div className="multi-quick-actions">
              <button
                type="button"
                onClick={() => setSelected(new Set(ITEMS.map(i => i.key)))}
              >
                Chọn tất cả
              </button>
              <button
                type="button"
                onClick={() => { setSelected(new Set()); setValues({}); }}
              >
                Xóa chọn
              </button>
            </div>
          )}
        </div>

        {mode === 'single' ? (
          <div className="single-mode-body">
            <p className="modal-desc">Chọn 1 loại tài nguyên hoặc Tiền IG bạn muốn đóng góp rồi nhập số lượng bên dưới.</p>
            <div className="single-picker-grid">
              {ITEMS.map(it => {
                const isPicked = singleKey === it.key;
                return (
                  <button
                    key={it.key}
                    type="button"
                    className={'single-pick-tile ' + (isPicked ? 'picked' : '')}
                    onClick={() => setSingleKey(it.key)}
                  >
                    {isPicked && <span className="pick-check"><Check size={11} /></span>}
                    <img src={'/assets/icons/' + it.asset} alt="" />
                    <b>{it.name}</b>
                  </button>
                );
              })}
            </div>

            <div className="single-qty-box">
              <div className="single-selected-info">
                <img src={'/assets/icons/' + singleItemObj.asset} alt="" />
                <div>
                  <small>ĐANG CHỌN ĐÓNG GÓP</small>
                  <b>{singleItemObj.name}</b>
                </div>
              </div>

              <div className="single-stepper-wrap">
                <div className="stepper-control large">
                  <button
                    type="button"
                    onClick={() => {
                      const step = singleKey === 'cash' ? 100000 : 10;
                      const next = Math.max(0, (Number(singleAmount) || 0) - step);
                      setSingleAmount(next === 0 ? '' : String(next));
                    }}
                  >
                    <Minus size={15} />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={singleAmount}
                    onChange={e => setSingleAmount(e.target.value)}
                    placeholder={singleKey === 'cash' ? 'Nhập số tiền IG...' : 'Nhập số lượng...'}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const step = singleKey === 'cash' ? 100000 : 10;
                      setSingleAmount(String((Number(singleAmount) || 0) + step));
                    }}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <div className="quick-add-chips">
                  {quickPresets.map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setSingleAmount(String((Number(singleAmount) || 0) + amt))}
                    >
                      +{singleKey === 'cash' ? '$' + money(amt) : money(amt)}
                    </button>
                  ))}
                  <button type="button" className="reset-chip" onClick={() => setSingleAmount('')}>Đặt lại</button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="multi-mode-body">
            <p className="modal-desc">Tick chọn 1 hoặc nhiều mục muốn báo cáo (hoặc gõ trực tiếp số lượng, hệ thống tự động chọn mục đó).</p>
            <div className="multi-select-grid">
              {ITEMS.map(it => {
                const isChecked = selected.has(it.key);
                const step = it.key === 'cash' ? 100000 : 10;
                return (
                  <div
                    key={it.key}
                    className={`multi-item-card ${isChecked ? 'checked' : ''} ${it.key === 'cash' ? 'cash-wide' : ''}`}
                  >
                    <button
                      type="button"
                      className="multi-item-toggle"
                      onClick={() => toggleMultiKey(it.key)}
                    >
                      <span className={'custom-check ' + (isChecked ? 'on' : '')}>
                        {isChecked && <Check size={11} />}
                      </span>
                      <img src={'/assets/icons/' + it.asset} alt="" />
                      <b>{it.name}</b>
                    </button>

                    <div className="stepper-control">
                      <button type="button" onClick={() => stepMulti(it.key, -step)} aria-label="Giảm">
                        <Minus size={13} />
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={values[it.key] || ''}
                        onFocus={() => setSelected(prev => new Set([...prev, it.key]))}
                        onChange={e => updateMultiValue(it.key, e.target.value)}
                        placeholder="0"
                      />
                      <button type="button" onClick={() => stepMulti(it.key, step)} aria-label="Tăng">
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <label className="field-label">Ghi chú (không bắt buộc)</label>
        <textarea
          className="text-input"
          rows="2"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Ghi chú thêm về đợt cống hiến..."
        />

        <div className="report-summary-bar">
          <div className="summary-label">Tóm tắt ({activeSummary.length} loại):</div>
          <div className="summary-chips">
            {activeSummary.length === 0 ? (
              <span className="summary-empty">Chưa có mục nào lớn hơn 0</span>
            ) : (
              activeSummary.map(s => (
                <span key={s.key} className="summary-chip">
                  <img src={'/assets/icons/' + s.asset} alt="" />
                  <b>{s.key === 'cash' ? '$ ' + money(s.qty) : money(s.qty)}</b>
                </span>
              ))
            )}
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button className="btn btn-primary">
            <Check size={16} /> {initial ? 'Lưu thay đổi' : 'Gửi báo cáo'}
          </button>
        </div>
      </form>
    </div>
  );
}

function UserModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || { username: '', password: '', role: 'User', igName: '', igId: '', status: 'Active' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="modal compact" onSubmit={e => { e.preventDefault(); onSave(form); }}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">ACCOUNT MANAGEMENT</span>
            <h2>{initial ? 'Cập Nhật Tài Khoản' : 'Đăng Ký Người Dùng'}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <p className="modal-desc">Admin tạo tài khoản và liên kết với nhân vật trong game.</p>
        <label className="field-label">Tên đăng nhập</label>
        <input className="text-input" required value={form.username} onChange={e => set('username', e.target.value)} placeholder="Ví dụ: nguyenvana" />
        <label className="field-label">{initial ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu khởi tạo'}</label>
        <input className="text-input" type="password" required={!initial} value={form.password} onChange={e => set('password', e.target.value)} placeholder="Nhập mật khẩu" />
        <div className="two-fields">
          <div>
            <label className="field-label">Tên IG</label>
            <input className="text-input" required value={form.igName} onChange={e => set('igName', e.target.value)} placeholder="Tên nhân vật" />
          </div>
          <div>
            <label className="field-label">Mã IG</label>
            <input className="text-input" required value={form.igId} onChange={e => set('igId', e.target.value)} placeholder="Ví dụ: 1001" />
          </div>
        </div>
        <label className="field-label">Vai trò</label>
        <select className="text-input" value={form.role} onChange={e => set('role', e.target.value)}>
          <option>User</option>
          <option>Admin</option>
        </select>
        <label className="field-label">Trạng thái</label>
        <select className="text-input" value={form.status} onChange={e => set('status', e.target.value)}>
          <option value="Active">Đang hoạt động</option>
          <option value="Locked">Khóa tài khoản</option>
        </select>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button className="btn btn-primary"><Check size={16} /> {initial ? 'Lưu thay đổi' : 'Tạo tài khoản'}</button>
        </div>
      </form>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
