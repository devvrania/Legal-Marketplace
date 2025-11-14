import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createCase, fetchClientCaseById, fetchClientCases } from '../api/cases';
import { CaseDetail, CaseStatus, CaseSummary, PaginatedResponse } from '../types/domain';

export const CLIENT_CASES_KEY = ['client', 'cases'];

export const useClientCases = (filters: { status?: CaseStatus; page?: number; pageSize?: number }) => {
  return useQuery<PaginatedResponse<CaseSummary>>({
    queryKey: [...CLIENT_CASES_KEY, filters],
    queryFn: () => fetchClientCases(filters)
  });
};

export const useClientCase = (caseId: string | null) => {
  return useQuery<CaseDetail>({
    queryKey: [...CLIENT_CASES_KEY, caseId],
    queryFn: () => fetchClientCaseById(caseId as string),
    enabled: Boolean(caseId)
  });
};

export const useCreateCase = () => {
  const queryClient = useQueryClient();
  return useMutation<CaseDetail, Error, FormData>({
    mutationFn: (payload: FormData) => createCase(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLIENT_CASES_KEY });
    }
  });
};

