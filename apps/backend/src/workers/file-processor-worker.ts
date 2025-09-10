import { fileProcessingQueue, FileProcessingJobData, JOB_TYPES } from '../config/queue';
import { SupabaseService } from '../services/supabase-service';
import Job from '../models/job';
import mongoose from 'mongoose';
import { parseExcelToJSON, ExcelParsingResult } from '../parse';
import { generateEmbeddings } from '../embedding';
import { storeWorkbookInDB } from '../store';

// Connect to MongoDB
async function connectDB() {
  try {
    const mongoUrl = process.env.MONGO_DB_URL || process.env.MONGODB_URI!;
    await mongoose.connect(mongoUrl);
    console.log('✅ Worker connected to MongoDB');
  } catch (error) {
    console.error('❌ Worker MongoDB connection failed:', error);
    process.exit(1);
  }
}

// Job processor
fileProcessingQueue.process(JOB_TYPES.PROCESS_FILE, 1, async (job) => {
  const { jobId, fileName, filePath, fileUrl }: FileProcessingJobData = job.data;
  
  console.log(`🚀 Starting file processing job: ${jobId} - ${fileName}`);
  
  let dbJob: any;
  
  try {
    // Find job in database
    dbJob = await Job.findOne({ jobId });
    if (!dbJob) {
      throw new Error(`Job ${jobId} not found in database`);
    }

    // Update job status
    dbJob.status = 'processing';
    dbJob.startedAt = new Date();
    await dbJob.save();

    // Step 1: Download file from Supabase
    console.log(`📥 Downloading file: ${fileName}`);
    await dbJob.markStepStarted('Download file');
    await dbJob.updateProgress('Downloading file from storage...', 10);
    
    const fileBuffer = await SupabaseService.downloadFile(filePath);
    
    await dbJob.markStepCompleted('Download file');
    await dbJob.updateProgress('File downloaded successfully', 25);
    
    // Step 2: Parse Excel file
    console.log(`📊 Parsing Excel file: ${fileName}`);
    await dbJob.markStepStarted('Parse Excel');
    await dbJob.updateProgress('Parsing Excel data...', 30);
    
    const parseResult: ExcelParsingResult = await parseExcelToJSON(
      fileBuffer,
      fileName,
      (progress) => {
        // Update progress during parsing
        const totalProgress = 25 + (progress * 0.25); // 25% to 50%
        dbJob.updateProgress(`Parsing Excel... ${Math.round(progress)}%`, totalProgress);
      }
    );
    
    if (!parseResult.success || !parseResult.data) {
      throw new Error(`Excel parsing failed: ${parseResult.error}`);
    }
    
    await dbJob.markStepCompleted('Parse Excel');
    await dbJob.updateProgress('Excel parsing completed', 50);
    
    // Step 3: Generate embeddings
    console.log(`🧠 Generating embeddings for: ${fileName}`);
    await dbJob.markStepStarted('Generate embeddings');
    await dbJob.updateProgress('Generating semantic embeddings...', 55);
    
    const embeddingResult = await generateEmbeddings(
      parseResult.data,
      {
        batchSize: 20,
        progressCallback: (progress) => {
          const totalProgress = 50 + (progress * 0.25); // 50% to 75%
          dbJob.updateProgress(`Generating embeddings... ${Math.round(progress)}%`, totalProgress);
        }
      }
    );
    
    if (!embeddingResult.success) {
      throw new Error(`Embedding generation failed: ${embeddingResult.error}`);
    }
    
    await dbJob.markStepCompleted('Generate embeddings');
    await dbJob.updateProgress('Embeddings generated successfully', 75);
    
    // Step 4: Store in database
    console.log(`💾 Storing data in database: ${fileName}`);
    await dbJob.markStepStarted('Store in database');
    await dbJob.updateProgress('Storing processed data...', 80);
    
    const storeResult = await storeWorkbookInDB(
      {
        fileName,
        sheets: parseResult.data.sheets,
        metadata: {
          ...parseResult.data.metadata,
          jobId,
          processedAt: new Date(),
          embeddings: embeddingResult.data,
        }
      },
      {
        progressCallback: (progress) => {
          const totalProgress = 75 + (progress * 0.20); // 75% to 95%
          dbJob.updateProgress(`Storing data... ${Math.round(progress)}%`, totalProgress);
        }
      }
    );
    
    if (!storeResult.success) {
      throw new Error(`Database storage failed: ${storeResult.error}`);
    }
    
    await dbJob.markStepCompleted('Store in database');
    
    // Job completed successfully
    dbJob.status = 'completed';
    dbJob.progress = 100;
    dbJob.currentStep = 'Processing completed successfully';
    dbJob.completedAt = new Date();
    dbJob.result = {
      totalRows: parseResult.data.totalRows || 0,
      processedRows: parseResult.data.totalRows || 0,
      embeddingsGenerated: embeddingResult.data?.embeddings?.length || 0,
      errors: []
    };
    
    await dbJob.save();
    
    console.log(`✅ File processing completed: ${jobId} - ${fileName}`);
    
    return {
      success: true,
      jobId,
      result: dbJob.result
    };
    
  } catch (error) {
    console.error(`❌ File processing failed: ${jobId}`, error);
    
    // Update job status to failed
    if (dbJob) {
      dbJob.status = 'failed';
      dbJob.error = error instanceof Error ? error.message : String(error);
      dbJob.completedAt = new Date();
      await dbJob.save();
    }
    
    throw error;
  }
});

// Job event listeners
fileProcessingQueue.on('completed', (job, result) => {
  console.log(`✅ Job ${job.id} completed:`, result);
});

fileProcessingQueue.on('failed', (job, err) => {
  console.error(`❌ Job ${job.id} failed:`, err.message);
});

fileProcessingQueue.on('stalled', (job) => {
  console.warn(`⚠️  Job ${job.id} stalled and will be re-processed`);
});

// Worker startup
async function startWorker() {
  try {
    await connectDB();
    console.log('🔄 File processing worker started');
    console.log('📋 Listening for jobs...');
    
    // Health check endpoint (for monitoring)
    const port = process.env.WORKER_PORT || 3003;
    const express = require('express');
    const app = express();
    
    app.get('/health', async (req: any, res: any) => {
      try {
        const queueHealth = await import('../config/queue').then(m => m.getQueueHealth());
        res.json({
          status: 'healthy',
          worker: 'file-processor',
          queue: queueHealth,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        res.status(500).json({
          status: 'unhealthy',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });
    
    app.listen(port, () => {
      console.log(`🏥 Worker health check available at http://localhost:${port}/health`);
    });
    
  } catch (error) {
    console.error('❌ Worker startup failed:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('📴 Shutting down worker...');
  await fileProcessingQueue.close();
  await mongoose.connection.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('📴 Shutting down worker...');
  await fileProcessingQueue.close();
  await mongoose.connection.close();
  process.exit(0);
});

// Start the worker
if (require.main === module) {
  startWorker();
}

export { startWorker };