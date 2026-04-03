export type InvestmentType = 'Industry' | 'Mining' | 'Agriculture';
export type Continent = 'North America' | 'South America' | 'Africa' | 'Europe' | 'Asia' | 'Australia';

export interface CardDefinition {
  id: string;
  continent: Continent;
  type: InvestmentType;
  value: number;
  code: string;
}

export type JobStatus = 'pending' | 'running' | 'done' | 'failed';

export interface GenerationJob {
  id: string;
  mode: 'one' | 'batch' | 'all';
  cardIds: string[];
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  results: Array<{ cardId: string; outputPath?: string; artworkPath?: string; status: JobStatus; error?: string }>;
}
