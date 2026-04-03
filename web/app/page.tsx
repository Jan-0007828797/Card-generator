import { fetchJson, serverUrl } from '../lib/api';

interface CardDefinition {
  id: string;
  continent: string;
  type: string;
  value: number;
  code: string;
}

interface JobResult {
  cardId: string;
  outputPath?: string;
  status: string;
}

interface Job {
  id: string;
  mode: string;
  status: string;
  results: JobResult[];
  createdAt: string;
}

async function getCards(): Promise<CardDefinition[]> {
  const data = await fetchJson<{ cards: CardDefinition[] }>('/cards');
  return data.cards;
}

async function getJobs(): Promise<Job[]> {
  const data = await fetchJson<{ jobs: Job[] }>('/jobs');
  return data.jobs;
}

async function triggerBatch(formData: FormData): Promise<void> {
  'use server';
  const batchNumber = Number(formData.get('batchNumber') || 1);
  await fetchJson('/jobs/batch', {
    method: 'POST',
    body: JSON.stringify({ batchNumber, autoRun: true })
  });
}

async function triggerAll(): Promise<void> {
  'use server';
  await fetchJson('/jobs/all', {
    method: 'POST',
    body: JSON.stringify({ autoRun: true })
  });
}

export default async function HomePage() {
  const [cards, jobs] = await Promise.all([getCards(), getJobs()]);
  const batchOne = cards.slice(0, 6);
  const latestFinished = jobs.find((job) => job.status === 'done');

  return (
    <main className="container grid" style={{ gap: 24 }}>
      <section className="panel">
        <h1>Kryptopoly Card Generator</h1>
        <p className="small">Admin UI na Vercelu. Generace a render finálních karet běží na Railway worker/serveru.</p>
        <div className="actions">
          <form action={triggerBatch}>
            <input type="hidden" name="batchNumber" value="1" />
            <button className="primary" type="submit">Generate Batch 1</button>
          </form>
          <form action={triggerAll}>
            <button className="secondary" type="submit">Generate All 48</button>
          </form>
        </div>
      </section>

      <section className="panel">
        <h2>Batch 1 preview</h2>
        <div className="grid cards">
          {batchOne.map((card) => (
            <div className="panel" key={card.id}>
              <div className="card-row"><strong>{card.id}</strong><span className="badge">{card.type}</span></div>
              <div className="small">{card.continent}</div>
              <div className="small">{card.value.toLocaleString('en-US')} USD</div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Jobs</h2>
        {jobs.length === 0 ? <p className="small">Zatím žádné joby.</p> : jobs.map((job) => (
          <div className="card-row" key={job.id}>
            <div>
              <strong>{job.id}</strong>
              <div className="small">{job.mode} · {job.status} · {new Date(job.createdAt).toLocaleString()}</div>
            </div>
            <span className="badge">{job.results.filter((x) => x.status === 'done').length}/{job.results.length}</span>
          </div>
        ))}
      </section>

      <section className="panel">
        <h2>Latest finished outputs</h2>
        {!latestFinished ? <p className="small">Po první generaci se tady objeví finální PNG karty.</p> : (
          <div className="preview-grid">
            {latestFinished.results.filter((item) => item.outputPath).map((item) => (
              <div key={item.cardId}>
                <img src={`${serverUrl}/outputs/cards/${item.cardId}.png`} alt={item.cardId} />
                <div className="small">{item.cardId}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
