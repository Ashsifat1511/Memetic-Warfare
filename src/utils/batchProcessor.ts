/**
 * Batch Processor - Processes operations in batches for better performance
 */

export interface BatchJob<T = any, R = any> {
  id: string;
  data: T;
  priority?: number;
  resolve: (result: R) => void;
  reject: (error: Error) => void;
}

export class BatchProcessor<T = any, R = any> {
  private queue: BatchJob<T, R>[] = [];
  private batchSize: number;
  private batchDelay: number;
  private processingTimer: NodeJS.Timeout | null = null;
  private isProcessing = false;

  constructor(
    private processor: (batch: T[]) => Promise<R[]>,
    batchSize: number = 10,
    batchDelayMs: number = 100
  ) {
    this.batchSize = batchSize;
    this.batchDelay = batchDelayMs;
  }

  /**
   * Add item to batch queue
   */
  add(data: T, priority: number = 0): Promise<R> {
    return new Promise((resolve, reject) => {
      const job: BatchJob<T, R> = {
        id: this.generateId(),
        data,
        priority,
        resolve,
        reject,
      };

      this.queue.push(job);
      this.scheduleBatch();
    });
  }

  /**
   * Schedule batch processing
   */
  private scheduleBatch(): void {
    if (this.processingTimer) {
      return;
    }

    // Process immediately if batch is full
    if (this.queue.length >= this.batchSize) {
      this.processBatch();
      return;
    }

    // Otherwise, wait for more items
    this.processingTimer = setTimeout(() => {
      this.processBatch();
    }, this.batchDelay);
  }

  /**
   * Process a batch of items
   */
  private async processBatch(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;
    this.processingTimer = null;

    // Sort by priority
    this.queue.sort((a, b) => (b.priority || 0) - (a.priority || 0));

    // Extract batch
    const batch = this.queue.splice(0, this.batchSize);
    const batchData = batch.map((job) => job.data);

    try {
      // Process batch
      const results = await this.processor(batchData);

      // Resolve jobs
      batch.forEach((job, index) => {
        job.resolve(results[index]);
      });
    } catch (error) {
      // Reject all jobs in batch
      batch.forEach((job) => {
        job.reject(error instanceof Error ? error : new Error('Batch processing failed'));
      });
    } finally {
      this.isProcessing = false;

      // Process next batch if queue not empty
      if (this.queue.length > 0) {
        this.scheduleBatch();
      }
    }
  }

  /**
   * Flush all pending batches immediately
   */
  async flush(): Promise<void> {
    if (this.processingTimer) {
      clearTimeout(this.processingTimer);
      this.processingTimer = null;
    }

    while (this.queue.length > 0 && !this.isProcessing) {
      await this.processBatch();
    }
  }

  /**
   * Get queue statistics
   */
  getStats(): { queueSize: number; isProcessing: boolean } {
    return {
      queueSize: this.queue.length,
      isProcessing: this.isProcessing,
    };
  }

  /**
   * Clear the queue
   */
  clear(): void {
    if (this.processingTimer) {
      clearTimeout(this.processingTimer);
      this.processingTimer = null;
    }

    // Reject all pending jobs
    this.queue.forEach((job) => {
      job.reject(new Error('Queue cleared'));
    });

    this.queue = [];
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Request Animation Frame scheduler for smooth animations
 */
export class RAFScheduler {
  private tasks: Set<() => void> = new Set();
  private rafId: number | null = null;

  /**
   * Schedule a task to run on next animation frame
   */
  schedule(task: () => void): void {
    this.tasks.add(task);

    if (!this.rafId) {
      this.rafId = requestAnimationFrame(() => this.executeTasks());
    }
  }

  /**
   * Execute all scheduled tasks
   */
  private executeTasks(): void {
    const tasks = Array.from(this.tasks);
    this.tasks.clear();
    this.rafId = null;

    tasks.forEach((task) => {
      try {
        task();
      } catch (error) {
        console.error('RAF task error:', error);
      }
    });
  }

  /**
   * Cancel all scheduled tasks
   */
  cancel(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.tasks.clear();
  }
}

/**
 * Idle Callback scheduler for low-priority tasks
 */
export class IdleScheduler {
  private tasks: Array<{ task: () => void; timeout: number }> = [];

  /**
   * Schedule a task to run during idle time
   */
  schedule(task: () => void, timeout: number = 1000): void {
    this.tasks.push({ task, timeout });

    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(
        () => this.executeTask(),
        { timeout }
      );
    } else {
      // Fallback to setTimeout
      setTimeout(() => this.executeTask(), 0);
    }
  }

  /**
   * Execute next idle task
   */
  private executeTask(): void {
    const taskData = this.tasks.shift();
    if (!taskData) return;

    try {
      taskData.task();
    } catch (error) {
      console.error('Idle task error:', error);
    }
  }

  /**
   * Clear all scheduled tasks
   */
  clear(): void {
    this.tasks = [];
  }
}
