import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  CalendarDays,
  ChevronDown,
  Pencil,
  Plus,
  Search,
  Trash2
} from 'lucide-react';
import { RESOURCE_ITEMS, computeReportMarginalPointsMap } from '../../data/items';
import { formatPoints, money, sumItems } from '../../utils/formatters';
import { extractDateInfo, filterReportsByPeriod, formatIsoToVN } from '../../utils/dateUtils';
import { exportContributionsCsv } from '../../services/exportService';
import { getIconUrl } from '../../assets/assetPaths';
import { usePagination } from '../../hooks/usePagination';
import { PlayerAvatar } from './PlayerAvatar';
import { PaginationFooter } from './PaginationFooter';
import { PeriodFilterBar } from './PeriodFilterBar';

export function ContributionListPanel({
  title = 'Danh Sách Cống Hiến',
  reports,
  isAdmin,
  currentUserId,
  onOpenCreate,
  onEdit,
  onDelete,
  pageSize = 10,
  showExport = true,
  showCreate = true,
  hidePeriodTabs = false
}) {
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState('all');
  const [periodOffset, setPeriodOffset] = useState(0);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showDatePop, setShowDatePop] = useState(false);
  const [itemFilter, setItemFilter] = useState('all');

  const applyPresetRange = daysBack => {
    const now = new Date();
    const pad = v => String(v).padStart(2, '0');
    const toIso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysBack);
    setPeriod('all');
    setDateFrom(toIso(start));
    setDateTo(toIso(now));
    setShowDatePop(false);
  };

  const applyNamedPeriod = nextPeriod => {
    setPeriod(nextPeriod);
    setPeriodOffset(0);
    setDateFrom('');
    setDateTo('');
    setShowDatePop(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const baseList =
      !hidePeriodTabs && period !== 'all'
        ? filterReportsByPeriod(reports, period, periodOffset)
        : reports;

    return baseList.filter(r => {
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
  }, [reports, hidePeriodTabs, period, periodOffset, search, itemFilter, dateFrom, dateTo]);

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    startIdx,
    pageItems: pageRows
  } = usePagination(filtered, pageSize, [
    search,
    period,
    periodOffset,
    itemFilter,
    dateFrom,
    dateTo,
    reports.length
  ]);

  const marginalPointsById = useMemo(
    () => computeReportMarginalPointsMap(reports),
    [reports]
  );

  const dateDisplay =
    dateFrom && dateTo
      ? `${formatIsoToVN(dateFrom)} – ${formatIsoToVN(dateTo)}`
      : dateFrom
        ? `Từ ${formatIsoToVN(dateFrom)}`
        : dateTo
          ? `Đến ${formatIsoToVN(dateTo)}`
          : 'Tất cả thời gian';

  return (
    <section className="panel contrib-panel">
      <div className="contrib-header">
        <div className="contrib-title">
          <span className="title-accent-bar" />
          <h2>{title}</h2>
        </div>

        <div className="contrib-controls">
          {!hidePeriodTabs && (
            <PeriodFilterBar
              compact
              period={period}
              offset={periodOffset}
              onPeriodChange={next => {
                setPeriod(next);
                setDateFrom('');
                setDateTo('');
              }}
              onOffsetChange={setPeriodOffset}
            />
          )}

          <div className="ctrl-search">
            <Search size={15} />
            <input
              placeholder={isAdmin ? 'Tìm theo Tên IG hoặc Mã Momo...' : 'Tìm trong báo cáo của tôi...'}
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
                  <input type="date" value={dateFrom} onChange={e => { setPeriod('all'); setDateFrom(e.target.value); }} />
                </div>
                <div className="date-pop-row">
                  <label>Đến ngày</label>
                  <input type="date" value={dateTo} onChange={e => { setPeriod('all'); setDateTo(e.target.value); }} />
                </div>
                <div className="date-pop-presets">
                  <button type="button" onClick={() => applyPresetRange(0)}>Hôm nay</button>
                  <button type="button" onClick={() => applyNamedPeriod('week')}>Tuần này</button>
                  <button type="button" onClick={() => applyNamedPeriod('month')}>Tháng này</button>
                  <button type="button" onClick={() => applyNamedPeriod('all')}>Tất cả</button>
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

          {showExport && (
            <button type="button" className="btn btn-excel" onClick={() => exportContributionsCsv(filtered)}>
              <ArrowDownToLine size={15} /> Xuất Excel
            </button>
          )}

          {showCreate && (
            <button type="button" className="btn btn-primary btn-add-report" onClick={onOpenCreate}>
              <Plus size={16} /> Thêm Báo Cáo
            </button>
          )}
        </div>
      </div>

      <div className="table-scroll">
        <table className="contrib-table">
          <thead>
            <tr>
              <th className="col-idx">#</th>
              <th>Mã Momo</th>
              <th>Tên IG</th>
              <th>Tài Nguyên Cống Hiến</th>
              <th className="col-center">Tổng Số Lượng</th>
              <th className="col-center">Điểm</th>
              <th>Tiền IG</th>
              <th>Thời Gian</th>
              <th className="col-center">Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan="9" className="empty">Không tìm thấy bản ghi cống hiến phù hợp.</td>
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
                            <img src={getIconUrl(i.asset)} alt={i.name} />
                            <b>{money(r.items[i.key])}</b>
                          </span>
                        ))}
                        {sumItems(r.items) === 0 && r.cash > 0 && (
                          <span className="only-cash-pill">💵 Đóng góp Tiền IG</span>
                        )}
                      </div>
                    </td>
                    <td className="col-center"><b className="total-qty">{money(sumItems(r.items))}</b></td>
                    <td className="col-center">
                      {(() => {
                        const gained = marginalPointsById.get(r.id) ?? 0;
                        return (
                          <span
                            className={'event-gain-pill ' + (gained > 0 ? 'positive' : 'neutral')}
                            title="Điểm tích lũy theo tổng vật phẩm của thành viên"
                          >
                            {gained > 0 ? `+${formatPoints(gained)} đ` : '0 đ (Tích lũy)'}
                          </span>
                        );
                      })()}
                    </td>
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

      <PaginationFooter
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIdx={startIdx}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        label="bản ghi"
      />
    </section>
  );
}
