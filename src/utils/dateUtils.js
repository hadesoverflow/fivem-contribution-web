export function formatNowVN() {
  const d = new Date();
  const pad = v => String(v).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function toIsoDate(d) {
  const pad = v => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function extractDateInfo(str) {
  const m = String(str || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return null;
  const dd = m[1].padStart(2, '0');
  const mm = m[2].padStart(2, '0');
  const yyyy = m[3];
  return {
    day: Number(dd),
    month: Number(mm),
    year: Number(yyyy),
    ddmm: `${dd}/${mm}`,
    yyyymm: `${yyyy}-${mm}`,
    iso: `${yyyy}-${mm}-${dd}`
  };
}

export function formatIsoToVN(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function getPeriodRange(period = 'all', offset = 0) {
  const now = new Date();
  const pad = v => String(v).padStart(2, '0');

  if (period === 'week') {
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - diffToMonday + offset * 7
    );
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const fromIso = toIsoDate(monday);
    const toIso = toIsoDate(sunday);
    const shortRange = `${pad(monday.getDate())}/${pad(monday.getMonth() + 1)} – ${pad(sunday.getDate())}/${pad(sunday.getMonth() + 1)}`;
    const prefix = offset === 0 ? 'Tuần này' : offset === -1 ? 'Tuần trước' : 'Tuần';
    return {
      period: 'week',
      fromIso,
      toIso,
      monday,
      sunday,
      label: `${prefix} (${shortRange})`,
      shortLabel: shortRange
    };
  }

  if (period === 'month') {
    const firstDay = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const lastDay = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0);
    const fromIso = toIsoDate(firstDay);
    const toIso = toIsoDate(lastDay);
    const mm = pad(firstDay.getMonth() + 1);
    const yyyy = firstDay.getFullYear();
    const prefix = offset === 0 ? 'Tháng này' : offset === -1 ? 'Tháng trước' : 'Tháng';
    return {
      period: 'month',
      fromIso,
      toIso,
      firstDay,
      lastDay,
      label: `${prefix} (${mm}/${yyyy})`,
      shortLabel: `${mm}/${yyyy}`
    };
  }

  return {
    period: 'all',
    fromIso: '',
    toIso: '',
    label: 'Tất cả cống hiến',
    shortLabel: 'Tất cả thời gian'
  };
}

export function filterReportsByPeriod(reports = [], period = 'all', offset = 0) {
  if (period === 'all') return reports;
  const { fromIso, toIso } = getPeriodRange(period, offset);
  return reports.filter(r => {
    const info = extractDateInfo(r.date);
    if (!info) return false;
    return info.iso >= fromIso && info.iso <= toIso;
  });
}
