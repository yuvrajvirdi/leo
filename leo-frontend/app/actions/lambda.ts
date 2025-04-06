'use server';

import { LambdaClient, InvokeCommand, InvocationType } from "@aws-sdk/client-lambda";

// Custom error class for Lambda errors
class LambdaError extends Error {
  constructor(message: string, public type: 'Invoke' | 'Configuration') {
    super(message);
    this.name = 'LambdaError';
  }
}

// Validate required environment variables
if (!process.env.LAMBDA_ENDPOINT_URL) {
  throw new Error("Missing required environment variable: LAMBDA_ENDPOINT_URL");
}

if (!process.env.AWS_ACCESS_KEY || !process.env.AWS_SECRET_KEY) {
  throw new Error("Missing required AWS credentials in environment variables");
}

// Initialize Lambda client
const lambdaClient = new LambdaClient({
  region: "us-east-1",
  endpoint: process.env.LAMBDA_ENDPOINT_URL,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET_KEY,
  },
});

/**
 * Invokes a Lambda function and returns the response
 * 
 * @param functionName - The name or ARN of the Lambda function
 * @param payload - The payload to send to the Lambda function
 * @param invocationType - The invocation type (RequestResponse, Event, or DryRun)
 * @returns Promise with the Lambda response
 * @throws LambdaError if the invocation fails
 */
export async function invokeLambda<TPayload = any, TResponse = any>(
  functionName: string,
  payload: TPayload,
  invocationType: InvocationType = InvocationType.RequestResponse
): Promise<TResponse> {
  try {
    const command = new InvokeCommand({
      FunctionName: functionName,
      Payload: Buffer.from(JSON.stringify(payload)),
      InvocationType: invocationType,
    });

    const response = await lambdaClient.send(command);

    if (response.FunctionError) {
      throw new LambdaError(
        `Lambda function error: ${response.FunctionError}`,
        'Invoke'
      );
    }

    if (!response.Payload) {
      throw new LambdaError(
        'Lambda function returned no payload',
        'Invoke'
      );
    }

    // Convert the payload buffer to string and parse as JSON
    const responsePayload = Buffer.from(response.Payload).toString();
    
    try {
      return JSON.parse(responsePayload) as TResponse;
    } catch (error) {
      throw new LambdaError(
        `Failed to parse Lambda response: ${error}`,
        'Invoke'
      );
    }
  } catch (error) {
    if (error instanceof LambdaError) {
      throw error;
    }
    throw new LambdaError(
      `Failed to invoke Lambda function ${functionName}: ${error}`,
      'Invoke'
    );
  }
}

/**
 * Invokes a Lambda function asynchronously (fire and forget)
 * 
 * @param functionName - The name or ARN of the Lambda function
 * @param payload - The payload to send to the Lambda function
 * @returns Promise<void>
 * @throws LambdaError if the invocation fails
 */
export async function invokeLambdaAsync<TPayload = any>(
  functionName: string,
  payload: TPayload
): Promise<void> {
  await invokeLambda(functionName, payload, InvocationType.Event);
}

// /**
//  * Tests if a Lambda function can be invoked without actually running it
//  * 
//  * @param functionName - The name or ARN of the Lambda function
//  * @param payload - The payload to validate
//  * @returns Promise<boolean>
//  * @throws LambdaError if the validation fails
//  */
// export async function validateLambdaInvocation<TPayload = any>(
//   functionName: string,
//   payload: TPayload
// ): Promise<boolean> {
//   try {
//     await invokeLambda(functionName, payload, InvocationType.DryRun);
//     return true;
//   } catch (error) {
//     return false;
//   }
// }
