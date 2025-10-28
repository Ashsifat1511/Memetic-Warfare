/**
 * Genetic Algorithm Implementation
 * Core GA engine with selection, crossover, and mutation operations
 */

export interface Chromosome {
  genes: number[]; // Array of gene values
  fitness: number; // Fitness score
  generation: number; // Generation number
}

export interface GeneticAlgorithmConfig {
  populationSize: number;
  mutationRate: number;
  crossoverRate: number;
  elitismCount: number;
  maxGenerations: number;
  convergenceThreshold?: number;
}

export type FitnessFunction = (chromosome: Chromosome) => number;
export type SelectionMethod = 'tournament' | 'roulette' | 'rank';
export type CrossoverMethod = 'single-point' | 'two-point' | 'uniform';
export type MutationMethod = 'bit-flip' | 'gaussian' | 'swap';

export class GeneticAlgorithm {
  private config: GeneticAlgorithmConfig;
  private population: Chromosome[];
  private currentGeneration: number;
  private bestChromosome: Chromosome | null;
  private fitnessFunction: FitnessFunction;

  constructor(config: GeneticAlgorithmConfig, fitnessFunction: FitnessFunction) {
    this.config = config;
    this.population = [];
    this.currentGeneration = 0;
    this.bestChromosome = null;
    this.fitnessFunction = fitnessFunction;
  }

  /**
   * Initialize population with random chromosomes
   */
  initializePopulation(geneCount: number, geneMin: number = 0, geneMax: number = 1): void {
    this.population = [];
    
    for (let i = 0; i < this.config.populationSize; i++) {
      const genes = Array.from({ length: geneCount }, () => 
        Math.random() * (geneMax - geneMin) + geneMin
      );
      
      const chromosome: Chromosome = {
        genes,
        fitness: 0,
        generation: 0,
      };
      
      this.population.push(chromosome);
    }
    
    this.evaluateFitness();
  }

  /**
   * Evaluate fitness for all chromosomes in the population
   */
  evaluateFitness(): void {
    this.population.forEach((chromosome) => {
      chromosome.fitness = this.fitnessFunction(chromosome);
    });
    
    // Sort by fitness (descending)
    this.population.sort((a, b) => b.fitness - a.fitness);
    
    // Update best chromosome
    if (!this.bestChromosome || this.population[0].fitness > this.bestChromosome.fitness) {
      this.bestChromosome = { ...this.population[0] };
    }
  }

  /**
   * Selection: Tournament Selection
   */
  tournamentSelection(tournamentSize: number = 3): Chromosome {
    const tournament: Chromosome[] = [];
    
    for (let i = 0; i < tournamentSize; i++) {
      const randomIndex = Math.floor(Math.random() * this.population.length);
      tournament.push(this.population[randomIndex]);
    }
    
    return tournament.reduce((best, current) => 
      current.fitness > best.fitness ? current : best
    );
  }

  /**
   * Selection: Roulette Wheel Selection
   */
  rouletteWheelSelection(): Chromosome {
    const totalFitness = this.population.reduce((sum, chr) => sum + chr.fitness, 0);
    
    if (totalFitness === 0) {
      return this.population[Math.floor(Math.random() * this.population.length)];
    }
    
    let random = Math.random() * totalFitness;
    
    for (const chromosome of this.population) {
      random -= chromosome.fitness;
      if (random <= 0) {
        return chromosome;
      }
    }
    
    return this.population[this.population.length - 1];
  }

  /**
   * Selection: Rank Selection
   */
  rankSelection(): Chromosome {
    const totalRank = (this.population.length * (this.population.length + 1)) / 2;
    let random = Math.random() * totalRank;
    
    for (let i = 0; i < this.population.length; i++) {
      const rank = this.population.length - i;
      random -= rank;
      if (random <= 0) {
        return this.population[i];
      }
    }
    
    return this.population[this.population.length - 1];
  }

  /**
   * Select parents based on selection method
   */
  selectParents(method: SelectionMethod = 'tournament'): [Chromosome, Chromosome] {
    let parent1: Chromosome;
    let parent2: Chromosome;
    
    switch (method) {
      case 'tournament':
        parent1 = this.tournamentSelection();
        parent2 = this.tournamentSelection();
        break;
      case 'roulette':
        parent1 = this.rouletteWheelSelection();
        parent2 = this.rouletteWheelSelection();
        break;
      case 'rank':
        parent1 = this.rankSelection();
        parent2 = this.rankSelection();
        break;
      default:
        parent1 = this.tournamentSelection();
        parent2 = this.tournamentSelection();
    }
    
    return [parent1, parent2];
  }

