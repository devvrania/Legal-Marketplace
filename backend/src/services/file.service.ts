import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Prisma, PrismaClient } from '@prisma/client';
import { randomUUID } from 'crypto';
import { env } from '../config/env';
import { prisma } from '../lib/prisma';
import { s3 } from '../lib/s3';
import { AppError } from '../utils/errors';
import { sha256 } from '../utils/hash';

export interface StoredFile {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  storageKey: string;
}

export const uploadCaseFiles = async (
  caseId: string,
  files: Express.Multer.File[],
  db: Prisma.TransactionClient | PrismaClient = prisma
) => {
  if (!files.length) {
    return [];
  }

  const uploads = await Promise.all(
    files.map(async (file) => {
      const checksum = sha256(file.buffer);
      const objectKey = `cases/${caseId}/${randomUUID()}`;
      const putCommand = new PutObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: objectKey,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentDisposition: 'attachment',
        ChecksumSHA256: Buffer.from(checksum, 'hex').toString('base64')
      });
      await s3.send(putCommand);

      return db.caseFile.create({
        data: {
          caseId,
          storageKey: objectKey,
          originalName: file.originalname,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          checksum
        }
      });
    })
  );

  return uploads;
};

export const getSignedCaseFileUrl = async (caseFileId: string, requestingUserId: string) => {
  const caseFile = await prisma.caseFile.findUnique({
    where: { id: caseFileId },
    include: {
      case: {
        include: {
          client: true,
          engagedQuote: {
            include: {
              lawyer: true
            }
          }
        }
      }
    }
  });

  if (!caseFile) {
    throw new AppError('File not found', { statusCode: 404, code: 'FILE_NOT_FOUND' });
  }

  const { case: caseRecord } = caseFile;
  const isClientOwner = caseRecord.clientId === requestingUserId;
  const isEngagedLawyer =
    caseRecord.engagedQuote?.lawyerId && caseRecord.engagedQuote.lawyerId === requestingUserId;

  if (!isClientOwner && !isEngagedLawyer) {
    throw new AppError('Unauthorized to access file', { statusCode: 403, code: 'FORBIDDEN' });
  }

  const url = await getSignedUrl(s3, new GetObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: caseFile.storageKey
  }), { expiresIn: env.AWS_S3_SIGNED_URL_TTL_SECONDS });

  return { url, mimeType: caseFile.mimeType, originalName: caseFile.originalName };
};

export const deleteCaseFiles = async (
  caseId: string,
  db: Prisma.TransactionClient | PrismaClient = prisma
) => {
  const files = await db.caseFile.findMany({ where: { caseId } });
  await Promise.all(
    files.map(async (file: any) => {
      await s3.send(
        new DeleteObjectCommand({
          Bucket: env.AWS_S3_BUCKET,
          Key: file.storageKey
        })
      );
    })
  );
  await db.caseFile.deleteMany({ where: { caseId } });
};

