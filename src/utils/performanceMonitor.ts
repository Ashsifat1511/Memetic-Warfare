/**
 * Performance Monitor - Tracks and reports performance metrics
 */

export interface PerformanceMetric {
  name: string;
  duration: number;
  timestamp: number;
  memoryUsed?: number;
}

export interface PerformanceReport {
  totalMetrics: number;
  averageDuration: number;
  slowestOperations: PerformanceMetric[];
  recentMetrics: PerformanceMetric[];
  memoryUsage?: {
    used: number;
    total: number;
    percentage: number;
  };
}

export class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private maxMetrics = 1000;
  private timers: Map<string, number> = new Map();

  /**
   * Start timing an operation
   */
  start(name: string): void {
    this.timers.set(name, performance.now());
  }

  /**
   * End timing and record metric
   */
  end(name: string): void {
    const startTime = this.timers.get(name);
    if (startTime === undefined) {
      console.warn(`No start time found for metric: ${name}`);
      return;
    }

    const duration = performance.now() - startTime;
    const metric: PerformanceMetric = {
      name,
      duration,
      timestamp: Date.now(),
    };

    // Add memory usage if available
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      metric.memoryUsed = memory.usedJSHeapSize;
    }

    this.metrics.push(metric);
    this.timers.delete(name);

    // Trim old metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }
  }

  /**
   * Measure a function execution
   */
  async measure<T>(name: string, fn: () => T | Promise<T>): Promise<T> {
    this.start(name);
    try {
      const result = await fn();
      this.end(name);
      return result;
    } catch (error) {
      this.end(name);
      throw error;
    }
  }

  /**
   * Get performance report
   */
  getReport(): PerformanceReport {
    const totalMetrics = this.metrics.length;
    const averageDuration =
      totalMetrics > 0
        ? this.metrics.reduce((sum, m) => sum + m.duration, 0) / totalMetrics
        : 0;

    // Get slowest operations
    const slowestOperations = [...this.metrics]
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 10);

    // Get recent metrics
    const recentMetrics = this.metrics.slice(-20);

    const report: PerformanceReport = {
      totalMetrics,
      averageDuration,
      slowestOperations,
      recentMetrics,
    };

    // Add memory usage if available
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      report.memoryUsage = {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        percentage: (memory.usedJSHeapSize / memory.totalJSHeapSize) * 100,
      };
    }

    return report;
  }

  /**
   * Get metrics by name
   */
  getMetricsByName(name: string): PerformanceMetric[] {
    return this.metrics.filter((m) => m.name === name);
  }

  /**
   * Get average duration for a specific operation
   */
  getAverageDuration(name: string): number {
    const metrics = this.getMetricsByName(name);
    if (metrics.length === 0) return 0;
    return metrics.reduce((sum, m) => sum + m.duration, 0) / metrics.length;
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = [];
    this.timers.clear();
  }

  /**
   * Log performance report to console
   */
  logReport(): void {
    const report = this.getReport();
    console.group('🔍 Performance Report');
    console.log(`Total Metrics: ${report.totalMetrics}`);
    console.log(`Average Duration: ${report.averageDuration.toFixed(2)}ms`);
    
    if (report.memoryUsage) {
      console.log(
        `Memory Usage: ${(report.memoryUsage.used / 1024 / 1024).toFixed(2)}MB / ${(
          report.memoryUsage.total / 1024 / 1024
        ).toFixed(2)}MB (${report.memoryUsage.percentage.toFixed(1)}%)`
      );
    }

    console.log('\nSlowest Operations:');
    report.slowestOperations.forEach((m, i) => {
      console.log(`${i + 1}. ${m.name}: ${m.duration.toFixed(2)}ms`);
    });

    console.groupEnd();
  }
}

// Singleton instance
let performanceMonitorInstance: PerformanceMonitor | null = null;

export function getPerformanceMonitor(): PerformanceMonitor {
  if (!performanceMonitorInstance) {
    performanceMonitorInstance = new PerformanceMonitor();
  }
  return performanceMonitorInstance;
}
