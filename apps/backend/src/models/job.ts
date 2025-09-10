import mongoose, { Document, Schema } from 'mongoose';

export interface IJob extends Document {
  jobId: string;
  userId?: string;
  fileName: string;
  filePath: string;
  fileUrl: string;
  fileSize: number;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  currentStep: string;
  steps: JobStep[];
  result?: {
    totalRows: number;
    processedRows: number;
    embeddingsGenerated: number;
    errors: any[];
  };
  error?: string;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface JobStep {
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
}

const JobStepSchema = new Schema<JobStep>({
  name: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  startedAt: Date,
  completedAt: Date,
  error: String,
});

const JobSchema = new Schema<IJob>({
  jobId: { type: String, required: true, unique: true, index: true },
  userId: String,
  fileName: { type: String, required: true },
  filePath: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileSize: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['queued', 'processing', 'completed', 'failed', 'cancelled'],
    default: 'queued',
    index: true
  },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  currentStep: { type: String, default: 'Queued for processing' },
  steps: [JobStepSchema],
  result: {
    totalRows: Number,
    processedRows: Number,
    embeddingsGenerated: Number,
    errors: [Schema.Types.Mixed],
  },
  error: String,
  startedAt: Date,
  completedAt: Date,
}, {
  timestamps: true,
  collection: 'processing_jobs'
});

// Indexes for performance
JobSchema.index({ status: 1, createdAt: -1 });
JobSchema.index({ userId: 1, createdAt: -1 });

// Static methods
JobSchema.statics.createJob = async function(data: Partial<IJob>) {
  const steps: JobStep[] = [
    { name: 'Download file', status: 'pending', progress: 0 },
    { name: 'Parse Excel', status: 'pending', progress: 0 },
    { name: 'Generate embeddings', status: 'pending', progress: 0 },
    { name: 'Store in database', status: 'pending', progress: 0 },
  ];

  return this.create({
    ...data,
    steps,
    currentStep: 'Queued for processing'
  });
};

JobSchema.methods.updateProgress = async function(step: string, progress: number, stepProgress?: number) {
  this.currentStep = step;
  this.progress = progress;
  this.updatedAt = new Date();

  // Update specific step if provided
  if (stepProgress !== undefined) {
    const stepIndex = this.steps.findIndex((s: JobStep) => s.name.toLowerCase().includes(step.toLowerCase()));
    if (stepIndex !== -1) {
      this.steps[stepIndex].progress = stepProgress;
      this.steps[stepIndex].status = stepProgress === 100 ? 'completed' : 'processing';
      if (stepProgress === 100) {
        this.steps[stepIndex].completedAt = new Date();
      }
    }
  }

  return this.save();
};

JobSchema.methods.markStepStarted = async function(stepName: string) {
  const stepIndex = this.steps.findIndex((s: JobStep) => s.name.toLowerCase().includes(stepName.toLowerCase()));
  if (stepIndex !== -1) {
    this.steps[stepIndex].status = 'processing';
    this.steps[stepIndex].startedAt = new Date();
    return this.save();
  }
};

JobSchema.methods.markStepCompleted = async function(stepName: string) {
  const stepIndex = this.steps.findIndex((s: JobStep) => s.name.toLowerCase().includes(stepName.toLowerCase()));
  if (stepIndex !== -1) {
    this.steps[stepIndex].status = 'completed';
    this.steps[stepIndex].progress = 100;
    this.steps[stepIndex].completedAt = new Date();
    return this.save();
  }
};

JobSchema.methods.markStepFailed = async function(stepName: string, error: string) {
  const stepIndex = this.steps.findIndex((s: JobStep) => s.name.toLowerCase().includes(stepName.toLowerCase()));
  if (stepIndex !== -1) {
    this.steps[stepIndex].status = 'failed';
    this.steps[stepIndex].error = error;
    return this.save();
  }
};

export const Job = mongoose.model<IJob>('Job', JobSchema);
export default Job;