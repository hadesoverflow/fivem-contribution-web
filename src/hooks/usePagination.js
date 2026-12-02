import { useEffect, useState } from 'react';

export function usePagination(items = [], pageSize = 10, resetDeps = []) {
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = items.slice(startIdx, startIdx + pageSize);

  return {
    currentPage: safePage,
    setCurrentPage,
    totalPages,
    totalItems,
    startIdx,
    pageSize,
    pageItems
  };
}
