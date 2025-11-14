import { api } from './api-client';

export const createCheckoutSession = async (caseId: string, quoteId: string) => {
  const response = await api.post(`/payments/cases/${caseId}/quotes/${quoteId}/checkout-session`, {});
  return response.data as { checkoutUrl: string; sessionId: string };
};


