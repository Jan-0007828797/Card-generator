import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { env } from './config/env.js';
import { cardsRouter } from './routes/cards.routes.js';
import { jobsRouter } from './routes/jobs.routes.js';
import { ensureDir } from './lib/fs.js';

async function bootstrap(): Promise<void> {
  await ensureDir(env.jobsDir);
  await ensureDir(env.outputDir);

  const app = express();
  app.use(cors({ origin: env.webOrigin === '*' ? true : env.webOrigin }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/cards', cardsRouter);
  app.use('/jobs', jobsRouter);
  app.use('/outputs', express.static(path.resolve(env.outputDir)));

  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({ error: message });
  });

  app.listen(env.port, () => {
    console.log(`Kryptopoly card generator server running on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});
