'use server';

import { createClient } from '@supabase/supabase-js';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { JobStatusType, JobType } from '@/types/jobs';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.S3_REGION!,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY!,
    secretAccessKey: process.env.S3_SECRET_KEY!,
  },
  endpoint: process.env.S3_ENDPOINT_URL,
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME!;

async function saveStatus(
  jobId: string,
  userId: string,
  status: JobStatusType,
  errorMessage?: string
) {
  const { error } = await supabase
    .from('job_status')
    .insert({
      job_id: jobId,
      user_id: userId,
      status,
      error_message: errorMessage,
    });

  if (error) throw new Error(`Failed to save job status: ${error.message}`);
}

async function saveJob(
  jobId: string,
  userId: string,
  jobType: JobType
) {
  const { error } = await supabase
    .from('jobs')
    .insert({
      id: jobId,
      user_id: userId,
      job_type: jobType,
    });

  if (error) throw new Error(`Failed to save job: ${error.message}`);
}

export async function optimizeLlmContent(
  userId: string,
  jobId: string,
  apiKeyId: string,
  objectKey: string,
  llmProvider: string,
  model: string
) {
  try {
    // Save initial processing status
    await saveStatus(jobId, userId, JobStatusType.Processing);

    // Get API key from database
    const { data: apiKey, error: apiKeyError } = await supabase
      .from('api_keys')
      .select('*')
      .eq('id', apiKeyId)
      .single();

    if (apiKeyError || !apiKey) {
      throw new Error(`Failed to retrieve API key: ${apiKeyError?.message}`);
    }

    // Verify API key type matches LLM provider
    if (apiKey.key_type !== llmProvider) {
      throw new Error(`API key type (${apiKey.key_type}) does not match requested LLM provider (${llmProvider})`);
    }

    // Get content from S3
    const response = await s3Client.send(new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: objectKey,
    }));

    const content = await response.Body?.transformToString();
    if (!content) {
      throw new Error('Failed to retrieve content from S3');
    }

    // Call OpenAI API
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey.key}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: 'You are an LLMs.txt optimizer. Your job is to make the content more useful for LLMs to understand...',
          },
          { role: 'user', content },
        ],
      }),
    });

    if (!openaiResponse.ok) {
      const error = await openaiResponse.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const optimizedContent = await openaiResponse.json();

    // Save optimized content to S3
    const optimizedKey = `${userId}/optimized/${jobId}`;
    await s3Client.send(new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: optimizedKey,
      Body: optimizedContent.choices[0].message.content,
    }));

    // Save job record and completed status
    await saveJob(jobId, userId, JobType.LlmOptimize);
    await saveStatus(jobId, userId, JobStatusType.Completed);

    return { jobId, userId, status: 'completed', objectKey: optimizedKey };
  } catch (error: any) {
    console.error('Optimization error:', error);
    await saveStatus(jobId, userId, JobStatusType.Failed, error.message);
    throw error;
  }
}

export async function generateLlmTxt(
  jobId: string,
  userId: string,
  url: string
) {
  try {
    await saveStatus(jobId, userId, JobStatusType.Processing);

    // Scrape website content
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to scrape URL: ${response.statusText}`);
    }
    const content = await response.text();

    // Save scraped content to S3
    const objectKey = `${userId}/scrape/${jobId}`;
    await s3Client.send(new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: objectKey,
      Body: content,
    }));

    // Save job record and completed status
    await saveJob(jobId, userId, JobType.Scrape);
    await saveStatus(jobId, userId, JobStatusType.Completed);

    return { jobId, objectKey };
  } catch (error: any) {
    console.error('Generation error:', error);
    await saveStatus(jobId, userId, JobStatusType.Failed, error.message);
    throw error;
  }
} 