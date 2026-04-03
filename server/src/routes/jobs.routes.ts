import { Router } from 'express';
import { z } from 'zod';
import { createAllJob, createBatchJob, createOneJob, listJobs, loadJob, runJob } from '../services/jobs.service.js';

export const jobsRouter = Router();

jobsRouter.get('/', async (_req, res, next) => {
  try {
    res.json({ jobs: await listJobs() });
  } catch (error) {
    next(error);
  }
});

jobsRouter.get('/:id', async (req, res, next) => {
  try {
    const job = await loadJob(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (error) {
    next(error);
  }
});

jobsRouter.post('/one', async (req, res, next) => {
  try {
    const schema = z.object({ cardId: z.string(), autoRun: z.boolean().optional().default(false) });
    const { cardId, autoRun } = schema.parse(req.body);
    const job = await createOneJob(cardId);
    res.status(201).json(autoRun ? await runJob(job.id) : job);
  } catch (error) {
    next(error);
  }
});

jobsRouter.post('/batch', async (req, res, next) => {
  try {
    const schema = z.object({ batchNumber: z.number().int().min(1), autoRun: z.boolean().optional().default(false) });
    const { batchNumber, autoRun } = schema.parse(req.body);
    const job = await createBatchJob(batchNumber);
    res.status(201).json(autoRun ? await runJob(job.id) : job);
  } catch (error) {
    next(error);
  }
});

jobsRouter.post('/all', async (req, res, next) => {
  try {
    const schema = z.object({ autoRun: z.boolean().optional().default(false) });
    const { autoRun } = schema.parse(req.body);
    const job = await createAllJob();
    res.status(201).json(autoRun ? await runJob(job.id) : job);
  } catch (error) {
    next(error);
  }
});

jobsRouter.post('/:id/run', async (req, res, next) => {
  try {
    res.json(await runJob(req.params.id));
  } catch (error) {
    next(error);
  }
});
