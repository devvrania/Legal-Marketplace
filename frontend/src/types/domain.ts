export enum Role {
  CLIENT = 'CLIENT',
  LAWYER = 'LAWYER'
}

export enum CaseStatus {
  OPEN = 'OPEN',
  ENGAGED = 'ENGAGED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED'
}

export enum QuoteStatus {
  PROPOSED = 'PROPOSED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED'
}

export interface User {
  id: string;
  email: string;
  role: Role;
  firstName?: string | null;
  lastName?: string | null;
}

export interface CaseSummary {
  id: string;
  title: string;
  category: string;
  description?: string;
  createdAt: string;
  status: CaseStatus;
  engagedQuoteId?: string | null;
  _count?: {
    quotes: number;
  };
}

export interface CaseFile {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface CaseQuote {
  id: string;
  amountCents: number;
  currency: string;
  expectedDays: number;
  note?: string | null;
  status: QuoteStatus;
  createdAt: string;
  lawyer?: {
    firstName?: string | null;
    lastName?: string | null;
  };
}

export interface LawyerQuote {
  id: string;
  amountCents: number;
  currency: string;
  expectedDays: number;
  note?: string | null;
  status: QuoteStatus;
  createdAt: string;
  case: CaseSummary;
}

export interface CaseDetail extends CaseSummary {
  description: string;
  files: CaseFile[];
  quotes: CaseQuote[];
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

