/**
 * Evolution Worker - Offloads genetic algorithm computation to background thread
 * Handles meme evolution without blocking the main thread
 */

import { MemeEvolution, MemeGenome } from '../algorithms/genetic/memeEvolution';
import { GeneticAlgorithmConfig } from '../algorithms/genetic/geneticAlgorithm';

// Message types
export interface EvolutionWorkerMessage {
  type: 'evolve' | 'initialize' | 'getBest' | 'cancel';
  payload?: {
    config?: GeneticAlgorithmConfig;
    selectionType?: 'tournament' | 'roulette' | 'rank';
    crossoverType?: 'single-point' | 'two-point' | 'uniform';
    mutationType?: 'bit-flip' | 'gaussian' | 'swap';
    generations?: number;
    fitnessScores?: { [genomeId: string]: number };
  };
}

export interface EvolutionWorkerResponse {
  type: 'result' | 'error' | 'progress' | 'initialized';
  payload?: {
    bestGenome?: MemeGenome;
    population?: MemeGenome[];
    generation?: number;
    averageFitness?: number;
    bestFitness?: number;
  };
  error?: string;
  progress?: number;
}

// Evolution state
let memeEvolution: MemeEvolution | null = null;
let shouldCancel = false;

/**
 * Handle incoming messages
 */
self.onmessage = async (event: MessageEvent<EvolutionWorkerMessage>) => {
  const { type, payload } = event.data;

  switch (type) {
    case 'initialize':
      handleInitialize(payload?.config);
      break;

    case 'evolve':
      if (!memeEvolution) {
        self.postMessage({
          type: 'error',
          error: 'Evolution not initialized. Call initialize first.',
        } as EvolutionWorkerResponse);
        return;
      }
      await handleEvolve(
        payload?.selectionType || 'tournament',
        payload?.crossoverType || 'two-point',
        payload?.mutationType || 'gaussian',
        payload?.generations || 1
      );
      break;

    case 'getBest':
      handleGetBest();
      break;

    case 'cancel':
      shouldCancel = true;
      break;

    default:
      self.postMessage({
        type: 'error',
        error: `Unknown message type: ${type}`,
      } as EvolutionWorkerResponse);
  }
};

/**
 * Initialize the genetic algorithm
 */
function handleInitialize(config?: GeneticAlgorithmConfig): void {
  const defaultConfig: GeneticAlgorithmConfig = {
    populationSize: 50,
    mutationRate: 0.1,
    crossoverRate: 0.8,
    elitismCount: 5,
    maxGenerations: 100,
  };

  memeEvolution = new MemeEvolution(config || defaultConfig);
  memeEvolution.initializeMemePopulation();

  self.postMessage({
    type: 'initialized',
    payload: {
      population: memeEvolution.getPopulation(),
    },
  } as EvolutionWorkerResponse);
}

/**
 * Evolve memes for specified generations
 */
async function handleEvolve(
  selectionType: 'tournament' | 'roulette' | 'rank',
  crossoverType: 'single-point' | 'two-point' | 'uniform',
  mutationType: 'bit-flip' | 'gaussian' | 'swap',
  generations: number
): Promise<void> {
  if (!memeEvolution) return;

  shouldCancel = false;

  try {
    for (let gen = 0; gen < generations; gen++) {
      // Check for cancellation
      if (shouldCancel) {
        break;
      }

      // Evolve one generation
      const bestGenome = memeEvolution.evolveMemes(
        selectionType,
        crossoverType,
        mutationType
      );

      // Calculate statistics
      const population = memeEvolution.getPopulation();
      const stats = memeEvolution.getStatistics();

      // Report progress
      const progress = ((gen + 1) / generations) * 100;
      self.postMessage({
        type: 'progress',
        progress,
      } as EvolutionWorkerResponse);

      // Send intermediate result every 10 generations or at the end
      if ((gen + 1) % 10 === 0 || gen === generations - 1) {
        self.postMessage({
          type: 'result',
          payload: {
            bestGenome,
            population,
            generation: stats.currentGeneration,
            averageFitness: stats.averageFitness,
            bestFitness: stats.bestFitness,
          },
        } as EvolutionWorkerResponse);
      }

      // Small delay to prevent blocking
      if (gen % 5 === 0) {
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    }
  } catch (error) {
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as EvolutionWorkerResponse);
  }
}

/**
 * Get the best genome from current population
 */
function handleGetBest(): void {
  if (!memeEvolution) {
    self.postMessage({
      type: 'error',
      error: 'Evolution not initialized',
    } as EvolutionWorkerResponse);
    return;
  }

  const bestGenome = memeEvolution.getBestMeme();
  const stats = memeEvolution.getStatistics();

  self.postMessage({
    type: 'result',
    payload: {
      bestGenome,
      generation: stats.currentGeneration,
      bestFitness: stats.bestFitness,
    },
  } as EvolutionWorkerResponse);
}

// Export for TypeScript
export default null;
