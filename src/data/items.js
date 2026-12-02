export const ITEMS = [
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

export const RESOURCE_ITEMS = ITEMS.filter(i => i.key !== 'cash');
export const CASH_ITEM = ITEMS.find(i => i.key === 'cash');
