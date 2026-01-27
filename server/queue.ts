/**
 * نظام الطوابير للمهام الخلفية - منصة محفل
 */

export type JobType = "sms" | "notification" | "email" | "report" | "cleanup" | "webhook";
export type JobStatus = "pending" | "processing" | "completed" | "failed" | "cancelled";

export interface Job {
  id: number;
  type: JobType;
  status: JobStatus;
  payload: string;
  priority: number;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
  scheduledAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
}

export interface AddJobInput {
  type: JobType;
  payload: any;
  priority?: number;
  maxAttempts?: number;
  scheduledAt?: Date;
}

export interface JobResult {
  success: boolean;
  message?: string;
  error?: string;
}

class QueueManager {
  private isProcessing = false;
  private processingInterval: NodeJS.Timeout | null = null;
  private jobs: Job[] = [];
  private jobIdCounter = 1;

  async addJob(input: AddJobInput): Promise<number> {
    const job: Job = {
      id: this.jobIdCounter++,
      type: input.type,
      status: "pending",
      payload: JSON.stringify(input.payload),
      priority: input.priority || 0,
      attempts: 0,
      maxAttempts: input.maxAttempts || 3,
      lastError: null,
      scheduledAt: input.scheduledAt || new Date(),
      startedAt: null,
      completedAt: null,
      createdAt: new Date(),
    };
    this.jobs.push(job);
    console.log(`[Queue] Job ${job.id} added: ${job.type}`);
    if (!this.isProcessing) this.startProcessing();
    return job.id;
  }

  getJobStatus(jobId: number): Job | null {
    return this.jobs.find(j => j.id === jobId) || null;
  }

  cancelJob(jobId: number): boolean {
    const job = this.jobs.find(j => j.id === jobId);
    if (job && job.status === "pending") {
      job.status = "cancelled";
      return true;
    }
    return false;
  }

  startProcessing(): void {
    if (this.isProcessing) return;
    this.isProcessing = true;
    console.log("[Queue] Started processing");
    this.processingInterval = setInterval(() => this.processNextJob(), 5000);
    this.processNextJob();
  }

  stopProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }
    this.isProcessing = false;
    console.log("[Queue] Stopped processing");
  }

  private async processNextJob(): Promise<void> {
    const now = new Date();
    const job = this.jobs
      .filter(j => j.status === "pending" && j.scheduledAt <= now && j.attempts < j.maxAttempts)
      .sort((a, b) => b.priority - a.priority || a.scheduledAt.getTime() - b.scheduledAt.getTime())[0];

    if (!job) return;

    job.status = "processing";
    job.startedAt = new Date();
    job.attempts++;

    try {
      const payload = JSON.parse(job.payload);
      console.log(`[Queue] Processing job ${job.id}: ${job.type}`);
      
      // Simulate processing
      await new Promise(resolve => setTimeout(resolve, 100));
      
      job.status = "completed";
      job.completedAt = new Date();
      console.log(`[Queue] Job ${job.id} completed`);
    } catch (error: any) {
      job.lastError = error.message;
      if (job.attempts >= job.maxAttempts) {
        job.status = "failed";
        console.error(`[Queue] Job ${job.id} failed: ${error.message}`);
      } else {
        job.status = "pending";
        job.scheduledAt = new Date(Date.now() + Math.pow(2, job.attempts) * 1000);
      }
    }
  }

  getStats() {
    return {
      pending: this.jobs.filter(j => j.status === "pending").length,
      processing: this.jobs.filter(j => j.status === "processing").length,
      completed: this.jobs.filter(j => j.status === "completed").length,
      failed: this.jobs.filter(j => j.status === "failed").length,
      total: this.jobs.length,
    };
  }

  cleanup(maxAge: number = 24 * 60 * 60 * 1000): number {
    const cutoff = new Date(Date.now() - maxAge);
    const before = this.jobs.length;
    this.jobs = this.jobs.filter(j =>
      (j.status !== "completed" && j.status !== "cancelled") ||
      (j.completedAt && j.completedAt > cutoff)
    );
    return before - this.jobs.length;
  }
}

export const queue = new QueueManager();

export async function queueSms(phone: string, message: string, priority: number = 0): Promise<number> {
  return queue.addJob({ type: "sms", payload: { phone, message }, priority });
}

export async function queueNotification(userId: number, title: string, message: string, type: string = "info"): Promise<number> {
  return queue.addJob({ type: "notification", payload: { userId, title, message, type } });
}

export async function queueReport(reportType: string, userId: number): Promise<number> {
  return queue.addJob({ type: "report", payload: { reportType, userId }, priority: 0 });
}

queue.startProcessing();
console.log("[Queue] Queue system initialized");
