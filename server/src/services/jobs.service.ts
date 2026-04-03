import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { ensureDir, fileExists } from '../lib/fs.js';
import { renderCard } from '../lib/renderer.js';
import type { GenerationJob } from '../types/index.js';
import { getCard, getBatch, listCards } from './cards.service.js';
import { generateArtwork } from './image.service.js';
import { buildPrompt } from './prompt.service.js';

function makeJobId(): string {
  return `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function jobPath(jobId: string): string {
  return path.join(env.jobsDir, `${jobId}.json`);
}

async function saveJob(job: GenerationJob): Promise<void> {
  await ensureDir(env.jobsDir);
  await fs.writeFile(jobPath(job.id), JSON.stringify(job, null, 2), 'utf8');
}

export async function loadJob(jobId: string): Promise<GenerationJob | null> {
  const file = jobPath(jobId);
  if (!(await fileExists(file))) return null;
  const content = await fs.readFile(file, 'utf8');
  return JSON.parse(content) as GenerationJob;
}

export async function listJobs(): Promise<GenerationJob[]> {
  await ensureDir(env.jobsDir);
  const files = await fs.readdir(env.jobsDir);
  const jobs = await Promise.all(
    files.filter((file) => file.endsWith('.json')).map(async (file) => JSON.parse(await fs.readFile(path.join(env.jobsDir, file), 'utf8')) as GenerationJob)
  );
  return jobs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createOneJob(cardId: string): Promise<GenerationJob> {
  const card = getCard(cardId);
  const now = new Date().toISOString();
  const job: GenerationJob = {
    id: makeJobId(),
    mode: 'one',
    cardIds: [card.id],
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    results: [{ cardId: card.id, status: 'pending' }]
  };
  await saveJob(job);
  return job;
}

export async function createBatchJob(batchNumber: number): Promise<GenerationJob> {
  const cards = getBatch(batchNumber);
  if (!cards.length) throw new Error(`Batch ${batchNumber} is empty.`);
  const now = new Date().toISOString();
  const job: GenerationJob = {
    id: makeJobId(),
    mode: 'batch',
    cardIds: cards.map((card) => card.id),
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    results: cards.map((card) => ({ cardId: card.id, status: 'pending' }))
  };
  await saveJob(job);
  return job;
}

export async function createAllJob(): Promise<GenerationJob> {
  const cards = listCards();
  const now = new Date().toISOString();
  const job: GenerationJob = {
    id: makeJobId(),
    mode: 'all',
    cardIds: cards.map((card) => card.id),
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    results: cards.map((card) => ({ cardId: card.id, status: 'pending' }))
  };
  await saveJob(job);
  return job;
}

export async function runJob(jobId: string): Promise<GenerationJob> {
  const job = await loadJob(jobId);
  if (!job) throw new Error(`Job not found: ${jobId}`);

  job.status = 'running';
  job.updatedAt = new Date().toISOString();
  await saveJob(job);

  for (const result of job.results) {
    const card = getCard(result.cardId);
    try {
      result.status = 'running';
      await saveJob(job);

      const artworkDir = path.join(env.outputDir, 'artwork');
      const cardsDir = path.join(env.outputDir, 'cards');
      await ensureDir(artworkDir);
      await ensureDir(cardsDir);

      const artworkPath = path.join(artworkDir, `${card.id}.png`);
      const finalPath = path.join(cardsDir, `${card.id}.png`);

      const prompt = buildPrompt(card);
      await generateArtwork(prompt, artworkPath);
      await renderCard(card, artworkPath, finalPath);

      result.status = 'done';
      result.artworkPath = artworkPath;
      result.outputPath = finalPath;
      delete result.error;
    } catch (error) {
      result.status = 'failed';
      result.error = error instanceof Error ? error.message : 'Unknown error';
      job.status = 'failed';
    }

    job.updatedAt = new Date().toISOString();
    await saveJob(job);

    if (job.status === 'failed') {
      return job;
    }
  }

  job.status = 'done';
  job.updatedAt = new Date().toISOString();
  await saveJob(job);
  return job;
}
