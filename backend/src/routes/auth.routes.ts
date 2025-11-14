import { Router } from 'express';
import {
  login,
  logout,
  me,
  refreshToken,
  signupClient,
  signupLawyer
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';

export const authRouter = Router();

authRouter.post('/signup/client', signupClient);
authRouter.post('/signup/lawyer', signupLawyer);
authRouter.post('/login', login);
authRouter.post('/refresh', refreshToken);
authRouter.post('/logout', logout);
authRouter.get('/me', authenticate(), me);


