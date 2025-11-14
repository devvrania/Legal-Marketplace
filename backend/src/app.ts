import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import pinoHttp from 'pino-http';
import morgan from 'morgan';
import { env } from './config/env';
import { logger } from './config/logger';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found-handler';
import { authRouter } from './routes/auth.routes';
import { clientCasesRouter } from './routes/client-cases.routes';
import { lawyerMarketplaceRouter } from './routes/lawyer-marketplace.routes';
import { quotesRouter } from './routes/quotes.routes';
import { paymentRouter } from './routes/payments.routes';
import { filesRouter } from './routes/files.routes';
import { healthRouter } from './routes/health.routes';
import { stripeWebhook } from './controllers/payments.controller';
import { authenticate, requireRole } from './middleware/auth';
import { UserRole } from '@prisma/client';
export const app = express();

const corsOrigins = env.WEB_APP_URL ? [env.WEB_APP_URL] : ['http://localhost:4000'];


app.use(
  cors({
    origin: corsOrigins,
    credentials: true
  })
);
app.use(helmet());
app.post('/payments/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res, next) => {
  try {
    await stripeWebhook(req, res);
  } catch (error) {
    next(error);
  }
});
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(morgan('dev'));
app.use(
  pinoHttp({
    logger
  })
);

app.use('/health', healthRouter);
app.use('/auth', authRouter);
app.use('/client/cases', clientCasesRouter, authenticate(), requireRole(UserRole.CLIENT));
app.use('/lawyer/marketplace', lawyerMarketplaceRouter, authenticate(), requireRole(UserRole.LAWYER));
app.use('/quotes', quotesRouter, authenticate(), requireRole(UserRole.CLIENT, UserRole.LAWYER));
app.use('/files', filesRouter, authenticate(), requireRole(UserRole.CLIENT, UserRole.LAWYER));
app.use('/payments', paymentRouter, authenticate(), requireRole(UserRole.CLIENT, UserRole.LAWYER));

app.use(notFoundHandler);
app.use(errorHandler);

