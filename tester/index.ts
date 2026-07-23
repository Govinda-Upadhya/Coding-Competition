import { createClient } from 'redis';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from './db';

// ---------------- CONFIG ----------------
const STREAM = 'testing';
const RESULT_STREAM = 'results';
const GROUP = 'testers';
const CONSUMER = 'testers-1';

// ---------------- REDIS ----------------
const redis = createClient();
await redis.connect();

// ensure group exists
try {
  await redis.xGroupCreate(STREAM, GROUP, '0', { MKSTREAM: true });
} catch (err: any) {
  if (!err.message.includes('BUSYGROUP')) {
    console.error(err);
  }
}

// ---------------- DOCKER EXECUTION ----------------
async function runCodeInDocker(
  code: string,
  language: string,
  input: string,
): Promise<string> {
  const jobId = uuidv4();
  const dir = path.join(process.cwd(), 'tmp', jobId);

  const image = language === 'python' ? 'python:3.11-alpine' : 'node:20-alpine';

  const filename = language === 'python' ? 'code.py' : 'code.js';
  const command = language === 'python' ? 'python3 code.py' : 'node code.js';

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, filename), code);

  return new Promise<string>((resolve) => {
    const child = exec(
      `docker run --rm \
      --memory=128m \
      --cpus=0.5 \
      --network=none \
      -i \
      -v ${dir}:/app \
      -w /app \
      ${image} sh -c "${command}"`,
      { timeout: 3000 },
      (error, stdout, stderr) => {
        fs.rmSync(dir, { recursive: true, force: true });

        if (error) {
          return resolve((stderr || error.message).trim());
        }

        resolve((stdout || 'No output').trim());
      },
    );

    child.stdin?.write(input);
    child.stdin?.end();
  });
}

// ---------------- TESTCASE EXECUTION ----------------
async function executeTestcases(
  code: string,
  language: string,
  testcases: { input: string; expected: string }[],
) {
  const results = [];

  for (let i = 0; i < testcases.length; i++) {
    const tc = testcases[i];

    const output = await runCodeInDocker(code, language, tc.input);

    const cleanedOutput = output.trim().replace(/\r/g, '');
    const cleanedExpected = tc.expected.trim().replace(/\r/g, '');

    const passed = cleanedOutput === cleanedExpected;

    results.push({
      testCase: i + 1,
      input: tc.input,
      expected: tc.expected,
      output: cleanedOutput,
      passed,
    });
  }

  return results;
}

// ---------------- WORKER LOOP ----------------
async function startWorker() {
  console.log('🚀 Executor started...');

  while (true) {
    try {
      const res = await redis.xReadGroup(
        GROUP,
        CONSUMER,
        [{ key: STREAM, id: '>' }],
        { COUNT: 1, BLOCK: 5000 },
      );

      if (!res) continue;

      for (const stream of res) {
        for (const message of stream.messages) {
          const { id, message: data } = message;
          const testingId = data.testingId;

          const dbData = await prisma.evaluateCode.findFirst({
            where: { id: testingId },
          });

          console.log('dbData', dbData);

          if (dbData == null) {
            return;
          }

          const code = dbData.code;
          const language = dbData.language || 'javascript';
          const participantId = dbData.userId;
          const competitionId = dbData.competitionId;

          const testcases = JSON.parse(data.testcases);

          console.log('📥 Job:', testingId);

          const results = await executeTestcases(code, language, testcases);
          console.log(results);

          const allPassed = results.every((r) => r.passed);
          console.log(allPassed);

          console.log('📤 Done:', testingId);

          await prisma.evaluateCode.update({
            where: { id: testingId },
            data: {
              attempts: dbData.attempts + 1,
              passed: allPassed ? true : false,
            },
          });

          // ---------------- LEADERBOARD LOGIC ----------------
          const competition = await prisma.competition.findUnique({
            where: { id: competitionId },
            select: { startTime: true },
          });

          if (competition) {
            const lbKey = `lb:${competitionId}:${participantId}`;

            const existing = await redis.hGetAll(lbKey);

            let roundsSolved = parseInt(existing.roundsSolved || '0');
            let totalAttempts = parseInt(existing.totalAttempts || '0');
            let totalTimeSeconds = parseInt(existing.totalTimeSeconds || '0');
            let rounds = JSON.parse(existing.rounds || '{}');

            const roundId = dbData.roundId;
            const prev = rounds[roundId];

            // increment attempts
            totalAttempts += 1;

            if (allPassed) {
              if (!prev || !prev.passed) {
                roundsSolved += 1;

                const elapsed =
                  (new Date().getTime() - competition.startTime.getTime()) /
                  1000;

                totalTimeSeconds += Math.floor(elapsed);

                rounds[roundId] = {
                  passed: true,
                  attempts: prev?.attempts ? prev.attempts + 1 : 1,
                };
              } else {
                rounds[roundId] = {
                  passed: true,
                  attempts: prev.attempts + 1,
                };
              }
            } else {
              rounds[roundId] = {
                passed: false,
                attempts: prev?.attempts ? prev.attempts + 1 : 1,
              };
            }

            const score =
              roundsSolved * 1_000_000 - totalAttempts * 100 - totalTimeSeconds;

            await redis.hSet(lbKey, {
              roundsSolved: String(roundsSolved),
              totalAttempts: String(totalAttempts),
              totalTimeSeconds: String(totalTimeSeconds),
              rounds: JSON.stringify(rounds),
            });

            await redis.zAdd(`lb:${competitionId}`, {
              score,
              value: participantId,
            });
          }

          // ---------------- RESULT STREAM ----------------
          await redis.xAdd(RESULT_STREAM, '*', {
            executionId: testingId,
            test: 'true',
            participantId,
            competitionId,
            status: allPassed ? 'ACCEPTED' : 'FAILED',
            results: JSON.stringify(results),
          });

          await redis.xAck(STREAM, GROUP, id);
        }
      }
    } catch (err) {
      console.error('Worker error:', err);
    }
  }
}

startWorker();
