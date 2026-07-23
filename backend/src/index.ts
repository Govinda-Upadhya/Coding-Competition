import { prisma } from './db';
import { createServer } from 'http';
import { Server } from 'socket.io';
import e from 'express';
import cors from 'cors';
import { type Request, type Response } from 'express';
import { adminRouter } from './routes/admin/adminRoutes';
import cookieParser from 'cookie-parser';
import { participantRouter } from './routes/participant/participantRoutes';
import aiRoutes from './routes/ai';
import { verifyJWT } from './socketauth';
import { connectRedis } from './redisconnect';
import { createClient } from 'redis';

const app = e();
const httpServer = createServer(app);

connectRedis();

const redis = createClient();
await redis.connect();

const RESULT_STREAM = 'results';
const GROUP = 'backend-group';
const CONSUMER = 'backend-1';

try {
  await redis.xGroupCreate(RESULT_STREAM, GROUP, '0', { MKSTREAM: true });
} catch (err: any) {
  if (!err.message.includes('BUSYGROUP')) {
    console.error(err);
  }
}

const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:5173'],
    methods: ['GET', 'POST'],
  },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error('No token'));
  }

  try {
    const payload = verifyJWT(token);
    socket.data.participantId = payload.participantId;
    next();
  } catch (err) {
    next(new Error('Unauthorized'));
  }
});

// ---------------- LEADERBOARD FETCH ----------------
async function getLeaderboard(competitionId: string) {
  const ranked = await redis.zRangeWithScores(`lb:${competitionId}`, 0, 49, {
    REV: true,
  });

  if (ranked.length === 0) return [];

  const pipeline = redis.multi();

  ranked.forEach(({ value }) => {
    pipeline.hGetAll(`lb:${competitionId}:${value}`);
  });

  const details = await pipeline.exec();

  const userIds = ranked.map((r) => r.value);

  const users = await prisma.participant.findMany({
    where: { id: { in: userIds } },
    select: { id: true, username: true, profile: true },
  });

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

  return ranked.map((r, i) => {
    const detail = details?.[i] as any;

    return {
      rank: i + 1,
      userId: r.value,
      username: userMap[r.value]?.username,
      profile: userMap[r.value]?.profile,
      roundsSolved: parseInt(detail?.roundsSolved || '0'),
      totalAttempts: parseInt(detail?.totalAttempts || '0'),
      totalTimeSeconds: parseInt(detail?.totalTimeSeconds || '0'),
    };
  });
}

// ---------------- SOCKET ----------------
io.on('connection', (socket) => {
  const participantId = socket.data.participantId;

  socket.join(participantId);

  console.log(`Participant ${participantId} connected`);

  socket.on('join_competition', async (competitionId: string) => {
    console.log('🔥 join_competition event received', competitionId);
    socket.join(competitionId);
    console.log(
      `Participant ${participantId} joined competition ${competitionId}`,
    );

    // ✅ send leaderboard immediately34
    const leaderboard = await getLeaderboard(competitionId);
    console.log('leaderboard', leaderboard);
    socket.emit('leaderboard', leaderboard);
  });
});

// ---------------- STREAM LISTENER ----------------
async function listenForResults() {
  console.log('👂 Listening for execution results...');

  while (true) {
    try {
      const res = await redis.xReadGroup(
        GROUP,
        CONSUMER,
        [{ key: RESULT_STREAM, id: '>' }],
        { COUNT: 1, BLOCK: 5000 },
      );

      if (!res) continue;

      for (const stream of res) {
        for (const message of stream.messages) {
          const { id, message: data } = message;
          const executionId = data.executionId;
          const test = data.test;

          if (executionId) {
            if (test == 'true') {
              const dbdata = await prisma.evaluateCode.findFirst({
                where: { id: executionId },
              });

              const participantId = dbdata!.userId;
              const competitionId = dbdata!.competitionId;
              console.log('competitioId', competitionId);
              // ✅ FIXED: parse results correctly
              const result = JSON.parse(data.results || '[]');
              const status = data.status;

              io.to(participantId).emit('test-result', {
                executionId,
                result,
                status,
              });

              // ---------------- LEADERBOARD BROADCAST ----------------
              if (competitionId) {
                const leaderboard = await getLeaderboard(competitionId);
                console.log('leaderboard', leaderboard);
                io.to(competitionId).emit('leaderboard', leaderboard);
              }
            } else {
              let dbdata;
              console.log(data);
              if (data.just_execute == 'true') {
                dbdata = await prisma.executeCodeIde.findFirst({
                  where: { id: executionId },
                });
                console.log('data from just execute', dbdata);
              } else {
                dbdata = await prisma.executeCode.findFirst({
                  where: { id: executionId },
                });
                console.log('data from execute', dbdata);
              }

              const participantId = dbdata!.userId;
              const output = dbdata!.output;

              io.to(participantId).emit('execution-result', {
                executionId,
                output,
              });
            }
          } else {
            console.warn('⚠️ Missing executionId in result');
          }

          await redis.xAck(RESULT_STREAM, GROUP, id);
        }
      }
    } catch (err) {
      console.error('❌ Result listener error:', err);
    }
  }
}

app.use(cors({ origin: ['http://localhost:5173'], credentials: true }));
app.use(e.json());
app.use(cookieParser());

app.use('/admin', adminRouter);
app.use('/participant', participantRouter);
app.use('/api/ai', aiRoutes);

httpServer.listen(3000, () => {
  console.log('🚀 Server running on port 3000');
});

// 🔥 Start listener
listenForResults();
