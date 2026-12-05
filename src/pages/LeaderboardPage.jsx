import React, { useMemo, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { RESOURCE_ITEMS } from '../data/items';
import { computeLeaderboard } from '../services/contributionService';
import { formatPoints, money } from '../utils/formatters';
import { getIconUrl } from '../assets/assetPaths';
import { usePagination } from '../hooks/usePagination';
import { PlayerAvatar } from '../components/ui/PlayerAvatar';
import { ResourceTile } from '../components/ui/ResourceTile';
import { PaginationFooter } from '../components/ui/PaginationFooter';
import { PeriodFilterBar } from '../components/ui/PeriodFilterBar';
import { useApp } from '../hooks/useApp';

export function LeaderboardPage() {
  const { users, reports, currentUser } = useApp();
  const [metric, setMetric] = useState('score');
  const [period, setPeriod] = useState('all');
  const [periodOffset, setPeriodOffset] = useState(0);
  const [scope, setScope] = useState('all');
  const [query, setQuery] = useState('');
  const [detailMember, setDetailMember] = useState(null);

  const ranked = useMemo(
    () => computeLeaderboard(users, reports, metric, period, periodOffset),
    [users, reports, metric, period, periodOffset]
  );

  const myEntry = ranked.find(m => m.userId === currentUser.id);
  const top5 = ranked.slice(0, 5);

  const visibleList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) return ranked.filter(m => (m.igName + ' ' + m.igId).toLowerCase().includes(q));
    return scope === 'top5' ? ranked.slice(0, 5) : ranked;
  }, [ranked, query, scope]);

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    startIdx,
    pageItems: pageRows
  } = usePagination(visibleList, 10, [metric, period, periodOffset, scope, query, ranked.length]);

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
              <h3>{myEntry.igName} <span>· Momo #{myEntry.igId}</span></h3>
            </div>
          </div>
          <div className="my-rank-metrics">
            <div><small>Điểm Cống Hiến</small><strong>{formatPoints(myEntry.score)} đ</strong></div>
            <div><small>Tổng Tài Nguyên</small><strong>{money(myEntry.totalItems)}</strong></div>
            <div><small>Tổng Tiền IG</small><strong className="gold-text">$ {money(myEntry.totalCash)}</strong></div>
            <div><small>Tỷ Lệ Đóng Góp</small><strong className="green-text">{myEntry.share}%</strong></div>
          </div>
        </div>
      )}

      {top5.length > 0 && (
        <section className="top5-grid">
          {top5.map(m => {
            const topItems = m.topItems.slice(0, 3);
            return (
              <div
                key={m.userId}
                className={`top5-card rank-${m.rank} ${m.userId === currentUser.id ? 'is-me' : ''}`}
                onClick={() => setDetailMember(m)}
              >
                <div className="top5-head">
                  <span className="top5-medal">{rankIcon(m.rank)} TOP {m.rank}</span>
                  <span className="top5-pts">{formatPoints(m.score)} đ</span>
                </div>

                <div className="top5-user">
                  <PlayerAvatar name={m.igName} seed={m.igId} size={38} />
                  <div className="top5-user-info">
                    <b>
                      {m.igName}
                      {m.userId === currentUser.id && <em className="you-tag">Bạn</em>}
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
                        <img src={getIconUrl(i.asset)} alt="" /> {money(m.itemBreakdown[i.key])}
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
                className={'metric-tab ' + (scope === 'all' ? 'active' : '')}
                onClick={() => setScope('all')}
              >
                Tất cả ({ranked.length})
              </button>
              <button
                type="button"
                className={'metric-tab ' + (scope === 'top5' ? 'active' : '')}
                onClick={() => setScope('top5')}
              >
                Top 5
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

            <PeriodFilterBar
              compact
              period={period}
              offset={periodOffset}
              onPeriodChange={setPeriod}
              onOffsetChange={setPeriodOffset}
            />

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
                <th>Mã Momo</th>
                <th>Thành Viên</th>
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
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan="10" className="empty">Chưa có dữ liệu xếp hạng cống hiến nào.</td>
                </tr>
              ) : (
                pageRows.map(m => {
                  const topItems = m.topItems.slice(0, 4);
                  return (
                    <tr key={m.userId} className={m.userId === currentUser.id ? 'me-row' : ''}>
                      <td className="col-center">
                        <span className={`rank-pill r-${m.rank <= 5 ? m.rank : 'other'}`}>
                          {m.rank <= 5 ? `${rankIcon(m.rank)} ${m.rank}` : `#${m.rank}`}
                        </span>
                      </td>
                      <td><b className="ig-code">{m.igId}</b></td>
                      <td>
                        <div className="ig-cell">
                          <PlayerAvatar name={m.igName} seed={m.igId} size={28} />
                          <b>{m.igName}</b>
                          {m.userId === currentUser.id && <span className="you-tag">Bạn</span>}
                        </div>
                      </td>
                      <td>
                        <div className="contrib-chips compact-chips">
                          {topItems.length === 0 ? (
                            <span className="muted-dash">—</span>
                          ) : (
                            topItems.map(i => (
                              <span className="contrib-chip" key={i.key} title={i.name}>
                                <img src={getIconUrl(i.asset)} alt={i.name} />
                                <b>{money(m.itemBreakdown[i.key])}</b>
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                      <td className="col-center">{m.reportCount}</td>
                      <td className="col-center"><b className="total-qty">{money(m.totalItems)}</b></td>
                      <td className="gold-text">$ {money(m.totalCash)}</td>
                      <td className="col-center"><b className="score-text">{formatPoints(m.score)}</b></td>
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
          pageSize={10}
          onPageChange={setCurrentPage}
          label="thành viên"
        />
      </section>

      {detailMember && (
        <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setDetailMember(null)}>
          <div className="modal compact">
            <div className="modal-head">
              <div className="ig-cell" style={{ gap: 12 }}>
                <PlayerAvatar name={detailMember.igName} seed={detailMember.igId} size={46} />
                <div>
                  <span className="eyebrow">HẠNG #{detailMember.rank} · MOMO #{detailMember.igId}</span>
                  <h2 style={{ margin: '3px 0 0' }}>{detailMember.igName}</h2>
                </div>
              </div>
              <button type="button" className="icon-btn" onClick={() => setDetailMember(null)}><X size={18} /></button>
            </div>
            <p className="modal-desc">Chi tiết toàn bộ tài nguyên và Tiền IG đã cống hiến của thành viên.</p>
            <div className="resource-grid" style={{ marginBottom: 14 }}>
              {RESOURCE_ITEMS.map(it => (
                <ResourceTile
                  key={it.key}
                  name={it.name}
                  asset={it.asset}
                  value={money(detailMember.itemBreakdown[it.key] || 0)}
                />
              ))}
              <ResourceTile
                name="Tiền IG"
                asset="money-stack.png"
                value={'$ ' + money(detailMember.totalCash)}
              />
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
