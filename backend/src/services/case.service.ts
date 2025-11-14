import { CaseStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/errors';
import { uploadCaseFiles } from './file.service';

export const createCase = async (
  clientId: string,
  data: {
    title: string;
    category: string;
    description: string;
  },
  files: Express.Multer.File[]
) => {
  return prisma.$transaction(async (tx: any) => {
    const caseRecord = await tx.case.create({
      data: {
        title: data.title,
        category: data.category,
        description: data.description,
        clientId
      }
    });

    if (files.length) {
      await uploadCaseFiles(caseRecord.id, files, tx);
    }

    const caseWithRelations = await tx.case.findUniqueOrThrow({
      where: { id: caseRecord.id },
      include: {
        files: true,
        client: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    return caseWithRelations;
  });
};

export const getClientCases = async (
  clientId: string,
  options: {
    status?: CaseStatus;
    page: number;
    pageSize: number;
  }
) => {
  const where = {
    clientId,
    ...(options.status ? { status: options.status } : {})
  };

  const [total, cases] = await prisma.$transaction([
    prisma.case.count({ where }),
    prisma.case.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (options.page - 1) * options.pageSize,
      take: options.pageSize,
      include: {
        _count: {
          select: {
            quotes: true
          }
        }
      }
    })
  ]);

  return {
    data: cases,
    pagination: {
      total,
      page: options.page,
      pageSize: options.pageSize,
      totalPages: Math.ceil(total / options.pageSize)
    }
  };
};

export const getClientCaseById = async (clientId: string, caseId: string) => {
  const caseRecord = await prisma.case.findFirst({
    where: {
      id: caseId,
      clientId
    },
    include: {
      files: true,
      quotes: {
        include: {
          lawyer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              jurisdiction: true,
              registrationId: true
            }
          }
        }
      }
    }
  });

  if (!caseRecord) {
    throw new AppError('Case not found', { statusCode: 404, code: 'CASE_NOT_FOUND' });
  }

  return caseRecord;
};

export const getMarketplaceCases = async (options: {
  category?: string;
  createdSince?: Date;
  page: number;
  pageSize: number;
}) => {
  const where = {
    status: CaseStatus.OPEN,
    ...(options.category ? { category: options.category } : {}),
    ...(options.createdSince ? { createdAt: { gte: options.createdSince } } : {})
  };

  const [total, cases] = await prisma.$transaction([
    prisma.case.count({ where }),
    prisma.case.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (options.page - 1) * options.pageSize,
      take: options.pageSize,
      select: {
        id: true,
        title: true,
        category: true,
        createdAt: true,
        description: true,
        _count: {
          select: {
            quotes: true
          }
        }
      }
    })
  ]);

  const anonymizedCases = cases.map((caseRecord: any) => ({
    ...caseRecord,
    description: redactPersonalInfo(caseRecord.description)
  }));

  return {
    data: anonymizedCases,
    pagination: {
      total,
      page: options.page,
      pageSize: options.pageSize,
      totalPages: Math.ceil(total / options.pageSize)
    }
  };
};

const redactPersonalInfo = (text: string) => {
  const emailRegex =
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}/g;
  const phoneRegex = /\+?\d[\d\s.-]{7,}\d/g;
  return text.replace(emailRegex, '[redacted]').replace(phoneRegex, '[redacted]');
};

export const getMarketplaceCaseById = async (caseId: string) => {
  const caseRecord = await prisma.case.findUnique({
    where: { id: caseId },
    select: {
      id: true,
      title: true,
      category: true,
      description: true,
      createdAt: true,
      status: true,
      _count: {
        select: {
          quotes: true
        }
      }
    }
  });

  if (!caseRecord || caseRecord.status !== CaseStatus.OPEN) {
    throw new AppError('Case not available', { statusCode: 404, code: 'CASE_NOT_AVAILABLE' });
  }

  return {
    ...caseRecord,
    description: redactPersonalInfo(caseRecord.description)
  };
};

export const ensureCaseOwnedByClient = async (caseId: string, clientId: string) => {
  const caseRecord = await prisma.case.findUnique({ where: { id: caseId } });
  if (!caseRecord || caseRecord.clientId !== clientId) {
    throw new AppError('Case not found', { statusCode: 404, code: 'CASE_NOT_FOUND' });
  }
  return caseRecord;
};

export const ensureCaseOpenForQuotes = async (caseId: string) => {
  const caseRecord = await prisma.case.findUnique({
    where: { id: caseId },
    include: {
      engagedQuote: true
    }
  });

  if (!caseRecord) {
    throw new AppError('Case not found', { statusCode: 404, code: 'CASE_NOT_FOUND' });
  }

  if (caseRecord.status !== CaseStatus.OPEN) {
    throw new AppError('Case not open for quotes', {
      statusCode: 409,
      code: 'CASE_NOT_OPEN'
    });
  }

  return caseRecord;
};

export const markCaseEngaged = async (caseId: string, quoteId: string) => {
  return prisma.case.update({
    where: { id: caseId },
    data: {
      status: CaseStatus.ENGAGED,
      engagedQuoteId: quoteId
    }
  });
};

export const markCaseClosed = async (caseId: string) => {
  return prisma.case.update({
    where: { id: caseId },
    data: {
      status: CaseStatus.CLOSED
    }
  });
};

export const getCaseForEngagedLawyer = async (caseId: string, lawyerId: string) => {
  const caseRecord = await prisma.case.findUnique({
    where: { id: caseId },
    include: {
      engagedQuote: true,
      files: true,
      client: {
        select: {
          firstName: true,
          lastName: true
        }
      },
      quotes: {
        select: {
          id: true,
          lawyerId: true,
          amountCents: true,
          expectedDays: true,
          note: true,
          status: true
        }
      }
    }
  });

  if (!caseRecord || !caseRecord.engagedQuote) {
    throw new AppError('Case not found', { statusCode: 404, code: 'CASE_NOT_FOUND' });
  }

  if (caseRecord.engagedQuote.lawyerId !== lawyerId) {
    throw new AppError('Access denied', { statusCode: 403, code: 'FORBIDDEN' });
  }

  if (caseRecord.status !== CaseStatus.ENGAGED) {
    throw new AppError('Case not engaged', { statusCode: 409, code: 'CASE_NOT_ENGAGED' });
  }

  return caseRecord;
};

