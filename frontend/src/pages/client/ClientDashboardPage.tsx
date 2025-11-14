import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useClientCases } from '../../hooks/useClientCases';
import { CaseStatus } from '../../types/domain';
import { Pagination } from '../../components/Pagination';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';

export const ClientDashboardPage = () => {
  const [status, setStatus] = useState<CaseStatus | undefined>(undefined);
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useClientCases({ status, page, pageSize: 10 });

  const handleStatusChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value as CaseStatus | 'ALL';
    setStatus(value === 'ALL' ? undefined : value);
    setPage(1);
  };

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My cases</h1>
          <p className="text-sm text-slate-500">Track status, quotes, and take next steps.</p>
        </div>
        <Link to="/client/cases/new" className="button-primary">
          Create case
        </Link>
      </div>
      <div className="card mt-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="form-field">
            <label htmlFor="status">Status</label>
            <select id="status" value={status ?? 'ALL'} onChange={handleStatusChange}>
              <option value="ALL">All</option>
              <option value={CaseStatus.OPEN}>Open</option>
              <option value={CaseStatus.ENGAGED}>Engaged</option>
              <option value={CaseStatus.CLOSED}>Closed</option>
              <option value={CaseStatus.CANCELLED}>Cancelled</option>
            </select>
          </div>
        </div>

        {isLoading && <p className="mt-6 text-sm text-slate-500">Loading cases...</p>}
        {isError && <p className="mt-6 error-text">Unable to load cases. Please retry.</p>}

        {data && data.data.length === 0 && (
          <div className="empty-state">
            <p>No cases yet. Start by creating your first legal case.</p>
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
                    <th>Status</th>
                    <th>Quotes</th>
                    <th>Created</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((caseItem) => (
                    <tr key={caseItem.id}>
                      <td className="font-medium text-slate-900">{caseItem.title}</td>
                      <td>{caseItem.category}</td>
                      <td>
                        <StatusBadge status={caseItem.status} />
                      </td>
                      <td>{caseItem._count?.quotes ?? 0}</td>
                      <td>{formatDate(caseItem.createdAt)}</td>
                      <td>
                        <Link className="button-secondary" to={`/client/cases/${caseItem.id}`}>
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </section>
  );
};


