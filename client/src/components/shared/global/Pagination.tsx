import React, { useCallback } from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  pageSizeOptions: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

function Pagination({
  currentPage,
  totalPages,
  pageSize,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const handlePrev = useCallback(
    () => onPageChange(Math.max(1, currentPage - 1)),
    [currentPage, onPageChange]
  );
  const handleNext = useCallback(
    () => onPageChange(Math.min(totalPages, currentPage + 1)),
    [currentPage, totalPages, onPageChange]
  );
  const handleSizeChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) =>
      onPageSizeChange(Number(e.target.value)),
    [onPageSizeChange]
  );

  return (
    <div>
      <select value={pageSize} onChange={handleSizeChange}>
        {pageSizeOptions.map((size) => (
          <option key={size} value={size}>
            {size} per page
          </option>
        ))}
      </select>
      <button onClick={handlePrev} disabled={currentPage === 1}>
        Previous
      </button>
      <span>
        Page {currentPage} of {totalPages}
      </span>
      <button onClick={handleNext} disabled={currentPage === totalPages}>
        Next
      </button>
    </div>
  );
}

export default Pagination;
