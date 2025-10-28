/**
 * Meme Evolution Implementation
 * Specialized genetic algorithm for evolving memes
 */

import {
  Chromosome,
  GeneticAlgorithm,
  GeneticAlgorithmConfig,
  SelectionMethod,
  CrossoverMethod,
  MutationMethod,
} from './geneticAlgorithm';

/**
 * Meme chromosome structure:
 * genes[0] = virality (0-1): How easily the meme spreads
 * genes[1] = credibility (0-1): How believable the meme is
 * genes[2] = emotional_appeal (0-1): Emotional impact
 * genes[3] = simplicity (0-1): How easy to understand
 * genes[4] = controversy (0-1): How provocative
 * genes[5] = novelty (0-1): How new/unique
 * genes[6] = target_alignment (-1 to 1): Target demographic alignment
 * genes[7] = persistence (0-1): How long it stays relevant
 */

export interface MemeGenome {
  virality: number;
  credibility: number;
  emotionalAppeal: number;
  simplicity: number;
  controversy: number;
  novelty: number;
  targetAlignment: number;
  persistence: number;
}

export interface MemeMetrics {
  spreadRate: number; // How fast it's spreading
  adoptionRate: number; // % of exposed nodes that adopt
  survivalRate: number; // % that maintain belief over time
  conversionSuccess: number; // % of opposed nodes that flip
}

export class MemeEvolution {
  private geneticAlgorithm: GeneticAlgorithm;
  private networkState: any; // Will be replaced with actual network state type
  private generationHistory: MemeGenome[];

  constructor(config: GeneticAlgorithmConfig) {
    this.geneticAlgorithm = new GeneticAlgorithm(
      config,
      this.calculateMemeFitness.bind(this)
    );
    this.generationHistory = [];
  }

  /**
   * Initialize meme population with random genomes
   */
  initializeMemePopulation(): void {
    // 8 genes for meme characteristics
    // Most genes are [0, 1], targetAlignment is [-1, 1]
    this.geneticAlgorithm.initializePopulation(8, 0, 1);
    
    // Adjust targetAlignment to [-1, 1] range
    const population = this.geneticAlgorithm.getPopulation();
    population.forEach((chromosome) => {
      chromosome.genes[6] = chromosome.genes[6] * 2 - 1; // Convert [0,1] to [-1,1]
    });
  }

  /**
   * Convert chromosome to MemeGenome
   */
  chromosomeToMemeGenome(chromosome: Chromosome): MemeGenome {
    return {
      virality: chromosome.genes[0],
      credibility: chromosome.genes[1],
      emotionalAppeal: chromosome.genes[2],
      simplicity: chromosome.genes[3],
      controversy: chromosome.genes[4],
      novelty: chromosome.genes[5],
      targetAlignment: chromosome.genes[6],
      persistence: chromosome.genes[7],
    };
  }

  /**
   * Convert MemeGenome to chromosome
   */
  memeGenomeToChromosome(genome: MemeGenome, generation: number = 0): Chromosome {
    return {
      genes: [
        genome.virality,
        genome.credibility,
        genome.emotionalAppeal,
        genome.simplicity,
        genome.controversy,
        genome.novelty,
        genome.targetAlignment,
        genome.persistence,
      ],
      fitness: 0,
      generation,
    };
  }

