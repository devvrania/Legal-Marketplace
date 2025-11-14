import { CaseStatus, QuoteStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/errors';

export const upsertQuote = async (
  caseId: string,
  lawyerId: string,
  data: {
    amountCents: number;
    expectedDays: number;
    note?: string;
  }
) => {
  const caseRecord = await prisma.case.findUnique({
    where: { id: caseId }
  });

  if (!caseRecord || caseRecord.status !== CaseStatus.OPEN) {
    throw new AppError('Case not open for quotes', { statusCode: 409, code: 'CASE_NOT_OPEN' });
  }

  const quote = await prisma.quote.upsert({
    where: {
      caseId_lawyerId: {
        caseId,
        lawyerId
      }
    },
    update: {
      amountCents: data.amountCents,
      expectedDays: data.expectedDays,
      note: data.note,
      status: QuoteStatus.PROPOSED
    },
    create: {
      caseId,
      lawyerId,
      amountCents: data.amountCents,
      expectedDays: data.expectedDays,
      note: data.note
    },
    include: {
      case: {
        select: {
          id: true,
          title: true,
          category: true,
          status: true
        }
      }
    }
  });

  return quote;
};

export const listLawyerQuotes = async (
  lawyerId: string,
  options: {
    status?: QuoteStatus;
    page: number;
    pageSize: number;
  }
) => {
  const where = {
    lawyerId,
    ...(options.status ? { status: options.status } : {})
  };

  const [total, quotes] = await prisma.$transaction([
    prisma.quote.count({ where }),
    prisma.quote.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (options.page - 1) * options.pageSize,
      take: options.pageSize,
      include: {
        case: {
          select: {
            id: true,
            title: true,
            category: true,
            status: true,
            engagedQuoteId: true
          }
        }
      }
    })
  ]);

  return {
    data: quotes,
    pagination: {
      total,
      page: options.page,
      pageSize: options.pageSize,
      totalPages: Math.ceil(total / options.pageSize)
    }
  };
};

export const ensureLawyerCanViewCase = async (caseId: string, lawyerId: string) => {
  const caseRecord = await prisma.case.findUnique({
    where: { id: caseId },
    include: {
      engagedQuote: true
    }
  });

  if (!caseRecord) {
    throw new AppError('Case not found', { statusCode: 404, code: 'CASE_NOT_FOUND' });
  }

  if (
    !caseRecord.engagedQuote ||
    caseRecord.engagedQuote.lawyerId !== lawyerId ||
    caseRecord.status !== CaseStatus.ENGAGED
  ) {
    throw new AppError('Access denied', { statusCode: 403, code: 'FORBIDDEN' });
  }

  return caseRecord;
};


