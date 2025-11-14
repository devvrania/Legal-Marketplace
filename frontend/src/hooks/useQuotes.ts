import { useQuery } from '@tanstack/react-query';
import { fetchEngagedCase, fetchMyQuotes } from '../api/quotes';
import { CaseDetail, LawyerQuote, PaginatedResponse, QuoteStatus } from '../types/domain';

const QUOTES_KEY = ['lawyer', 'quotes'];

export const useMyQuotes = (filters: { status?: QuoteStatus; page?: number; pageSize?: number }) => {
  return useQuery<PaginatedResponse<LawyerQuote>>({
    queryKey: [...QUOTES_KEY, filters],
    queryFn: () => fetchMyQuotes(filters)
  });
};

export const useEngagedCase = (caseId: string | null, options?: { enabled?: boolean }) => {
  return useQuery<CaseDetail>({
    queryKey: [...QUOTES_KEY, 'engaged', caseId],
    queryFn: () => fetchEngagedCase(caseId as string),
    enabled: Boolean(caseId) && (options?.enabled ?? true)
  });
};

