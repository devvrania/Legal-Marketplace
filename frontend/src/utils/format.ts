export const formatCurrency = (amountCents: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency
  }).format(amountCents / 100);

export const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(isoDate));

export const statusColor = (status: string) => {
  switch (status) {
    case 'OPEN':
    case 'PROPOSED':
      return '#1d4ed8';
    case 'ENGAGED':
    case 'ACCEPTED':
      return '#0f766e';
    case 'REJECTED':
    case 'CANCELLED':
      return '#b91c1c';
    case 'CLOSED':
      return '#7c3aed';
    default:
      return '#334155';
  }
};


