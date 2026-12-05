export const ITEMS = [
  { key: 'flower', name: 'Hoa Mỹ Nhân', icon: '🌺', asset: 'flower.png', pointRate: 1 / 3, rateLabel: '3 cái = 1đ' },
  { key: 'leafFlower', name: 'Lá Hoa Mỹ Nhân', icon: '🍃', asset: 'leaf.png', pointRate: 1, rateLabel: '1 lá = 1đ' },
  { key: 'papaya', name: 'Trái Đu Đủ', icon: '🥭', asset: 'papaya.png', pointRate: 1 / 3, rateLabel: '3 cái = 1đ' },
  { key: 'papayaLeaf', name: 'Lá Đu Đủ', icon: '🌿', asset: 'papaya-leaf.png', pointRate: 1, rateLabel: '1 lá = 1đ' },
  { key: 'crystal', name: 'Mảnh Tinh Thạch', icon: '💎', asset: 'crystal.png', pointRate: 1 / 5, rateLabel: '5 cái = 1đ' },
  { key: 'bomb', name: 'Trái Bom', icon: '💣', asset: 'bomb.png', pointRate: 0, rateLabel: '0đ' },
  { key: 'fishing', name: 'Thẻ Cần Thủ', icon: '🎟️', asset: 'fishing-card.png', pointRate: 5, rateLabel: '1 thẻ = 5đ' },
  { key: 'stone', name: 'Thẻ Đá', icon: '🪨', asset: 'stone.png', pointRate: 10, rateLabel: '1 thẻ = 10đ' },
  { key: 'bandage', name: 'Băng Gạc Trắng', icon: '🩹', asset: 'bandage.png', pointRate: 1, rateLabel: '1 cái = 1đ' },
  { key: 'cash', name: 'Tiền IG', icon: '💵', asset: 'money-stack.png', pointRate: 0, rateLabel: '' }
];

export const RESOURCE_ITEMS = ITEMS.filter(i => i.key !== 'cash');
export const CASH_ITEM = ITEMS.find(i => i.key === 'cash');

const RATE_BY_KEY = Object.fromEntries(RESOURCE_ITEMS.map(i => [i.key, i.pointRate]));

export function computeItemsPointsRaw(items = {}) {
  let total = 0;
  for (const [k, qty] of Object.entries(items || {})) {
    const rate = RATE_BY_KEY[k] || 0;
    const numQty = Number(qty) || 0;
    if (rate > 0 && numQty > 0) {
      total += numQty * rate;
    }
  }
  return total;
}

export function roundPoints(val) {
  return Math.round((Number(val) || 0) * 100) / 100;
}

export function computeItemsPoints(items = {}) {
  return roundPoints(computeItemsPointsRaw(items));
}
