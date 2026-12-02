import React from 'react';
import { CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react';
import { getPeriodRange } from '../../utils/dateUtils';

export function PeriodFilterBar({
  period = 'all',
  offset = 0,
  onPeriodChange,
  onOffsetChange,
  compact = false
}) {
  const range = getPeriodRange(period, offset);

  const handleSelect = nextPeriod => {
    onPeriodChange?.(nextPeriod);
    onOffsetChange?.(0);
  };

  return (
    <div className={'period-filter-bar ' + (compact ? 'compact' : '')}>
      <div className="rank-metric-tabs period-tabs">
        {[
          ['all', 'Xem tất cả cống hiến'],
          ['week', 'Theo tuần'],
          ['month', 'Theo tháng']
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={'metric-tab ' + (period === k ? 'active' : '')}
            onClick={() => handleSelect(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {period !== 'all' && (
        <div className="period-stepper">
          <button
            type="button"
            className="period-nav-btn"
            onClick={() => onOffsetChange?.(offset - 1)}
            title={period === 'week' ? 'Tuần trước' : 'Tháng trước'}
          >
            <ChevronLeft size={14} />
          </button>
          <span className="period-range-label">
            <CalendarRange size={13} />
            {range.label}
          </span>
          <button
            type="button"
            className="period-nav-btn"
            disabled={offset >= 0}
            onClick={() => onOffsetChange?.(Math.min(0, offset + 1))}
            title={period === 'week' ? 'Tuần sau' : 'Tháng sau'}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
