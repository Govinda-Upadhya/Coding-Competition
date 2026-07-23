import { Router } from 'express';
import {
  getUser,
  googleAuth,
  participantSignIn,
  participantSignUp,
  userProfile,
} from '../../controller/participant/participantRegister';
import {
  evaluate,
  execute,
  executeIde,
  fetchAllCompetitions,
  fetchRoundsByCompetitionId,
  getParticipatedCompetitions,
  logoutUser,
  pariticipateCompetition,
} from '../../controller/participant/participantFeatures';
import { fetchRoundDetails } from '../../controller/admin/adminCreates';
import { participantAuth } from '../../auth/participantMiddleware';

export const participantRouter = Router();

participantRouter.post('/signUp', participantSignUp);
participantRouter.post('/signIn', participantSignIn);
participantRouter.get('/user', participantAuth, getUser);
participantRouter.post('/auth/google', googleAuth);
participantRouter.get('/getAllCompetitions', fetchAllCompetitions);
participantRouter.get(
  '/fetchrounds/:competitionId',
  fetchRoundsByCompetitionId,
);
participantRouter.post('/logout', logoutUser);
participantRouter.get('/fetchroundsdetails/:roundId', fetchRoundDetails);
participantRouter.post(
  '/participateCompetition',
  participantAuth,
  pariticipateCompetition,
);
participantRouter.get(
  '/competitionParticipated',
  participantAuth,
  getParticipatedCompetitions,
);
participantRouter.post('/runCode', participantAuth, execute);
participantRouter.post('/runCodeIde', participantAuth, executeIde);
participantRouter.post('/evaluateCode', participantAuth, evaluate);
participantRouter.get('/profile', participantAuth, userProfile);
