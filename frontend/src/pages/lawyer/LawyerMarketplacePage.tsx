import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useMarketplaceCase, useMarketplaceCases, useSubmitQuote } from '../../hooks/useMarketplaceCases';
import { Pagination } from '../../components/Pagination';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';
import { CaseSummary } from '../../types/domain';

export const LawyerMarketplacePage = () => {
  const [filters, setFilters] = useState({ category: '', createdSince: '', page: 1, pageSize: 10 });
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const { data, isLoading, isError } = useMarketplaceCases(filters);
  const selectedCaseQuery = useMarketplaceCase(selectedCaseId, { enabled: Boolean(selectedCaseId) });
  const submitQuote = useSubmitQuote();
  const [quoteForm, setQuoteForm] = useState({ amount: '', days: '', note: '' });
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const selectedCase = useMemo< (CaseSummary & { description?: string }) | null>(() => {
    if (!selectedCaseId) return null;
    if (selectedCaseQuery.data) return selectedCaseQuery.data;
    const fallback = data?.data?.find((item: CaseSummary) => item.id === selectedCaseId);
    return fallback ?? null;
  }, [selectedCaseId, data, selectedCaseQuery.data]);

  useEffect(() => {
    setError(null);
    setSuccessMessage(null);
    setQuoteForm({ amount: '', days: '', note: '' });
  }, [selectedCaseId]);

  const handleFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, [event.target.name]: event.target.value, page: 1 }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedCaseId) return;
    setError(null);
    setSuccessMessage(null);
    const amountValue = Number(quoteForm.amount);
    const daysValue = Number(quoteForm.days);
    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      setError('Enter a valid quote amount.');
      return;
    }
    if (!Number.isInteger(daysValue) || daysValue <= 0) {
      setError('Enter a valid expected number of days.');
      return;
    }
    try {
      await submitQuote.mutateAsync({
        caseId: selectedCaseId,
        amountCents: Math.round(amountValue * 100),
        expectedDays: daysValue,
        note: quoteForm.note
      });
      setSuccessMessage('Quote submitted. You can update it any time while the case remains open.');
      setQuoteForm({ amount: '', days: '', note: '' });
    } catch (err) {
      setError((err as Error).message ?? 'Unable to submit quote.');
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Marketplace</h1>
        <p className="text-sm text-slate-500">
          Review anonymized cases. Submit exactly one quote per case. Updating a quote overwrites your previous entry
          until a client accepts another lawyer.
        </p>
      </div>
      <div className="card">
        <div className="grid-two">
          <div className="form-field">
            <label htmlFor="category">Category</label>
            <input id="category" name="category" value={filters.category} onChange={handleFilterChange} />
          </div>
          <div className="form-field">
            <label htmlFor="createdSince">Created since (ISO date)</label>
            <input id="createdSince" name="createdSince" placeholder="2024-01-01" value={filters.createdSince} onChange={handleFilterChange} />
          </div>
        </div>
        {isLoading && <p className="mt-6 text-sm text-slate-500">Loading cases...</p>}
        {isError && <p className="mt-6 error-text">Failed to load marketplace. Try again.</p>}
        {data && data.data.length === 0 && (
          <div className="empty-state">
            <p>No open cases match your filters. Adjust filters or check back soon.</p>
          </div>
        )}
        {data && data.data.length > 0 && (
          <>
            <div className="mt-6 overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Quotes</th>
                    <th>Created</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((caseItem: CaseSummary) => (
                    <tr key={caseItem.id}>
                      <td className="font-medium text-slate-900">{caseItem.title}</td>
                      <td>{caseItem.category}</td>
                      <td>{caseItem._count?.quotes ?? 0}</td>
                      <td>{formatDate(caseItem.createdAt)}</td>
                      <td>
                        <button className="button-secondary" type="button" onClick={() => setSelectedCaseId(caseItem.id)}>
                          View
                        </button>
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

      {selectedCase && (
        <div className="card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-semibold text-slate-900">{selectedCase.title}</h2>
                <StatusBadge status={selectedCase.status} />
              </div>
              <p className="mt-1 text-sm text-slate-500">{formatDate(selectedCase.createdAt)}</p>
            </div>
            <button className="button-secondary" type="button" onClick={() => setSelectedCaseId(null)}>
              Close
            </button>
          </div>
          {selectedCaseQuery.isLoading ? (
            <p className="mt-4 text-sm text-slate-500">Loading case details...</p>
          ) : (
            <p className="mt-4 whitespace-pre-line text-slate-700">
              {selectedCase.description ?? 'No additional description provided.'}
            </p>
          )}
          <form className="mt-6 form-grid" onSubmit={handleSubmit}>
            <div className="grid-two">
              <div className="form-field">
                <label htmlFor="amount">Quote amount (USD)</label>
                <input
                  id="amount"
                  type="number"
                  min={50}
                  step="0.01"
                  required
                  value={quoteForm.amount}
                  onChange={(event) => setQuoteForm((prev) => ({ ...prev, amount: event.target.value }))}
                />
              </div>
              <div className="form-field">
                <label htmlFor="days">Expected days</label>
                <input
                  id="days"
                  type="number"
                  min={1}
                  max={365}
                  required
                  value={quoteForm.days}
                  onChange={(event) => setQuoteForm((prev) => ({ ...prev, days: event.target.value }))}
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="note">Note (optional)</label>
              <textarea
                id="note"
                rows={4}
                placeholder="Share relevant expertise, next steps, or assumptions."
                value={quoteForm.note}
                onChange={(event) => setQuoteForm((prev) => ({ ...prev, note: event.target.value }))}
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            {successMessage && <p className="success-text">{successMessage}</p>}
            <button className="button-primary" type="submit" disabled={submitQuote.isPending}>
              {submitQuote.isPending ? 'Submitting quote...' : 'Submit / update quote'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
};

