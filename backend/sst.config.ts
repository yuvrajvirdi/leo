/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "backend",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "aws",
    };
  },

  async run() {
    const secretS3BucketName = new sst.Secret("S3BucketName");

    // Generate LLM Text Lambda
    new sst.aws.Function("GenerateLlmTxt", {
      runtime: "rust",
      handler: "./generate_llm_txt",
      url: true,
      timeout: "5 minutes",
      memory: "1024 MB",
      environment: {
        SUPABASE_URL: process.env.SUPABASE_URL,
        SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
        SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
        S3_ACCESS_KEY: process.env.S3_ACCESS_KEY,
        S3_SECRET_KEY: process.env.S3_SECRET_KEY,
        S3_ENDPOINT_URL: process.env.S3_ENDPOINT_URL,
        S3_BUCKET_NAME: process.env.S3_BUCKET_NAME,
      },
    });

    // Optimize LLM Text Lambda
    new sst.aws.Function("OptimizeLlmTxt", {
      runtime: "rust",
      handler: "./optimize_llm_txt",
      url: true,
      timeout: "5 minutes",
      memory: "1024 MB",
      environment: {
        SUPABASE_URL: process.env.SUPABASE_URL,
        SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
        SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
        S3_ACCESS_KEY: process.env.S3_ACCESS_KEY,
        S3_SECRET_KEY: process.env.S3_SECRET_KEY,
        S3_ENDPOINT_URL: process.env.S3_ENDPOINT_URL,
        S3_BUCKET_NAME: process.env.S3_BUCKET_NAME,
      },
    });
  },
});
