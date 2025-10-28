/**
 * Performance Optimization Utilities - Collection of optimization helpers
 */

import { CacheManager } from './cacheManager';
import { PerformanceMonitor } from './performanceMonitor';

/**
 * Object pool for reducing garbage collection
 */
export class ObjectPool<T> {
  private available: T[] = [];
  private inUse = new Set<T>();
  private factory: () => T;
  private reset: (obj: T) => void;
  private maxSize: number;

  constructor(
    factory: () => T,
    reset: (obj: T) => void = () => {},
    maxSize: number = 100
  ) {
    this.factory = factory;
    this.reset = reset;
    this.maxSize = maxSize;
  }

  /**
   * Acquire an object from the pool
   */
  acquire(): T {
    let obj = this.available.pop();

    if (!obj) {
      obj = this.factory();
    }

    this.inUse.add(obj);
    return obj;
  }

  /**
   * Release an object back to the pool
   */
  release(obj: T): void {
    if (!this.inUse.has(obj)) {
      return;
    }

    this.inUse.delete(obj);
    this.reset(obj);

    if (this.available.length < this.maxSize) {
      this.available.push(obj);
    }
  }

  /**
   * Get pool statistics
   */
  getStats(): { available: number; inUse: number; total: number } {
    return {
      available: this.available.length,
      inUse: this.inUse.size,
      total: this.available.length + this.inUse.size,
    };
  }

  /**
   * Clear the pool
   */
  clear(): void {
    this.available = [];
    this.inUse.clear();
  }
}

/**
 * Spatial hash grid for efficient neighbor queries
 */
export class SpatialHashGrid<T> {
  private cellSize: number;
  private grid: Map<string, T[]> = new Map();

  constructor(cellSize: number = 50) {
    this.cellSize = cellSize;
  }

  /**
   * Insert an item into the grid
   */
  insert(x: number, y: number, item: T): void {
    const key = this.getCellKey(x, y);
    const cell = this.grid.get(key) || [];
    cell.push(item);
    this.grid.set(key, cell);
  }

  /**
   * Query items in a radius
   */
  query(x: number, y: number, radius: number): T[] {
    const results: T[] = [];
    const cellRadius = Math.ceil(radius / this.cellSize);

    const centerCellX = Math.floor(x / this.cellSize);
    const centerCellY = Math.floor(y / this.cellSize);

    for (let dx = -cellRadius; dx <= cellRadius; dx++) {
      for (let dy = -cellRadius; dy <= cellRadius; dy++) {
        const cellX = centerCellX + dx;
        const cellY = centerCellY + dy;
        const key = `${cellX},${cellY}`;
        const cell = this.grid.get(key);

        if (cell) {
          results.push(...cell);
        }
      }
    }

    return results;
  }

  /**
   * Clear the grid
   */
  clear(): void {
    this.grid.clear();
  }

  /**
   * Get cell key for coordinates
   */
  private getCellKey(x: number, y: number): string {
    const cellX = Math.floor(x / this.cellSize);
    const cellY = Math.floor(y / this.cellSize);
    return `${cellX},${cellY}`;
  }
}

/**
 * Lazy loading wrapper
 */
export class LazyLoader<T> {
  private value: T | null = null;
  private loader: () => Promise<T>;
  private loading = false;
  private loadPromise: Promise<T> | null = null;

  constructor(loader: () => Promise<T>) {
    this.loader = loader;
  }

  /**
   * Get the value, loading if necessary
   */
  async get(): Promise<T> {
    if (this.value !== null) {
      return this.value;
    }

    if (this.loading && this.loadPromise) {
      return this.loadPromise;
    }

    this.loading = true;
    this.loadPromise = this.loader();
    this.value = await this.loadPromise;
    this.loading = false;

    return this.value;
  }

  /**
   * Check if loaded
   */
  isLoaded(): boolean {
    return this.value !== null;
  }

  /**
   * Reset the loader
   */
  reset(): void {
    this.value = null;
    this.loading = false;
    this.loadPromise = null;
  }
}

/**
 * FPS Counter
 */
export class FPSCounter {
  private frames: number[] = [];
  private lastTime = performance.now();

  /**
   * Update FPS counter
   */
  update(): number {
    const now = performance.now();
    const delta = now - this.lastTime;
    this.lastTime = now;

    const fps = 1000 / delta;
    this.frames.push(fps);

    // Keep last 60 frames
    if (this.frames.length > 60) {
      this.frames.shift();
    }

    return fps;
  }

  /**
   * Get average FPS
   */
  getAverage(): number {
    if (this.frames.length === 0) return 0;
    const sum = this.frames.reduce((a, b) => a + b, 0);
    return sum / this.frames.length;
  }

  /**
   * Reset counter
   */
  reset(): void {
    this.frames = [];
    this.lastTime = performance.now();
  }
}

/**
 * Optimize network rendering by culling off-screen nodes
 */
export function cullOffScreenNodes<T extends { x?: number; y?: number }>(
  nodes: T[],
  viewport: { x: number; y: number; width: number; height: number },
  margin: number = 100
): T[] {
  return nodes.filter((node) => {
    if (node.x === undefined || node.y === undefined) return true;

    return (
      node.x >= viewport.x - margin &&
      node.x <= viewport.x + viewport.width + margin &&
      node.y >= viewport.y - margin &&
      node.y <= viewport.y + viewport.height + margin
    );
  });
}

/**
 * Adaptive quality manager - adjusts quality based on performance
 */
export class AdaptiveQualityManager {
  private targetFPS = 60;
  private currentQuality = 1.0; // 0.0 to 1.0
  private fpsCounter = new FPSCounter();

  /**
   * Update quality based on current FPS
   */
  update(): number {
    const fps = this.fpsCounter.update();
    const averageFPS = this.fpsCounter.getAverage();

    if (averageFPS < this.targetFPS * 0.8) {
      // Reduce quality if FPS is too low
      this.currentQuality = Math.max(0.3, this.currentQuality - 0.05);
    } else if (averageFPS > this.targetFPS * 0.95) {
      // Increase quality if FPS is good
      this.currentQuality = Math.min(1.0, this.currentQuality + 0.02);
    }

    return this.currentQuality;
  }

  /**
   * Get current quality level
   */
  getQuality(): number {
    return this.currentQuality;
  }

  /**
   * Get quality recommendations
   */
  getRecommendations(): {
    particleCount: number;
    shadowsEnabled: boolean;
    antialiasing: boolean;
  } {
    return {
      particleCount: Math.floor(this.currentQuality * 1000),
      shadowsEnabled: this.currentQuality > 0.7,
      antialiasing: this.currentQuality > 0.5,
    };
  }

  /**
   * Reset quality to maximum
   */
  reset(): void {
    this.currentQuality = 1.0;
    this.fpsCounter.reset();
  }
}