  /**
   * Crossover: Single-Point Crossover
   */
  singlePointCrossover(parent1: Chromosome, parent2: Chromosome): [Chromosome, Chromosome] {
    const point = Math.floor(Math.random() * parent1.genes.length);
    
    const child1Genes = [
      ...parent1.genes.slice(0, point),
      ...parent2.genes.slice(point),
    ];
    
    const child2Genes = [
      ...parent2.genes.slice(0, point),
      ...parent1.genes.slice(point),
    ];
    
    return [
      { genes: child1Genes, fitness: 0, generation: this.currentGeneration + 1 },
      { genes: child2Genes, fitness: 0, generation: this.currentGeneration + 1 },
    ];
  }

  /**
   * Crossover: Two-Point Crossover
   */
  twoPointCrossover(parent1: Chromosome, parent2: Chromosome): [Chromosome, Chromosome] {
    const len = parent1.genes.length;
    const point1 = Math.floor(Math.random() * len);
    const point2 = Math.floor(Math.random() * len);
    const [start, end] = point1 < point2 ? [point1, point2] : [point2, point1];
    
    const child1Genes = [
      ...parent1.genes.slice(0, start),
      ...parent2.genes.slice(start, end),
      ...parent1.genes.slice(end),
    ];
    
    const child2Genes = [
      ...parent2.genes.slice(0, start),
      ...parent1.genes.slice(start, end),
      ...parent2.genes.slice(end),
    ];
    
    return [
      { genes: child1Genes, fitness: 0, generation: this.currentGeneration + 1 },
      { genes: child2Genes, fitness: 0, generation: this.currentGeneration + 1 },
    ];
  }

  /**
   * Crossover: Uniform Crossover
   */
  uniformCrossover(parent1: Chromosome, parent2: Chromosome): [Chromosome, Chromosome] {
    const child1Genes = parent1.genes.map((gene, i) => 
      Math.random() < 0.5 ? gene : parent2.genes[i]
    );
    
    const child2Genes = parent2.genes.map((gene, i) => 
      Math.random() < 0.5 ? gene : parent1.genes[i]
    );
    
    return [
      { genes: child1Genes, fitness: 0, generation: this.currentGeneration + 1 },
      { genes: child2Genes, fitness: 0, generation: this.currentGeneration + 1 },
    ];
  }

  /**
   * Perform crossover based on method
   */
  crossover(
    parent1: Chromosome,
    parent2: Chromosome,
    method: CrossoverMethod = 'single-point'
  ): [Chromosome, Chromosome] {
    if (Math.random() > this.config.crossoverRate) {
      return [
        { ...parent1, generation: this.currentGeneration + 1 },
        { ...parent2, generation: this.currentGeneration + 1 },
      ];
    }
    
    switch (method) {
      case 'single-point':
        return this.singlePointCrossover(parent1, parent2);
      case 'two-point':
        return this.twoPointCrossover(parent1, parent2);
      case 'uniform':
        return this.uniformCrossover(parent1, parent2);
      default:
        return this.singlePointCrossover(parent1, parent2);
    }
  }

  /**
   * Mutation: Bit-Flip Mutation (for normalized values)
   */
  bitFlipMutation(chromosome: Chromosome): Chromosome {
    const mutatedGenes = chromosome.genes.map((gene) => {
      if (Math.random() < this.config.mutationRate) {
        return Math.random(); // Replace with random value
      }
      return gene;
    });
    
    return {
      genes: mutatedGenes,
      fitness: 0,
      generation: chromosome.generation,
    };
  }

  /**
   * Mutation: Gaussian Mutation
   */
  gaussianMutation(chromosome: Chromosome, sigma: number = 0.1): Chromosome {
    const mutatedGenes = chromosome.genes.map((gene) => {
      if (Math.random() < this.config.mutationRate) {
        const noise = this.gaussianRandom() * sigma;
        return Math.max(0, Math.min(1, gene + noise));
      }
      return gene;
    });
    
    return {
      genes: mutatedGenes,
      fitness: 0,
      generation: chromosome.generation,
    };
  }

