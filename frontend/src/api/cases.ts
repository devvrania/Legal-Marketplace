import { api } from './api-client';
import { CaseDetail, CaseStatus, CaseSummary, PaginatedResponse } from '../types/domain';

export interface CaseFilters {
  status?: CaseStatus;
  page?: number;
  pageSize?: number;
}

export const fetchClientCases = async (filters: CaseFilters = {}) => {
  const response = await api.get<PaginatedResponse<CaseSummary>>('/client/cases', { params: filters });
  return response.data;
};

export const fetchClientCaseById = async (caseId: string) => {
  const response = await api.get<{ case: CaseDetail }>(`/client/cases/${caseId}`);
  return response.data.case;
};

export const createCase = async (payload: FormData) => {
  const response = await api.post<{ case: CaseDetail }>('/client/cases', payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data.case;
};

export interface MarketplaceFilters {
  category?: string;
  createdSince?: string;
  page?: number;
  pageSize?: number;
}

export const fetchMarketplaceCases = async (filters: MarketplaceFilters = {}) => {
  const response = await api.get<PaginatedResponse<CaseSummary>>('/lawyer/marketplace', { params: filters });
  return response.data;
};

export const fetchMarketplaceCaseDetail = async (caseId: string) => {
  const response = await api.get<{ case: CaseSummary & { description: string } }>(`/lawyer/marketplace/${caseId}`);
  return response.data.case;
};

