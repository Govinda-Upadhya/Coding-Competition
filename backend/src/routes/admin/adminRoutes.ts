import { Router } from 'express';
import {
  googleAuth,
  adminSignIn,
  adminSignUp,
  getAdmin,
  userProfile,
  logoutAdmin,
} from '../../controller/admin/adminRegister';
import {
  createCompetition,
  createRound,
  createSampleCode,
  createTest,
  dashboardAnalytics,
  deleteCompetition,
  deleteRound,
  fetchCompetitions,
  fetchRoundDetails,
  fetchRounds,
  signedUrlForPic,
  updateRoundDetails,
} from '../../controller/admin/adminCreates';
import { adminAuth } from '../../auth/adminMiddleware';

export const adminRouter = Router();

adminRouter.post('/signUp', adminSignUp);
adminRouter.post('/signIn', adminSignIn);
adminRouter.get('/getAdmin', adminAuth, getAdmin);
adminRouter.post('/auth/google', googleAuth);
adminRouter.post('/createCompetiton', adminAuth, createCompetition);
adminRouter.get('/fetchCompetiton', adminAuth, fetchCompetitions);
adminRouter.post('/getPresignedUrl', adminAuth, signedUrlForPic);
adminRouter.post('/createRound/:competitionId', adminAuth, createRound);
adminRouter.get('/fetchRounds/:competitionId', adminAuth, fetchRounds);
adminRouter.get('/fetchRoundDetails/:roundId', adminAuth, fetchRoundDetails);

adminRouter.put(
  '/:competitionId/updateRoundDetails/:roundId',
  adminAuth,
  updateRoundDetails,
);
adminRouter.delete(
  '/deletCompetition/:competitionId',
  adminAuth,
  deleteCompetition,
);
adminRouter.delete('/round/:roundId/delete', adminAuth, deleteRound);
adminRouter.post('/rounds/:roundId/sample-code', adminAuth, createSampleCode);
adminRouter.post('/rounds/:roundId/tests', adminAuth, createTest);
adminRouter.get('/dashboardAnalytics', adminAuth, dashboardAnalytics);
adminRouter.get('/profile', adminAuth, userProfile);
adminRouter.post('/logout', adminAuth, logoutAdmin);
