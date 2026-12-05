import { computeItemsPointsRaw, roundPoints } from './items';
import { extractDateInfo } from '../utils/dateUtils';

export const EVENT_START_ISO = '2026-12-05';
export const EVENT_START_DISPLAY = '05/12/2026';

export const initialEventParticipants = [
  { id: 1, igId: '7802', igName: 'vinh chat', beforePoints: 3666, note: '', updatedAt: '05/12/2026' },
  { id: 2, igId: '1419', igName: 'LONG HAC', beforePoints: 2727, note: '', updatedAt: '05/12/2026' },
  { id: 3, igId: '12845', igName: 'Nguyễn Văn Huy', beforePoints: 4, note: '', updatedAt: '05/12/2026' },
  { id: 4, igId: '3900', igName: 'ANam Phố Cổ', beforePoints: 3379, note: '', updatedAt: '05/12/2026' },
  { id: 5, igId: '4900', igName: 'Choi Xong Zong', beforePoints: 2076, note: '', updatedAt: '05/12/2026' },
  { id: 6, igId: '10369', igName: 'Giàng A Lổi', beforePoints: 68, note: '', updatedAt: '05/12/2026' },
  { id: 7, igId: '7421', igName: 'Gim tgim', beforePoints: 911, note: '', updatedAt: '05/12/2026' },
  { id: 8, igId: '12424', igName: 'Trần Đức Long', beforePoints: 271, note: '', updatedAt: '05/12/2026' },
  { id: 9, igId: '10056', igName: 'Khang Thái', beforePoints: 968, note: '', updatedAt: '05/12/2026' },
  { id: 10, igId: '7692', igName: 'Anh Seven Media', beforePoints: 70, note: '', updatedAt: '05/12/2026' },
  { id: 11, igId: '6953', igName: 'Te Zet', beforePoints: 3963, note: '', updatedAt: '05/12/2026' },
  { id: 12, igId: '12230', igName: 'Ktv Hera', beforePoints: 582, note: '', updatedAt: '05/12/2026' },
  { id: 13, igId: '12223', igName: 'Bo chí ktv', beforePoints: 148, note: '', updatedAt: '05/12/2026' },
  { id: 14, igId: '9378', igName: 'Kayy Hh', beforePoints: 0, note: '', updatedAt: '05/12/2026' },
  { id: 15, igId: '5015', igName: 'Anh David', beforePoints: 681, note: '', updatedAt: '05/12/2026' },
  { id: 16, igId: '2183', igName: 'Mr Tanjr', beforePoints: 0, note: '', updatedAt: '05/12/2026' }
];

export function computeParticipantEventStats(entry, reports = [], startIso = EVENT_START_ISO) {
  const targetMomo = String(entry?.igId || '').trim().toLowerCase();
  const targetName = String(entry?.igName || '').trim().toLowerCase();
  const itemBreakdown = {};
  let eventReportCount = 0;

  for (const r of reports) {
    const info = extractDateInfo(r.date);
    if (!info || info.iso < startIso) continue;

    const rMomo = String(r.igId || '').trim().toLowerCase();
    const rName = String(r.igName || '').trim().toLowerCase();
    const matches =
      (targetMomo && rMomo === targetMomo) ||
      (!targetMomo && targetName && rName === targetName);

    if (!matches) continue;
    eventReportCount += 1;
    for (const [k, v] of Object.entries(r.items || {})) {
      const qty = Number(v) || 0;
      if (qty > 0) itemBreakdown[k] = (itemBreakdown[k] || 0) + qty;
    }
  }

  const beforePts = Number(entry?.beforePoints) || 0;
  const addedRaw = computeItemsPointsRaw(itemBreakdown);
  const addedPoints = roundPoints(addedRaw);
  const participatingPoints = roundPoints(beforePts + addedRaw);

  return {
    beforePoints: beforePts,
    addedPoints,
    participatingPoints,
    eventReportCount,
    itemBreakdown
  };
}
