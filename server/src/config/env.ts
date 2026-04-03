import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

const cwd = process.cwd();

export const env = {
  port: Number(process.env.PORT || 8080),
  webOrigin: process.env.WEB_ORIGIN || '*',
  openAiApiKey: process.env.OPENAI_API_KEY || '',
  openAiImageModel: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1',
  outputDir: path.resolve(cwd, process.env.OUTPUT_DIR || './storage/outputs'),
  jobsDir: path.resolve(cwd, process.env.JOBS_DIR || './storage/jobs'),
  assetsDir: path.resolve(cwd, '../assets')
};