  /**
   * Calculate fitness for a meme chromosome
   * Higher fitness = more successful meme
   */
  private calculateMemeFitness(chromosome: Chromosome): number {
    const genome = this.chromosomeToMemeGenome(chromosome);
    
    // Base fitness from genome characteristics
    let fitness = 0;
    
    // Virality contribution (30%)
    fitness += genome.virality * 0.3;
    
    // Emotional appeal + simplicity (25%)
    // Simple, emotional memes spread better
    fitness += (genome.emotionalAppeal * genome.simplicity) * 0.25;
    
    // Credibility vs. controversy trade-off (20%)
    // Both can be effective but in different ways
    const credibilityScore = genome.credibility * (1 - genome.controversy * 0.5);
    const controversyScore = genome.controversy * (1 - genome.credibility * 0.3);
    fitness += Math.max(credibilityScore, controversyScore) * 0.2;
    
    // Novelty (15%)
    // New memes get attention
    fitness += genome.novelty * 0.15;
    
    // Persistence (10%)
    // Staying power matters
    fitness += genome.persistence * 0.1;
    
    // If we have network state, calculate actual performance metrics
    if (this.networkState) {
      const metrics = this.simulateMemeSpread(genome);
      
      // Adjust fitness based on actual performance
      fitness = fitness * 0.4 + (
        metrics.spreadRate * 0.2 +
        metrics.adoptionRate * 0.2 +
        metrics.survivalRate * 0.1 +
        metrics.conversionSuccess * 0.1
      );
    }
    
    return Math.max(0, Math.min(1, fitness));
  }

  /**
   * Simulate meme spread through network (placeholder)
   * In actual implementation, this would use BayesianNetwork
   */
  private simulateMemeSpread(genome: MemeGenome): MemeMetrics {
    // Simplified simulation
    // In real implementation, this would run belief propagation
    
    const baseSpread = genome.virality * genome.simplicity;
    const baseAdoption = genome.emotionalAppeal * genome.credibility;
    const baseSurvival = genome.persistence * (1 - genome.controversy * 0.3);
    const baseConversion = genome.controversy * genome.emotionalAppeal * (1 - genome.credibility * 0.2);
    
    return {
      spreadRate: Math.random() * baseSpread,
      adoptionRate: Math.random() * baseAdoption,
      survivalRate: Math.random() * baseSurvival,
      conversionSuccess: Math.random() * baseConversion,
    };
  }

  /**
   * Evolve memes for one generation
   */
  evolveMemes(
    selectionMethod: SelectionMethod = 'tournament',
    crossoverMethod: CrossoverMethod = 'two-point',
    mutationMethod: MutationMethod = 'gaussian'
  ): MemeGenome {
    this.geneticAlgorithm.evolveGeneration(
      selectionMethod,
      crossoverMethod,
      mutationMethod
    );
    
    const best = this.geneticAlgorithm.getBestChromosome();
    if (best) {
      const bestGenome = this.chromosomeToMemeGenome(best);
      this.generationHistory.push(bestGenome);
      return bestGenome;
    }
    
    return this.generationHistory[this.generationHistory.length - 1];
  }

  /**
   * Run complete evolution
   */
  runEvolution(
    generations?: number,
    selectionMethod: SelectionMethod = 'tournament',
    crossoverMethod: CrossoverMethod = 'two-point',
    mutationMethod: MutationMethod = 'gaussian'
  ): MemeGenome {
    const result = this.geneticAlgorithm.run(
      selectionMethod,
      crossoverMethod,
      mutationMethod
    );
    
    return this.chromosomeToMemeGenome(result);
  }

  /**
   * Get current best meme
   */
  getBestMeme(): MemeGenome | null {
    const best = this.geneticAlgorithm.getBestChromosome();
    return best ? this.chromosomeToMemeGenome(best) : null;
  }

  /**
   * Get all memes in current population
   */
  getCurrentMemes(): MemeGenome[] {
    return this.geneticAlgorithm
      .getPopulation()
      .map((chr) => this.chromosomeToMemeGenome(chr));
  }

  /**
   * Get evolution history
   */
  getEvolutionHistory(): MemeGenome[] {
    return [...this.generationHistory];
  }

  /**
   * Create a custom meme
   */
  createCustomMeme(genome: Partial<MemeGenome>): MemeGenome {
    const defaultGenome: MemeGenome = {
      virality: 0.5,
      credibility: 0.5,
      emotionalAppeal: 0.5,
      simplicity: 0.5,
      controversy: 0.5,
      novelty: 0.5,
      targetAlignment: 0,
      persistence: 0.5,
    };
    
    return { ...defaultGenome, ...genome };
  }

