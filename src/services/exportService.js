import { RESOURCE_ITEMS } from '../data/items';
import { sumItems } from '../utils/formatters';

function downloadCsvFile(rows, filename) {
  const csv =
    '\uFEFF' +
    rows
      .map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(','))
      .join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function exportContributionsCsv(reports, filename = 'danh-sach-cong-hien.csv') {
  const rows = [
    ['#', 'Mã Momo', 'Tên IG', ...RESOURCE_ITEMS.map(i => i.name), 'Tổng Số Lượng', 'Tiền IG', 'Thời Gian'],
    ...reports.map((r, idx) => [
      idx + 1,
      r.igId,
      r.igName,
      ...RESOURCE_ITEMS.map(i => r.items?.[i.key] || 0),
      sumItems(r.items),
      r.cash,
      r.date
    ])
  ];
  downloadCsvFile(rows, filename);
}

export function exportResourceSummaryCsv(totals, totalCash, filename = 'thong-ke-tai-nguyen.csv') {
  const rows = [
    ['Tài nguyên', 'Tổng số lượng'],
    ...totals.map(i => [i.name, i.amount]),
    ['Tiền IG', totalCash]
  ];
  downloadCsvFile(rows, filename);
}

export function exportEventParticipantsCsv(entries, filename = 'bang-diem-event-su-kien.csv') {
  const rows = [
    [
      '#',
      'Mã Momo',
      'Tên Nhân Vật',
      'Điểm Trước Sự Kiện',
      'Điểm Cống Hiến (Từ 05/12/2026)',
      'Điểm Đang Tham Gia Sự Kiện',
      'Ghi Chú',
      'Cập Nhật Lúc'
    ],
    ...entries.map((e, idx) => [
      idx + 1,
      e.igId,
      e.igName,
      Number(e.beforePoints) || 0,
      Number(e.addedPoints) || 0,
      Number(e.participatingPoints ?? e.beforePoints) || 0,
      e.note || '',
      e.updatedAt || ''
    ])
  ];
  downloadCsvFile(rows, filename);
}
