import type { Request, Response } from 'express';

import { prisma } from '../../db';
import {
  createCompetitionSchema,
  createRoundSchema,
  createSampleCodeSchema,
  createTestSchema,
} from '../../validations';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3 } from '../../lib';
import { client } from '../../redisconnect';

export const fetchCompetitions = async (req: Request, res: Response) => {
  try {
    // assuming middleware sets req.user
    const userId = req.Id;

    const competitions = await prisma.competition.findMany({
      where: {
        creator: userId,
      },
      orderBy: {
        startTime: 'asc',
      },
    });

    return res.status(200).json({
      success: true,
      data: competitions,
    });
  } catch (error) {
    console.error('Fetch competitions error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch competitions',
    });
  }
};

export const fetchRoundDetails = async (req: Request, res: Response) => {
  try {
    const roundId = req.params.roundId as string;

    // 🔒 Validate input
    if (!roundId) {
      return res.status(400).json({
        success: false,
        message: 'roundId is required',
      });
    }

    // 📦 Fetch round with relations
    const round = await prisma.round.findUnique({
      where: { id: roundId! },
      include: {
        sample: true,
        tests: true,
        competition: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    // ❌ Not found
    if (!round) {
      return res.status(404).json({
        success: false,
        message: 'Round not found',
      });
    }

    // ✅ Response
    return res.status(200).json({
      success: true,
      data: round,
    });
  } catch (error) {
    console.error('Fetch round details error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch round details',
    });
  }
};
export const fetchRounds = async (req: Request, res: Response) => {
  try {
    const competitionId = req.params.competitionId as string;

    // 🔒 Validate input
    if (!competitionId) {
      return res.status(400).json({
        success: false,
        message: 'competitionId is required',
      });
    }

    // 📦 Fetch rounds
    const rounds = await prisma.round.findMany({
      where: {
        competitonId: competitionId, // ✅ fixed typo
      },
    });

    return res.status(200).json({
      success: true,
      data: rounds, // ✅ fixed
    });
  } catch (error) {
    console.error('Fetch rounds error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch rounds',
    });
  }
};
export const createCompetition = async (req: Request, res: Response) => {
  const adminId = req.Id;

  if (!adminId) {
    return res.status(401).json({ msg: 'Unauthorized' });
  }

  const parsed = createCompetitionSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      msg: 'Invalid input',
      errors: parsed.error.flatten(),
    });
  }

  const { title, type, startTime, endTime } = parsed.data;

  try {
    const competition = await prisma.competition.create({
      data: {
        title,
        type,
        startTime,
        endTime,
        creator: adminId,
      },
    });

    return res.status(201).json({
      msg: 'Competition created',
      id: competition.id,
    });
  } catch (error) {
    console.error('Error creating competition:', error);
    return res.status(500).json({ msg: 'Server error' });
  }
};
export const createRound = async (req: Request, res: Response) => {
  const competitionId = req.params.competitionId as string;

  // optional: if admin protected
  const adminId = req.Id;
  if (!adminId) {
    return res.status(401).json({ msg: 'Unauthorized' });
  }
  console.log('inputs', req.body);
  // validate input
  const parsed = createRoundSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      msg: 'Invalid input',
      errors: parsed.error.flatten(),
    });
  }

  const { title, description, pictures, time, sampleCodes, tests } =
    parsed.data;
  console.log('tests', tests);
  try {
    // ✅ check if competition exists
    const competition = await prisma.competition.findUnique({
      where: { id: competitionId },
    });

    if (!competition) {
      return res.status(404).json({ msg: 'Competition not found' });
    }

    // ✅ create round
    const round = await prisma.round.create({
      data: {
        title,
        description,
        pictures,
        time,
        competitonId: competitionId as string, // keep your schema spelling
      },
    });
    //create sample code
    await prisma.$transaction([
      prisma.sampleCode.createMany({
        data: sampleCodes.map((code) => ({
          title: code.title,
          code: code.code,
          roundId: round.id,
        })),
      }),
      prisma.test.createMany({
        data: tests.map((test) => ({
          input: test.input,
          output: test.output,
          roundId: round.id,
        })),
      }),
    ]);

    return res.status(201).json({
      msg: 'Round created successfully',
      id: round.id,
    });
  } catch (error) {
    console.error('Error creating round:', error);
    return res.status(500).json({ msg: 'Server error' });
  }
};
export const updateRoundDetails = async (req: Request, res: Response) => {
  const competitionId = req.params.competitionId as string;
  const roundId = req.params.roundId as string;

  const adminId = req.Id;

  if (!adminId) {
    return res.status(401).json({ msg: 'Unauthorized' });
  }

  // validate input
  const parsed = createRoundSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      msg: 'Invalid input',
      errors: parsed.error.flatten(),
    });
  }

  const { title, description, pictures, time, sampleCodes, tests } =
    parsed.data;

  try {
    // ✅ check competition
    const competition = await prisma.competition.findFirst({
      where: {
        id: competitionId,
        creator: adminId,
      },
    });

    if (!competition) {
      return res.status(404).json({ msg: 'Competition not found' });
    }

    // ✅ check round exists
    const existingRound = await prisma.round.findUnique({
      where: { id: roundId },
    });

    if (!existingRound) {
      return res.status(404).json({ msg: 'Round not found' });
    }

    // 🔥 TRANSACTION (important)
    await prisma.$transaction(async (tx) => {
      // ✅ update round
      await tx.round.update({
        where: { id: roundId },
        data: {
          title,
          description,
          pictures,
          time,
          competitonId: competitionId, // keep your schema spelling
        },
      });

      // ❌ delete old sample codes
      await tx.sampleCode.deleteMany({
        where: { roundId },
      });

      // ❌ delete old tests
      await tx.test.deleteMany({
        where: { roundId },
      });

      // ✅ recreate sample codes
      if (sampleCodes.length > 0) {
        await tx.sampleCode.createMany({
          data: sampleCodes.map((code) => ({
            title: code.title,
            code: code.code,
            roundId,
          })),
        });
      }

      // ✅ recreate tests
      if (tests.length > 0) {
        await tx.test.createMany({
          data: tests.map((test) => ({
            input: test.input,
            output: test.output,
            roundId,
          })),
        });
      }
    });

    return res.status(200).json({
      msg: 'Round updated successfully',
    });
  } catch (error) {
    console.error('Error updating round:', error);
    return res.status(500).json({ msg: 'Server error' });
  }
};
export const deleteCompetition = async (req: Request, res: Response) => {
  const competitionId = req.params.competitionId as string;
  const adminId = req.Id;

  if (!adminId) {
    return res.status(401).json({ msg: 'Unauthorized' });
  }

  try {
    // ✅ check ownership
    const competition = await prisma.competition.findFirst({
      where: {
        id: competitionId,
        creator: adminId,
      },
    });

    if (!competition) {
      return res.status(404).json({ msg: 'Competition not found' });
    }

    // 🔥 delete everything in transaction
    await prisma.$transaction(async (tx) => {
      // get all rounds
      const rounds = await tx.round.findMany({
        where: { competitonId: competitionId },
        select: { id: true },
      });

      const roundIds = rounds.map((r) => r.id);

      // delete tests
      await tx.test.deleteMany({
        where: {
          roundId: { in: roundIds },
        },
      });

      // delete sample codes
      await tx.sampleCode.deleteMany({
        where: {
          roundId: { in: roundIds },
        },
      });

      // delete rounds
      await tx.round.deleteMany({
        where: { competitonId: competitionId },
      });

      // delete competition
      await tx.competition.delete({
        where: { id: competitionId },
      });
    });

    return res.status(200).json({
      msg: 'Competition deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting competition:', error);
    return res.status(500).json({ msg: 'Server error' });
  }
};
export const deleteRound = async (req: Request, res: Response) => {
  const roundId = req.params.roundId as string;
  const adminId = req.Id;

  if (!adminId) {
    return res.status(401).json({ msg: 'Unauthorized' });
  }

  try {
    // ✅ check round + ownership via competition
    const round = await prisma.round.findUnique({
      where: { id: roundId },
      include: {
        competition: true, // 👈 needed to check creator
      },
    });

    if (!round) {
      return res.status(404).json({ msg: 'Round not found' });
    }

    // 🔒 ensure this admin owns the competition
    if (round.competition.creator !== adminId) {
      return res.status(403).json({ msg: 'Forbidden' });
    }

    // 🔥 transaction delete
    await prisma.$transaction(async (tx) => {
      // delete tests
      await tx.test.deleteMany({
        where: { roundId },
      });

      // delete sample codes
      await tx.sampleCode.deleteMany({
        where: { roundId },
      });

      // delete round
      await tx.round.delete({
        where: { id: roundId },
      });
    });

    return res.status(200).json({
      msg: 'Round deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting round:', error);
    return res.status(500).json({ msg: 'Server error' });
  }
};
export const createSampleCode = async (req: Request, res: Response) => {
  const roundId = req.params.roundId as string;

  const adminId = req.Id;
  if (!adminId) {
    return res.status(401).json({ msg: 'Unauthorized' });
  }

  const parsed = createSampleCodeSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      msg: 'Invalid input',
      errors: parsed.error.flatten(),
    });
  }

  const { title, code } = parsed.data;

  try {
    // ✅ check if round exists (and include competition for ownership check)
    const round = await prisma.round.findUnique({
      where: { id: roundId },
      include: {
        competition: true,
      },
    });

    if (!round) {
      return res.status(404).json({ msg: 'Round not found' });
    }

    // 🔐 optional: ensure admin owns the competition
    if (round.competition.creator !== adminId) {
      return res.status(403).json({ msg: 'Not your competition' });
    }

    // ✅ create sample code
    const sample = await prisma.sampleCode.create({
      data: {
        title,
        code,
        roundId,
      },
    });

    return res.status(201).json({
      msg: 'Starter code added',
      id: sample.id,
    });
  } catch (error) {
    console.error('Error creating sample code:', error);
    return res.status(500).json({ msg: 'Server error' });
  }
};
export const createTest = async (req: Request, res: Response) => {
  const roundId = req.params.roundId as string;

  const adminId = req.Id;
  if (!adminId) {
    return res.status(401).json({ msg: 'Unauthorized' });
  }

  const parsed = createTestSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      msg: 'Invalid input',
      errors: parsed.error.flatten(),
    });
  }

  const { input, output } = parsed.data;

  try {
    // ✅ check if round exists + ownership
    const round = await prisma.round.findUnique({
      where: { id: roundId },
      include: {
        competition: true,
      },
    });

    if (!round) {
      return res.status(404).json({ msg: 'Round not found' });
    }

    // 🔐 ensure admin owns this competition
    if (round.competition.creator !== adminId) {
      return res.status(403).json({ msg: 'Not your competition' });
    }

    // ✅ create test case
    const test = await prisma.test.create({
      data: {
        input,
        output,
        roundId,
      },
    });

    return res.status(201).json({
      msg: 'Test case added',
      id: test.id,
    });
  } catch (error) {
    console.error('Error creating test case:', error);
    return res.status(500).json({ msg: 'Server error' });
  }
};
export const signedUrlForPic = async (req: Request, res: Response) => {
  try {
    const { fileName } = req.body;

    // ✅ safer file name (avoid spaces/issues)
    const safeFileName = fileName.replace(/\s+/g, '-');

    const key = `uploads/${Date.now()}-${safeFileName}`;

    // ✅ IMPORTANT: no ContentType (avoids signature mismatch headaches)
    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET!,
      Key: key,
    });

    const uploadUrl = await getSignedUrl(s3, command, {
      expiresIn: 60, // 1 min
    });

    // ✅ public URL (clean)
    const fileUrl = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    res.status(200).json({
      uploadUrl,
      fileUrl,
      key,
    });
  } catch (error) {
    console.error('Presigned URL error:', error);
    res.status(500).json({ message: 'Failed to generate presigned URL' });
  }
};
export const dashboardAnalytics = async (req: Request, res: Response) => {
  try {
    // =========================================
    // COMPETITIONS CREATED BY CURRENT ADMIN
    // =========================================

    const adminCompetitions = await prisma.competition.findMany({
      where: {
        creator: req.Id,
      },
      select: {
        created_at: true,
        endTime: true,
      },
    });

    // =========================================
    // TOTAL COMPETITIONS ON PLATFORM
    // =========================================

    const totalCompetitionCount = await prisma.competition.count();

    // =========================================
    // MONTHLY COMPETITION DATA
    // =========================================

    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    const monthlyMap: Record<string, number> = {};

    // initialize all months
    monthNames.forEach((month) => {
      monthlyMap[month] = 0;
    });

    adminCompetitions.forEach((competition) => {
      const month = monthNames[new Date(competition.created_at).getMonth()];

      monthlyMap[month]++;
    });

    const monthlyCompetitionData = Object.entries(monthlyMap).map(
      ([month, competitions]) => ({
        month,
        competitions,
      }),
    );

    // =========================================
    // WEEKLY PARTICIPATION DATA
    // =========================================

    const participations = await prisma.participatedCompetition.findMany({
      select: {
        startTime: true,
      },
    });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const weeklyMap: Record<string, number> = {
      Mon: 0,
      Tue: 0,
      Wed: 0,
      Thu: 0,
      Fri: 0,
      Sat: 0,
      Sun: 0,
    };

    participations.forEach((participation) => {
      const day = dayNames[new Date(participation.startTime).getDay()];

      weeklyMap[day]++;
    });

    const weeklyParticipationData = Object.entries(weeklyMap).map(
      ([day, users]) => ({
        day,
        users,
      }),
    );

    // =========================================
    // EXTRA STATS
    // =========================================

    const activeCompetitions = adminCompetitions.filter(
      (comp) => new Date(comp.endTime) > new Date(),
    ).length;

    const completedCompetitions = adminCompetitions.filter(
      (comp) => new Date(comp.endTime) < new Date(),
    ).length;

    // =========================================
    // RESPONSE
    // =========================================

    return res.status(200).json({
      success: true,

      adminCompetitionCount: adminCompetitions.length,

      totalCompetitionCount,

      activeCompetitions,

      completedCompetitions,

      monthlyCompetitionData,

      weeklyParticipationData,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
