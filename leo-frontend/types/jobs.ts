export enum JobStatusType {
  Processing = 'processing',
  Completed = 'completed',
  Failed = 'failed'
}

export enum JobType {
  Scrape = 'scrape',
  LlmOptimize = 'llm_optimize'
}

export interface Job {
  id: string;
  user_id: string;
  job_type: JobType;
  created_at: string;
}

export interface JobStatus {
  job_id: string;
  user_id: string;
  status: JobStatusType;
  error_message?: string;
  created_at: string;
} 