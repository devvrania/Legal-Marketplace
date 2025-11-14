export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    options: {
      statusCode?: number;
      code?: string;
      details?: unknown;
      isOperational?: boolean;
    } = {}
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = options.statusCode ?? 400;
    this.code = options.code ?? 'BAD_REQUEST';
    this.details = options.details;
    this.isOperational = options.isOperational ?? true;
  }
}

export const assertUnreachable = (value: never): never => {
  throw new AppError(`Unexpected value: ${value}`, {
    statusCode: 500,
    code: 'INTERNAL_ERROR'
  });
};


