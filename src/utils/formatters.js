export const money = n => new Intl.NumberFormat('en-US').format(n || 0);

export const formatPoints = n => {
  const rounded = Math.round((Number(n) || 0) * 100) / 100;
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(rounded);
};

export const sumItems = items =>
  Object.values(items || {}).reduce((acc, val) => acc + (Number(val) || 0), 0);

export function niceAxisMax(peak) {
  if (peak <= 100) return 100;
  if (peak <= 250) return 250;
  if (peak <= 500) return Math.ceil(peak / 100) * 100;
  if (peak <= 1500) return Math.ceil(peak / 250) * 250;
  return Math.ceil(peak / 500) * 500;
}
