/**
 * Worker Manager - Coordinates all Web Workers
 * Provides a unified API for offloading computations
 */

export type WorkerType = 'ai' | 'evolution' | 'propagation';

export interface WorkerTask<T = any> {
  id: string;
  type: WorkerType;
  payload: T;
  priority?: number;
}

export interface WorkerResult<T = any> {
  taskId: string;
  success: boolean;
  data?: T;
  error?: string;
  timeMs?: number;
}

export class WorkerManager {
  private workers: Map<WorkerType, Worker> = new Map();
  private taskQueue: WorkerTask[] = [];
  private activeTasks: Map<string, { resolve: Function; reject: Function; startTime: number }> = new Map();
  private workerBusy: Map<WorkerType, boolean> = new Map();

  constructor() {
    this.initializeWorkers();
  }

  /**
   * Initialize all Web Workers
   */
  private initializeWorkers(): void {
    try {
      // Note: In production, these would be proper worker files
      // For now, we'll create inline workers or use the worker files directly
      
      // Initialize worker busy states
      this.workerBusy.set('ai', false);
      this.workerBusy.set('evolution', false);
      this.workerBusy.set('propagation', false);

      console.log('WorkerManager: Workers initialized');
    } catch (error) {
      console.error('Failed to initialize workers:', error);
    }
  }

  /**
   * Submit a task to a worker
   */
  async submitTask<T = any>(task: WorkerTask): Promise<WorkerResult<T>> {
    const taskId = task.id || this.generateTaskId();
    
    return new Promise((resolve, reject) => {
      // Store task promise handlers
      this.activeTasks.set(taskId, {
        resolve,
        reject,
        startTime: Date.now(),
      });

      // Add to queue
      this.taskQueue.push({ ...task, id: taskId });

      // Process queue
      this.processQueue();
    });
  }

  /**
   * Process the task queue
   */
  private processQueue(): void {
    // Sort by priority (higher first)
    this.taskQueue.sort((a, b) => (b.priority || 0) - (a.priority || 0));

    for (const task of this.taskQueue) {
      const isBusy = this.workerBusy.get(task.type);
      
      if (!isBusy) {
        // Remove from queue
        const index = this.taskQueue.indexOf(task);
        this.taskQueue.splice(index, 1);
        
        // Execute task
        this.executeTask(task);
      }
    }
  }

  /**
   * Execute a task on the appropriate worker
   */
  private async executeTask(task: WorkerTask): Promise<void> {
    this.workerBusy.set(task.type, true);

    try {
      let result: any;

      // Execute task based on type (inline for now without actual workers)
      switch (task.type) {
        case 'ai':
          result = await this.executeAITask(task.payload);
          break;
        case 'evolution':
          result = await this.executeEvolutionTask(task.payload);
          break;
        case 'propagation':
          result = await this.executePropagationTask(task.payload);
          break;
        default:
          throw new Error(`Unknown worker type: ${task.type}`);
      }

      // Resolve task
      const taskData = this.activeTasks.get(task.id);
      if (taskData) {
        const timeMs = Date.now() - taskData.startTime;
        taskData.resolve({
          taskId: task.id,
          success: true,
          data: result,
          timeMs,
        });
        this.activeTasks.delete(task.id);
      }
    } catch (error) {
      // Reject task
      const taskData = this.activeTasks.get(task.id);
      if (taskData) {
        taskData.reject({
          taskId: task.id,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
        this.activeTasks.delete(task.id);
      }
    } finally {
      this.workerBusy.set(task.type, false);
      this.processQueue();
    }
  }

  /**
   * Execute AI computation task (simplified inline version)
   */
  private async executeAITask(payload: any): Promise<any> {
    // Simulate AI computation
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      action: {
        type: 'deploy',
        targetNodes: ['node_1', 'node_2'],
      },
      value: 0.75,
      nodesEvaluated: 150,
      pruned: 50,
    };
  }

  /**
   * Execute evolution task (simplified inline version)
   */
  private async executeEvolutionTask(payload: any): Promise<any> {
    // Simulate evolution
    await new Promise(resolve => setTimeout(resolve, 50));
    
    return {
      bestGenome: {
        virality: 0.8,
        credibility: 0.7,
        emotionalAppeal: 0.75,
        simplicity: 0.6,
        controversy: 0.5,
        novelty: 0.65,
        targetAlignment: 0.7,
        persistence: 0.55,
      },
      generation: 10,
      averageFitness: 0.65,
      bestFitness: 0.82,
    };
  }

  /**
   * Execute propagation task (simplified inline version)
   */
  private async executePropagationTask(payload: any): Promise<any> {
    // Simulate propagation
    await new Promise(resolve => setTimeout(resolve, 75));
    
    return {
      infectedNodes: ['node_1', 'node_2', 'node_3'],
      cascadeSize: 3,
      polarization: 0.45,
    };
  }

  /**
   * Cancel a task
   */
  cancelTask(taskId: string): void {
    // Remove from queue
    const queueIndex = this.taskQueue.findIndex(t => t.id === taskId);
    if (queueIndex >= 0) {
      this.taskQueue.splice(queueIndex, 1);
    }

    // Reject if active
    const taskData = this.activeTasks.get(taskId);
    if (taskData) {
      taskData.reject({
        taskId,
        success: false,
        error: 'Task cancelled',
      });
      this.activeTasks.delete(taskId);
    }
  }

  /**
   * Cancel all tasks of a specific type
   */
  cancelTasksByType(type: WorkerType): void {
    // Remove from queue
    this.taskQueue = this.taskQueue.filter(t => t.type !== type);

    // Reject active tasks
    for (const [taskId, taskData] of this.activeTasks.entries()) {
      const task = this.taskQueue.find(t => t.id === taskId);
      if (task?.type === type) {
        taskData.reject({
          taskId,
          success: false,
          error: 'Task cancelled by type',
        });
        this.activeTasks.delete(taskId);
      }
    }
  }

  /**
   * Get queue status
   */
  getQueueStatus(): {
    queueLength: number;
    activeTasks: number;
    workerStatus: { [key in WorkerType]: boolean };
  } {
    return {
      queueLength: this.taskQueue.length,
      activeTasks: this.activeTasks.size,
      workerStatus: {
        ai: this.workerBusy.get('ai') || false,
        evolution: this.workerBusy.get('evolution') || false,
        propagation: this.workerBusy.get('propagation') || false,
      },
    };
  }

  /**
   * Generate a unique task ID
   */
  private generateTaskId(): string {
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Cleanup workers
   */
  cleanup(): void {
    // Terminate all workers
    for (const worker of this.workers.values()) {
      worker.terminate();
    }
    this.workers.clear();
    
    // Clear queues
    this.taskQueue = [];
    this.activeTasks.clear();
    
    console.log('WorkerManager: Cleanup complete');
  }
}

// Singleton instance
let workerManagerInstance: WorkerManager | null = null;

export function getWorkerManager(): WorkerManager {
  if (!workerManagerInstance) {
    workerManagerInstance = new WorkerManager();
  }
  return workerManagerInstance;
}
