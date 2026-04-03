import fs from 'node:fs/promises';
import path from 'node:path';
import OpenAI from 'openai';
import { env } from '../config/env.js';
import { ensureDir } from '../lib/fs.js';

let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!env.openAiApiKey) {
    throw new Error('OPENAI_API_KEY is missing.');
  }
  if (!client) {
    client = new OpenAI({ apiKey: env.openAiApiKey });
  }
  return client;
}

export async function generateArtwork(prompt: string, outputPath: string): Promise<string> {
  await ensureDir(path.dirname(outputPath));

  const openai = getClient();
  const response = await openai.images.generate({
    model: env.openAiImageModel,
    prompt,
    size: '1024x1536'
  });

  const imageBase64 = response.data?.[0]?.b64_json;
  if (!imageBase64) {
    throw new Error('Image API did not return b64_json.');
  }

  const buffer = Buffer.from(imageBase64, 'base64');
  await fs.writeFile(outputPath, buffer);
  return outputPath;
}
