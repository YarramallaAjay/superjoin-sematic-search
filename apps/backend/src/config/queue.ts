import Bull from 'bull';
import Redis from 'ioredis';

// Redis configuration
const redisConfig = {
  port: parseInt(process.env.REDIS_PORT || '6379'),
  host: process.env.REDIS_HOST || 'localhost',
  password: process.env.REDIS_PASSWORD,
  // For production environments like Railway/Render
  ...(process.env.REDIS_URL && {
    connectionName: 'superjoin-workers',
    retryDelayOnFailover: 100,
  })
};

// Create Redis connection
export const redis = process.env.REDIS_URL 
  ? new Redis(process.env.REDIS_URL)
  : new Redis(redisConfig);

// File processing queue
export const fileProcessingQueue = new Bull('file-processing', {
  redis: redisConfig,
  defaultJobOptions: {
    removeOnComplete: 50,
    removeOnFail: 100,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  },
});

export const JOB_TYPES = {
  PROCESS_FILE: 'process-file',
  PARSE_EXCEL: 'parse-excel',
  GENERATE_EMBEDDINGS: 'generate-embeddings',
  STORE_DATA: 'store-data',
} as const;

export type JobType = typeof JOB_TYPES[keyof typeof JOB_TYPES];

export interface FileProcessingJobData {
  jobId: string;
  fileName: string;
  filePath: string;
  fileUrl: string;
  userId?: string;
  options?: {
    batchSize?: number;
    timeout?: number;
  };
}

// Monitoring and health checks
export async function getQueueHealth() {
  try {
    const waiting = await fileProcessingQueue.getWaiting();
    const active = await fileProcessingQueue.getActive();
    const completed = await fileProcessingQueue.getCompleted();
    const failed = await fileProcessingQueue.getFailed();
    
    return {
      status: 'healthy',
      counts: {
        waiting: waiting.length,
        active: active.length,
        completed: completed.length,
        failed: failed.length,
      },
      redis: await redis.ping() === 'PONG' ? 'connected' : 'disconnected'
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}