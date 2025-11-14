import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useClientCase } from '../../hooks/useClientCases';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';
import { getFileDownloadUrl } from '../../api/files';
import { createCheckoutSession } from '../../api/payments';

export const ClientCaseDetailPage = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useClientCase(caseId ?? null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  if (!caseId) {
    return <p className="error-text">No case id provided.</p>;
  }

  if (isLoading) {
    return <p className="text-sm text-slate-500">Loading case...</p>;
  }

  if (isError || !data) {
    return <p className="error-text">Unable to load case details.</p>;
  }

  const handleDownload = async (fileId: string) => {
    const { url } = await getFileDownloadUrl(fileId);
    window.open(url, '_blank', 'noopener');
  };

  const handleCheckout = async (quoteId: string) => {
    setPaymentError(null);
    try {
      const result = await createCheckoutSession(caseId, quoteId);
      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
      }
    } catch (error) {
      setPaymentError((error as Error).message ?? 'Unable to start payment session.');
    }
  };

  return (
    <section className="space-y-6">
      <button className="button-secondary" type="button" onClick={() => navigate(-1)}>
        Back
      </button>
      <div className="card">
        <div className="flex flex-col gap-2">
          <span className="pill">{formatDate(data.createdAt)}</span>
          <h1 className="text-3xl font-semibold text-slate-900">{data.title}</h1>
          <div className="flex gap-2">
            <StatusBadge status={data.status} />
            <span className="tag">{data.category}</span>
          </div>
          <p className="mt-4 whitespace-pre-line text-slate-700">{data.description}</p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-slate-900">Documents</h2>
        {data.files.length === 0 && (
          <p className="mt-3 text-sm text-slate-500">No files uploaded for this case.</p>
        )}
        {data.files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {data.files.map((file) => (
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
      </div>

      <div className="card">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Quotes ({data.quotes.length})</h2>
        </div>
        {data.quotes.length === 0 && (
          <p className="mt-4 text-sm text-slate-500">
            Lawyers can see anonymized case information. As they respond, their quotes will appear here.
          </p>
        )}
        {data.quotes.length > 0 && (
          <div className="mt-4 space-y-4">
            {data.quotes.map((quote) => (
              <div key={quote.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="text-lg font-semibold text-slate-900">{formatCurrency(quote.amountCents)}</span>
                  <StatusBadge status={quote.status} />
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  Expected timeline: <strong>{quote.expectedDays} day(s)</strong>
                </p>
                {quote.note && <p className="mt-2 text-sm text-slate-600 whitespace-pre-line">“{quote.note}”</p>}
                {quote.status === 'PROPOSED' && data.status === 'OPEN' && (
                  <button className="button-primary mt-4" type="button" onClick={() => handleCheckout(quote.id)}>
                    Accept and pay
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        {paymentError && <p className="mt-3 error-text">{paymentError}</p>}
      </div>
    </section>
  );
};

