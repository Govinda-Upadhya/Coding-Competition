import type { Request, Response } from 'express';
import { prisma } from '../../db';
import { client } from '../../redisconnect';
import test from 'node:test';
export const fetchAllCompetitions = async (req: Request, res: Response) => {
  try {
    const competitions = await prisma.competition.findMany({
      orderBy: {
        created_at: 'desc',
      },
    });

    return res.status(200).json({
      success: true,
      data: competitions,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch competitions',
    });
  }
};
export const logoutUser = async (req: Request, res: Response) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // true in prod (HTTPS)
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/', // IMPORTANT: must match how cookie was set
    });

    return res.status(200).json({
      success: true,
      msg: 'Logged out successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      msg: 'Logout failed',
    });
  }
};
export const getParticipatedCompetitions = async (
  req: Request,
  res: Response,
) => {
  const competition = await prisma.participatedCompetition.findMany({
    where: { userId: req.Id },
  });
  return res.json({ competition });
};
export const pariticipateCompetition = async (req: Request, res: Response) => {
  const { competitonId } = req.body;
  const userId = req.Id;

  if (!userId) {
    return res.status(500).json({ msg: 'user not signed in' });
  }
  try {
    const competition = await prisma.competition.findFirst({
      where: { id: competitonId },
    });
    const userEntered = await prisma.participatedCompetition.findFirst({
      where: { userId: userId, competitionId: competitonId },
    });
    if (userEntered) {
      return res.status(200).json({ msg: 'user already entered' });
    }
    if (!competition) {
      return res.status(404).json({ msg: 'cannot find the competition' });
    }
    await prisma.participatedCompetition.create({
      data: {
        title: competition.title,
        type: competition.type,
        startTime: competition.startTime,
        endTime: competition.endTime,
        userId: userId,
        competitionId: competitonId,
      },
    });
    return res.status(200).json({ msg: 'entered the competition' });
  } catch (error) {
    return res.status(505).json({ msg: 'server error' });
  }
};
export const fetchRoundsByCompetitionId = async (
  req: Request,
  res: Response,
) => {
  try {
    const competitionId = req.params.competitionId as string;

    if (!competitionId) {
      return res.status(400).json({
        success: false,
        message: 'Competition ID is required',
      });
    }

    const competition = await prisma.competition.findUnique({
      where: {
        id: competitionId,
      },
      include: {
        rounds: {
          orderBy: {
            created_at: 'asc',
          },
          include: {
            tests: true,
            sample: true,
          },
        },
      },
    });

    if (!competition) {
      return res.status(404).json({
        success: false,
        message: 'Competition not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: competition,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch rounds',
    });
  }
};
export const fetchRoundDetails = async (req: Request, res: Response) => {
  try {
    const roundId = req.params.roundId as string;

    if (!roundId) {
      return res.status(400).json({
        success: false,
        message: 'Round ID is required',
      });
    }

    const round = await prisma.round.findUnique({
      where: {
        id: roundId,
      },
      include: {
        sample: true,
        tests: true, // ⚠️ we will refine this below
      },
    });

    if (!round) {
      return res.status(404).json({
        success: false,
        message: 'Round not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: round,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch round details',
    });
  }
};

export const execute = async (req: Request, res: Response) => {
  const { code, roundId, language } = req.body;
  const participantId = req.Id!;
  console.log('partiocip[antid', participantId);
  try {
    const res = await prisma.executeCode.create({
      data: {
        userId: participantId,
        code: code,
        roundId: roundId,
        language: language,
      },
    });
    await client.xAdd('execution', '*', {
      executionId: res.id,
    });
  } catch (error) {
    console.log(error);
  }
  console.log('code', code);

  return res.status(200).json({ msg: 'executing..' });
};
export const executeIde = async (req: Request, res: Response) => {
  const { code, language } = req.body;
  const participantId = req.Id!;
  console.log('partiocip[antid', participantId);
  try {
    const res = await prisma.executeCodeIde.create({
      data: {
        userId: participantId,
        code: code,
        language: language,
      },
    });
    await client.xAdd('execution', '*', {
      executionId: res.id,
    });
  } catch (error) {
    console.log(error);
  }
  console.log('code', code);

  return res.status(200).json({ msg: 'executing..' });
};
export const evaluate = async (req: Request, res: Response) => {
  const { code, roundId, language, competitionid: competitionId } = req.body;
  const participantId = req.Id!;
  console.log('testing participant', participantId);
  try {
    let res = await prisma.evaluateCode.findFirst({
      where: { userId: participantId, roundId },
    });
    if (!res) {
      res = await prisma.evaluateCode.create({
        data: {
          userId: participantId,
          code: code,
          roundId: roundId,
          passed: false,
          language,
          competitionId,
        },
      });
    }
    if (res?.code !== code || res?.language !== language) {
      await prisma.evaluateCode.update({
        where: { id: res!.id },
        data: { code, language },
      });
    }

    const round = await prisma.round.findFirst({
      where: { id: roundId },
      include: {
        tests: true,
      },
    });
    console.log(round?.tests);
    const tests = round!.tests;
    const formattedTestcases = tests.map((t) => ({
      input: t.input,
      expected: t.output, // 👈 rename happens here
    }));
    await client.xAdd('testing', '*', {
      testingId: res.id,
      testcases: JSON.stringify(formattedTestcases),
    });
  } catch (error) {
    console.log(error);
  }
  console.log('code', code);

  return res.status(200).json({ msg: 'executing..' });
};
