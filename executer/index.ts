import { createClient } from 'redis';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

import { v4 as uuidv4 } from 'uuid';
import { prisma } from './db';

type Language = 'javascript' | 'python';

const redis = createClient();
await redis.connect();

const STREAM = 'execution';
const GROUP = 'executors';
const CONSUMER = 'worker-1';

// Ensure consumer group exists
try {
  await redis.xGroupCreate(STREAM, GROUP, '0', {
    MKSTREAM: true,
  });
} catch (err: any) {
  if (!err.message.includes('BUSYGROUP')) {
    console.error(err);
  }
}

async function runCodeInDocker(
  code: string,
  language: string,
  input: string = '',
) {
  const jobId = uuidv4();

  const dir = path.join(process.cwd(), 'tmp', jobId);

  fs.mkdirSync(dir, { recursive: true });

  const image = language === 'python' ? 'python:3.11-alpine' : 'node:20-alpine';

  let filename = '';
  let command = '';

  if (language === 'javascript') {
    filename = 'code.js';
    command = 'node code.js < input.txt';
  } else if (language === 'python') {
    filename = 'code.py';
    command = 'python3 code.py < input.txt';
  } else {
    throw new Error('Unsupported language');
  }

  // Write code file
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, code);

  // Write input file
  const inputPath = path.join(dir, 'input.txt');
  fs.writeFileSync(inputPath, input);

  console.log('📄 Code written');
  console.log('📥 Input:', input);

  return new Promise<string>((resolve) => {
    exec(
      `docker run --rm \
      --memory=128m \
      --cpus=0.5 \
      --network=none \
      --pids-limit=64 \
      --cap-drop=ALL \
      -v ${dir}:/app \
      -w /app \
      ${image} sh -c "${command}"`,
      {
        timeout: 3000,
      },
      (error, stdout, stderr) => {
        // Cleanup temp folder
        fs.rmSync(dir, {
          recursive: true,
          force: true,
        });

        if (error) {
          return resolve(stderr || error.message);
        }

        resolve(stdout || 'No output');
      },
    );
  });
}

async function startWorker() {
  console.log('🚀 Executor started...');

  while (true) {
    try {
      const res = await redis.xReadGroup(
        GROUP,
        CONSUMER,
        [{ key: STREAM, id: '>' }],
        {
          COUNT: 1,
          BLOCK: 5000,
        },
      );

      if (!res) continue;

      for (const stream of res) {
        for (const message of stream.messages) {
          const { id, message: data } = message;

          const executionId = data.executionId;

          console.log('📥 Received job:', executionId);

          let dbData = await prisma.executeCode.findUnique({
            where: { id: executionId },
          });

          let justExecute = false;

          if (dbData == null) {
            dbData = await prisma.executeCodeIde.findUnique({
              where: { id: executionId },
            });

            justExecute = true;

            if (dbData == null) {
              console.log('❌ Execution not found');

              // ACK bad message so it doesn't stay pending
              await redis.xAck(STREAM, GROUP, id);

              continue;
            }
          }

          const code = dbData.code;

          const language = (dbData.language as Language) || 'javascript';

          // IMPORTANT
          // Your DB must contain an input field
          const input = dbData.input || '';

          console.log('🌍 Language:', language);

          const output = await runCodeInDocker(code, language, input);

          console.log('📤 Output:', output);

          if (justExecute) {
            await prisma.executeCodeIde.update({
              where: { id: executionId },
              data: {
                status: 'DONE',
                executed: true,
                output,
              },
            });

            await redis.xAdd('results', '*', {
              executionId,
              test: 'false',
              just_execute: 'true',
            });
          } else {
            await prisma.executeCode.update({
              where: { id: executionId },
              data: {
                status: 'DONE',
                executed: true,
                output,
              },
            });

            await redis.xAdd('results', '*', {
              executionId,
              test: 'false',
              just_execute: 'false',
            });
          }

          // ACK message
          await redis.xAck(STREAM, GROUP, id);

          console.log('✅ Job completed');
        }
      }
    } catch (err) {
      console.error('❌ Worker error:', err);
    }
  }
}

startWorker();