  /**
   * Mutation: Swap Mutation
   */
  swapMutation(chromosome: Chromosome): Chromosome {
    if (Math.random() < this.config.mutationRate && chromosome.genes.length > 1) {
      const mutatedGenes = [...chromosome.genes];
      const i = Math.floor(Math.random() * mutatedGenes.length);
      const j = Math.floor(Math.random() * mutatedGenes.length);
      [mutatedGenes[i], mutatedGenes[j]] = [mutatedGenes[j], mutatedGenes[i]];
      
      return {
        genes: mutatedGenes,
        fitness: 0,
        generation: chromosome.generation,
      };
    }
    
    return chromosome;
  }

  /**
   * Perform mutation based on method
   */
  mutate(chromosome: Chromosome, method: MutationMethod = 'gaussian'): Chromosome {
    switch (method) {
      case 'bit-flip':
        return this.bitFlipMutation(chromosome);
      case 'gaussian':
        return this.gaussianMutation(chromosome);
      case 'swap':
        return this.swapMutation(chromosome);
      default:
        return this.gaussianMutation(chromosome);
    }
  }

  /**
   * Generate Gaussian random number (Box-Muller transform)
   */
  private gaussianRandom(): number {
    const u1 = Math.random();
    const u2 = Math.random();
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  }

  /**
   * Evolve population by one generation
   */
  evolveGeneration(
    selectionMethod: SelectionMethod = 'tournament',
    crossoverMethod: CrossoverMethod = 'single-point',
    mutationMethod: MutationMethod = 'gaussian'
  ): void {
    const newPopulation: Chromosome[] = [];
    
    // Elitism: Keep best chromosomes
    for (let i = 0; i < this.config.elitismCount; i++) {
      newPopulation.push({ ...this.population[i] });
    }
    
    // Generate offspring
    while (newPopulation.length < this.config.populationSize) {
      const [parent1, parent2] = this.selectParents(selectionMethod);
      let [child1, child2] = this.crossover(parent1, parent2, crossoverMethod);
      
      child1 = this.mutate(child1, mutationMethod);
      child2 = this.mutate(child2, mutationMethod);
      
      newPopulation.push(child1);
      if (newPopulation.length < this.config.populationSize) {
        newPopulation.push(child2);
      }
    }
    
    this.population = newPopulation;
    this.currentGeneration++;
    this.evaluateFitness();
  }

  /**
   * Run the genetic algorithm
   */
  run(
    selectionMethod: SelectionMethod = 'tournament',
    crossoverMethod: CrossoverMethod = 'single-point',
    mutationMethod: MutationMethod = 'gaussian'
  ): Chromosome {
    while (this.currentGeneration < this.config.maxGenerations) {
      this.evolveGeneration(selectionMethod, crossoverMethod, mutationMethod);
      
      // Check for convergence
      if (this.config.convergenceThreshold) {
        const avgFitness = this.getAverageFitness();
        const bestFitness = this.population[0].fitness;
        
        if (bestFitness - avgFitness < this.config.convergenceThreshold) {
          break;
        }
      }
    }
    
    return this.bestChromosome!;
  }

  /**
   * Get current generation number
   */
  getCurrentGeneration(): number {
    return this.currentGeneration;
  }

  /**
   * Get best chromosome
   */
  getBestChromosome(): Chromosome | null {
    return this.bestChromosome;
  }

  /**
   * Get current population
   */
  getPopulation(): Chromosome[] {
    return [...this.population];
  }

  /**
   * Get average fitness of current population
   */
  getAverageFitness(): number {
    const total = this.population.reduce((sum, chr) => sum + chr.fitness, 0);
    return total / this.population.length;
  }

  /**
   * Get population diversity (standard deviation of genes)
   */
  getPopulationDiversity(): number {
    if (this.population.length === 0) return 0;
    
    const geneCount = this.population[0].genes.length;
    let totalVariance = 0;
    
    for (let geneIndex = 0; geneIndex < geneCount; geneIndex++) {
      const geneValues = this.population.map((chr) => chr.genes[geneIndex]);
      const mean = geneValues.reduce((sum, val) => sum + val, 0) / geneValues.length;
      const variance = geneValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / geneValues.length;
      totalVariance += variance;
    }
    
    return Math.sqrt(totalVariance / geneCount);
  }
}
