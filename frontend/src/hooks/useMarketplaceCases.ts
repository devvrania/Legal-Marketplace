import { QueryKey, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchMarketplaceCaseDetail, fetchMarketplaceCases } from '../api/cases';
import { submitQuote } from '../api/quotes';
import { CaseSummary, PaginatedResponse } from '../types/domain';

const MARKETPLACE_KEY = ['lawyer', 'marketplace'];

export const useMarketplaceCases = (filters: { category?: string; createdSince?: string; page?: number; pageSize?: number }) => {
  return useQuery<PaginatedResponse<CaseSummary>>({
    queryKey: [...MARKETPLACE_KEY, filters],
    queryFn: () => fetchMarketplaceCases(filters)
  });
};

export const useMarketplaceCase = (caseId: string | null, options?: { enabled?: boolean }) => {
  return useQuery<CaseSummary & { description: string }>({
    queryKey: [...MARKETPLACE_KEY, caseId] as QueryKey,
    queryFn: () => fetchMarketplaceCaseDetail(caseId as string),
    enabled: Boolean(caseId) && (options?.enabled ?? true)
  });
};

export const useSubmitQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ caseId, amountCents, expectedDays, note }: { caseId: string; amountCents: number; expectedDays: number; note?: string }) =>
      submitQuote(caseId, { amountCents, expectedDays, note }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [...MARKETPLACE_KEY, variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['lawyer', 'quotes'] });
    }
  });
};

