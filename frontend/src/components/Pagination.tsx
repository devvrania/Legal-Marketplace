interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination = ({ page, totalPages, onPageChange }: PaginationProps) => {
  if (totalPages <= 1) {
    return null;
  }

  const prevDisabled = page <= 1;
  const nextDisabled = page >= totalPages;

  return (
    <div className="mt-6 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
      <button className="button-secondary" disabled={prevDisabled} onClick={() => onPageChange(page - 1)} type="button">
        Previous
      </button>
      <span className="text-slate-600">
        Page {page} of {totalPages}
      </span>
      <button className="button-secondary" disabled={nextDisabled} onClick={() => onPageChange(page + 1)} type="button">
        Next
      </button>
    </div>
  );
};


