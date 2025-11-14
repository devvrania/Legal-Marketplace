import { api } from './api-client';
import { CaseDetail, LawyerQuote, PaginatedResponse, QuoteStatus } from '../types/domain';

export const submitQuote = async (caseId: string, payload: { amountCents: number; expectedDays: number; note?: string }) => {
  const response = await api.post(`/quotes/cases/${caseId}`, payload);
  return response.data.quote as LawyerQuote;
};

export const fetchMyQuotes = async (filters: { status?: QuoteStatus; page?: number; pageSize?: number }) => {
  const response = await api.get<PaginatedResponse<LawyerQuote>>('/quotes/my', { params: filters });
  return response.data;
};

export const fetchEngagedCase = async (caseId: string) => {
  const response = await api.get<{ case: CaseDetail }>(`/quotes/cases/${caseId}/engaged`);
  return response.data.case;
};

