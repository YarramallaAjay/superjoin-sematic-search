import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import Job from '../models/job';
import { fileProcessingQueue, JOB_TYPES, FileProcessingJobData } from '../config/queue';

const router = express.Router();

/**
 * POST /api/jobs/create
 * Create a new file processing job
 */
router.post('/create', async (req, res) => {
  try {
    const { fileName, filePath, fileUrl, fileSize, userId } = req.body;

    if (!fileName || !filePath || !fileUrl) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: fileName, filePath, fileUrl'
      });
    }

    // Generate unique job ID
    const jobId = uuidv4();

    // Create job in database
    const job = await Job.createJob({
      jobId,
      userId,
      fileName,
      filePath,
      fileUrl,
      fileSize: fileSize || 0,
      status: 'queued',
      progress: 0,
      currentStep: 'Queued for processing'
    });

    // Add job to processing queue
    const queueJob = await fileProcessingQueue.add(
      JOB_TYPES.PROCESS_FILE,
      {
        jobId,
        fileName,
        filePath,
        fileUrl,
        userId,
        options: {
          batchSize: 20,
          timeout: 10 * 60 * 1000, // 10 minutes
        }
      } as FileProcessingJobData,
      {
        jobId,
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      }
    );

    console.log(`📋 Created job ${jobId} for file: ${fileName}`);

    res.json({
      success: true,
      data: {
        jobId: job.jobId,
        status: job.status,
        progress: job.progress,
        currentStep: job.currentStep,
        fileName: job.fileName,
        createdAt: job.createdAt,
        queueId: queueJob.id
      }
    });

  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create processing job',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

/**
 * GET /api/jobs/:jobId
 * Get job status and progress
 */
router.get('/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findOne({ jobId });
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }

    res.json({
      success: true,
      data: {
        jobId: job.jobId,
        status: job.status,
        progress: job.progress,
        currentStep: job.currentStep,
        steps: job.steps,
        fileName: job.fileName,
        fileSize: job.fileSize,
        result: job.result,
        error: job.error,
        startedAt: job.startedAt,
        completedAt: job.completedAt,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt
      }
    });

  } catch (error) {
    console.error('Error getting job:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get job status',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

/**
 * POST /api/jobs/:jobId/cancel
 * Cancel a processing job
 */
router.post('/:jobId/cancel', async (req, res) => {
  try {
    const { jobId } = req.params;

    // Find job in database
    const job = await Job.findOne({ jobId });
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }

    // Check if job can be cancelled
    if (['completed', 'failed', 'cancelled'].includes(job.status)) {
      return res.status(400).json({
        success: false,
        error: `Job cannot be cancelled. Current status: ${job.status}`
      });
    }

    // Try to cancel job in queue
    try {
      const queueJobs = await fileProcessingQueue.getJobs(['waiting', 'active']);
      const queueJob = queueJobs.find(j => j.data.jobId === jobId);
      
      if (queueJob) {
        await queueJob.remove();
      }
    } catch (queueError) {
      console.warn('Warning: Could not cancel job in queue:', queueError);
    }

    // Update job status in database
    job.status = 'cancelled';
    job.error = 'Job cancelled by user';
    job.completedAt = new Date();
    await job.save();

    console.log(`🚫 Cancelled job ${jobId}`);

    res.json({
      success: true,
      data: {
        jobId: job.jobId,
        status: job.status,
        message: 'Job cancelled successfully'
      }
    });

  } catch (error) {
    console.error('Error cancelling job:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel job',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

/**
 * GET /api/jobs/user/:userId
 * Get all jobs for a user
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 10, offset = 0, status } = req.query;

    const query: any = { userId };
    if (status) {
      query.status = status;
    }

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit as string))
      .skip(parseInt(offset as string));

    const total = await Job.countDocuments(query);

    res.json({
      success: true,
      data: {
        jobs: jobs.map(job => ({
          jobId: job.jobId,
          status: job.status,
          progress: job.progress,
          currentStep: job.currentStep,
          fileName: job.fileName,
          fileSize: job.fileSize,
          error: job.error,
          createdAt: job.createdAt,
          completedAt: job.completedAt
        })),
        pagination: {
          total,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
          hasMore: (parseInt(offset as string) + parseInt(limit as string)) < total
        }
      }
    });

  } catch (error) {
    console.error('Error getting user jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get user jobs',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

/**
 * GET /api/jobs
 * Get all jobs (admin endpoint)
 */
router.get('/', async (req, res) => {
  try {
    const { limit = 20, offset = 0, status } = req.query;

    const query: any = {};
    if (status) {
      query.status = status;
    }

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit as string))
      .skip(parseInt(offset as string));

    const total = await Job.countDocuments(query);

    res.json({
      success: true,
      data: {
        jobs: jobs.map(job => ({
          jobId: job.jobId,
          userId: job.userId,
          status: job.status,
          progress: job.progress,
          currentStep: job.currentStep,
          fileName: job.fileName,
          fileSize: job.fileSize,
          error: job.error,
          createdAt: job.createdAt,
          completedAt: job.completedAt
        })),
        pagination: {
          total,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
          hasMore: (parseInt(offset as string) + parseInt(limit as string)) < total
        }
      }
    });

  } catch (error) {
    console.error('Error getting jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get jobs',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;