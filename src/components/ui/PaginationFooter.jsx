import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPageNumbers } from '../../utils/pagination';

export function PaginationFooter({
  currentPage,
  totalPages,
  totalItems,
  startIdx,
  pageSize = 10,
  onPageChange,
  label = 'bản ghi'
}) {
  const pageNums = getPageNumbers(currentPage, totalPages);

  return (
    <div className="contrib-footer">
      <div className="record-summary">
        {totalItems === 0
          ? `Hiển thị 0 ${label}`
          : `Hiển thị ${startIdx + 1} – ${Math.min(startIdx + pageSize, totalItems)} của ${totalItems} ${label}`}
      </div>

      <div className="pagination">
        <button
          type="button"
          className="page-btn nav-arrow"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          aria-label="Trang trước"
        >
          <ChevronLeft size={14} />
        </button>

        {pageNums.map((num, idx) =>
          num === '...' ? (
            <span key={`dots-${idx}`} className="page-dots">
              ...
            </span>
          ) : (
            <button
              key={num}
              type="button"
              className={'page-btn ' + (currentPage === num ? 'active' : '')}
              onClick={() => onPageChange(num)}
            >
              {num}
            </button>
          )
        )}

        <button
          type="button"
          className="page-btn nav-arrow"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          aria-label="Trang sau"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
