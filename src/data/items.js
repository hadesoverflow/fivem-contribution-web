export const ITEMS = [
  { key: 'flower', name: 'Hoa Mỹ Nhân', icon: '🌺', asset: 'flower.png', bundleSize: 3, bundlePoints: 1, rateLabel: '3 cái = 1đ' },
  { key: 'leafFlower', name: 'Lá Hoa Mỹ Nhân', icon: '🍃', asset: 'leaf.png', bundleSize: 1, bundlePoints: 1, rateLabel: '1 lá = 1đ' },
  { key: 'papaya', name: 'Trái Đu Đủ', icon: '🥭', asset: 'papaya.png', bundleSize: 3, bundlePoints: 1, rateLabel: '3 cái = 1đ' },
  { key: 'papayaLeaf', name: 'Lá Đu Đủ', icon: '🌿', asset: 'papaya-leaf.png', bundleSize: 1, bundlePoints: 1, rateLabel: '1 lá = 1đ' },
  { key: 'crystal', name: 'Mảnh Tinh Thạch', icon: '💎', asset: 'crystal.png', bundleSize: 5, bundlePoints: 1, rateLabel: '5 cái = 1đ' },
  { key: 'bomb', name: 'Trái Bom', icon: '💣', asset: 'bomb.png', bundleSize: 1, bundlePoints: 0, rateLabel: '0đ' },
  { key: 'fishing', name: 'Thẻ Cần Thủ', icon: '🎟️', asset: 'fishing-card.png', bundleSize: 1, bundlePoints: 5, rateLabel: '1 thẻ = 5đ' },
  { key: 'stone', name: 'Thẻ Đá', icon: '🪨', asset: 'stone.png', bundleSize: 1, bundlePoints: 10, rateLabel: '1 thẻ = 10đ' },
  { key: 'bandage', name: 'Băng Gạc Trắng', icon: '🩹', asset: 'bandage.png', bundleSize: 1, bundlePoints: 1, rateLabel: '1 cái = 1đ' },
  { key: 'cash', name: 'Tiền IG', icon: '💵', asset: 'money-stack.png', bundleSize: 1, bundlePoints: 0, rateLabel: '' }
];

export const RESOURCE_ITEMS = ITEMS.filter(i => i.key !== 'cash');
export const CASH_ITEM = ITEMS.find(i => i.key === 'cash');

const ITEM_CONFIG_BY_KEY = Object.fromEntries(RESOURCE_ITEMS.map(i => [i.key, i]));

export function computeItemsPoints(items = {}) {
  let total = 0;
  for (const [k, qty] of Object.entries(items || {})) {
    const cfg = ITEM_CONFIG_BY_KEY[k];
    const numQty = Math.max(0, Math.floor(Number(qty) || 0));
    if (!cfg || cfg.bundlePoints <= 0 || numQty <= 0) continue;
    total += Math.floor(numQty / cfg.bundleSize) * cfg.bundlePoints;
  }
  return total;
}

export function computeRemainderHints(items = {}) {
  const hints = [];
  for (const it of RESOURCE_ITEMS) {
    if (it.bundleSize <= 1 || it.bundlePoints <= 0) continue;
    const numQty = Math.max(0, Math.floor(Number(items?.[it.key]) || 0));
    const rem = numQty % it.bundleSize;
    if (rem > 0) {
      hints.push({
        key: it.key,
        name: it.name,
        remainder: rem,
        bundleSize: it.bundleSize,
        needed: it.bundleSize - rem
      });
    }
  }
  return hints;
}

export function computeReportMarginalPointsMap(reports = []) {
  const toSortableDate = r => {
    const m = String(r?.date || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{1,2}))?/);
    if (!m) return Number(r?.id) || 0;
    const yyyy = Number(m[3]);
    const mm = Number(m[2]) - 1;
    const dd = Number(m[1]);
    const hh = Number(m[4] || 0);
    const mi = Number(m[5] || 0);
    return new Date(yyyy, mm, dd, hh, mi).getTime();
  };

  const chronological = [...reports].sort(
    (a, b) => toSortableDate(a) - toSortableDate(b) || (Number(a.id) || 0) - (Number(b.id) || 0)
  );

  const accByOwner = new Map();
  const pointsMap = new Map();

  for (const r of chronological) {
    const ownerKey =
      String(r.igId || '').trim().toLowerCase() ||
      String(r.userId || '').trim() ||
      String(r.igName || '').trim().toLowerCase();

    const curAcc = accByOwner.get(ownerKey) || {};
    const prevPoints = computeItemsPoints(curAcc);

    const nextAcc = { ...curAcc };
    for (const [k, v] of Object.entries(r.items || {})) {
      const q = Math.max(0, Number(v) || 0);
      if (q > 0) nextAcc[k] = (nextAcc[k] || 0) + q;
    }

    const nextPoints = computeItemsPoints(nextAcc);
    accByOwner.set(ownerKey, nextAcc);
    pointsMap.set(r.id, Math.max(0, nextPoints - prevPoints));
  }

  return pointsMap;
}
