import { useState } from 'react';
import { useEngagedCase, useMyQuotes } from '../../hooks/useQuotes';
import { CaseFile, CaseStatus, LawyerQuote, QuoteStatus } from '../../types/domain';
import { Pagination } from '../../components/Pagination';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';
import { getFileDownloadUrl } from '../../api/files';

export const LawyerMyQuotesPage = () => {
  const [filters, setFilters] = useState<{ status?: QuoteStatus; page: number; pageSize: number }>({
    status: undefined,
    page: 1,
    pageSize: 10
  });
  const { data, isLoading, isError } = useMyQuotes(filters);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const engagedCase = useEngagedCase(selectedCaseId, { enabled: Boolean(selectedCaseId) });

  const handleStatusChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value as QuoteStatus | 'ALL';
    setFilters((prev) => ({
      ...prev,
      status: value === 'ALL' ? undefined : value,
      page: 1
    }));
  };

  const handleDownload = async (fileId: string) => {
    const { url } = await getFileDownloadUrl(fileId);
    window.open(url, '_blank', 'noopener');
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">My quotes</h1>
        <p className="text-sm text-slate-500">Track the status of each case you have quoted on.</p>
      </div>

      <div className="card">
        <div className="flex flex-wrap items-end gap-4">
          <div className="form-field">
            <label htmlFor="status">Status</label>
            <select id="status" value={filters.status ?? 'ALL'} onChange={handleStatusChange}>
              <option value="ALL">All</option>
              <option value={QuoteStatus.PROPOSED}>Proposed</option>
              <option value={QuoteStatus.ACCEPTED}>Accepted</option>
              <option value={QuoteStatus.REJECTED}>Rejected</option>
            </select>
          </div>
        </div>

        {isLoading && <p className="mt-6 text-sm text-slate-500">Loading quotes...</p>}
        {isError && <p className="mt-6 error-text">Failed to load your quotes. Try again later.</p>}
        {data && data.data.length === 0 && (
          <div className="empty-state">
            <p>No quotes yet. Submit your first quote from the marketplace.</p>
          </div>
        )}
        {data && data.data.length > 0 && (
          <>
            <div className="mt-6 overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Case</th>
                    <th>Amount</th>
                    <th>Timeline</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((quote: LawyerQuote) => (
                    <tr key={quote.id}>
                      <td className="font-medium text-slate-900">{quote.case.title}</td>
                      <td>{formatCurrency(quote.amountCents, quote.currency)}</td>
                      <td>{quote.expectedDays} days</td>
                      <td>
                        <StatusBadge status={quote.status} />
                      </td>
                      <td>{formatDate(quote.createdAt)}</td>
                      <td>
                        {quote.status === QuoteStatus.ACCEPTED && quote.case.status === CaseStatus.ENGAGED ? (
                          <button className="button-secondary" type="button" onClick={() => setSelectedCaseId(quote.case.id)}>
                            View case files
                          </button>
                        ) : (
                          <span className="text-xs text-slate-500">No access</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.totalPages}
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            />
          </>
        )}
      </div>

      {selectedCaseId && (
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                {engagedCase.data?.title ?? 'Loading case...'}
              </h2>
              <p className="text-sm text-slate-500">Files are available for 15 minutes per download link.</p>
            </div>
            <button className="button-secondary" type="button" onClick={() => setSelectedCaseId(null)}>
              Close
            </button>
          </div>
          {engagedCase.isLoading && <p className="mt-4 text-sm text-slate-500">Loading case details...</p>}
          {engagedCase.isError && <p className="mt-4 error-text">Unable to load case details.</p>}
          {engagedCase.data && (
            <>
              <p className="mt-4 whitespace-pre-line text-slate-700">{engagedCase.data.description}</p>
              {engagedCase.data.files.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No files attached to this case.</p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {engagedCase.data.files.map((file: CaseFile) => (
                    <li key={file.id} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2">
                      <div>
                        <p className="font-medium">{file.originalName}</p>
                        <p className="text-xs text-slate-500">{Math.round(file.sizeBytes / 1024)} KB</p>
                      </div>
                      <button className="button-secondary" type="button" onClick={() => handleDownload(file.id)}>
                        Download
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
};

