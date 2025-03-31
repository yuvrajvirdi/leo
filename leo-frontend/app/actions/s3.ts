'use server';

import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

class S3Error extends Error {
  constructor(message: string, public type: 'GetObject' | 'PutObject') {
    super(message);
    this.name = 'S3Error';
  }
}

if (!process.env.S3_ENDPOINT_URL) {
  throw new Error("Missing required environment variable: S3_ENDPOINT_URL");
}

if (!process.env.S3_ACCESS_KEY || !process.env.S3_SECRET_KEY) {
  throw new Error("Missing required S3 credentials in environment variables");
}

const s3Client = new S3Client({
  region: "us-east-1",
  endpoint: process.env.S3_ENDPOINT_URL,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY,
    secretAccessKey: process.env.S3_SECRET_KEY,
  },
});

/**
 * Gets object from an S3 bucket and returns it as a Buffer
 * 
 * @param bucket - The name of the S3 bucket
 * @param key - The object key/path in the bucket
 * @returns Promise<Buffer> - The object data as a Buffer
 * @throws S3Error if the operation fails
 */
export async function getObject(bucket: string, key: string): Promise<Buffer> {
  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const response = await s3Client.send(command);
    
    if (!response.Body) {
      throw new S3Error(`No body in response for ${key} from bucket ${bucket}`, 'GetObject');
    }

    const chunks: Uint8Array[] = [];
    for await (const chunk of response.Body as any) {
      chunks.push(chunk);
    }
    
    return Buffer.concat(chunks);
  } catch (error) {
    console.error('Error getting object from S3:', error);
    throw new S3Error(
      `Error getting file ${key} from bucket ${bucket}: ${error}`,
      'GetObject'
    );
  }
}

/**
 * Gets object from an S3 bucket and returns it as a string
 * 
 * @param bucket - The name of the S3 bucket
 * @param key - The object key/path in the bucket
 * @returns Promise<string> - The object data as a UTF-8 string
 * @throws S3Error if the operation fails
 */
export async function getObjectAsString(bucket: string, key: string): Promise<string> {
  try {
    const buffer = await getObject(bucket, key);
    return buffer.toString('utf-8');
  } catch (error) {
    if (error instanceof S3Error) {
      throw error;
    }
    throw new S3Error(
      `Error converting bytes to UTF-8 string: ${error}`,
      'GetObject'
    );
  }
}