  /**
   * Mutate a specific meme
   */
  mutateMeme(genome: MemeGenome, mutationStrength: number = 0.1): MemeGenome {
    const chromosome = this.memeGenomeToChromosome(genome);
    const config = this.geneticAlgorithm['config'];
    
    // Temporarily adjust mutation rate
    const originalRate = config.mutationRate;
    config.mutationRate = mutationStrength;
    
    const mutated = this.geneticAlgorithm.mutate(chromosome, 'gaussian');
    
    // Restore original rate
    config.mutationRate = originalRate;
    
    return this.chromosomeToMemeGenome(mutated);
  }

  /**
   * Breed two memes
   */
  breedMemes(parent1: MemeGenome, parent2: MemeGenome): [MemeGenome, MemeGenome] {
    const chr1 = this.memeGenomeToChromosome(parent1);
    const chr2 = this.memeGenomeToChromosome(parent2);
    
    const [child1, child2] = this.geneticAlgorithm.crossover(chr1, chr2, 'two-point');
    
    return [
      this.chromosomeToMemeGenome(child1),
      this.chromosomeToMemeGenome(child2),
    ];
  }

  /**
   * Analyze meme characteristics
   */
  analyzeMeme(genome: MemeGenome): {
    type: string;
    strengths: string[];
    weaknesses: string[];
    strategy: string;
  } {
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    
    if (genome.virality > 0.7) strengths.push('Highly viral');
    if (genome.virality < 0.3) weaknesses.push('Low virality');
    
    if (genome.credibility > 0.7) strengths.push('Highly credible');
    if (genome.credibility < 0.3) weaknesses.push('Low credibility');
    
    if (genome.emotionalAppeal > 0.7) strengths.push('Strong emotional impact');
    if (genome.emotionalAppeal < 0.3) weaknesses.push('Weak emotional appeal');
    
    if (genome.simplicity > 0.7) strengths.push('Easy to understand');
    if (genome.simplicity < 0.3) weaknesses.push('Too complex');
    
    if (genome.controversy > 0.7) strengths.push('Highly provocative');
    if (genome.controversy < 0.3) weaknesses.push('Not provocative enough');
    
    // Determine meme type
    let type = 'Balanced';
    if (genome.controversy > 0.6 && genome.emotionalAppeal > 0.6) {
      type = 'Outrage Meme';
    } else if (genome.credibility > 0.7 && genome.simplicity > 0.6) {
      type = 'Factual Meme';
    } else if (genome.virality > 0.7 && genome.simplicity > 0.7) {
      type = 'Viral Meme';
    } else if (genome.emotionalAppeal > 0.7 && genome.persistence > 0.6) {
      type = 'Emotional Appeal';
    }
    
    // Suggest strategy
    let strategy = 'General spread';
    if (genome.targetAlignment > 0.5) {
      strategy = 'Target right-leaning audiences';
    } else if (genome.targetAlignment < -0.5) {
      strategy = 'Target left-leaning audiences';
    }
    
    if (genome.controversy > 0.7) {
      strategy += ', use in polarized communities';
    }
    
    return { type, strengths, weaknesses, strategy };
  }

  /**
   * Set network state for fitness evaluation
   */
  setNetworkState(networkState: any): void {
    this.networkState = networkState;
  }

  /**
   * Get current population
   */
  getPopulation(): Chromosome[] {
    return this.geneticAlgorithm.getPopulation();
  }

  /**
   * Get evolution statistics
   */
  getStatistics() {
    return {
      currentGeneration: this.geneticAlgorithm.getCurrentGeneration(),
      populationSize: this.geneticAlgorithm.getPopulation().length,
      bestFitness: this.geneticAlgorithm.getBestChromosome()?.fitness || 0,
      generationHistory: this.generationHistory,
    };
  }
}
