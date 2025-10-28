/**
 * Information Propagation Engine
 * Simulates meme spreading through the network
 */

import { Graph, Node } from './graphStructure';
import { BeliefPropagation } from '../algorithms/bayesian/beliefPropagation';
import { BayesianNetwork } from '../algorithms/bayesian/bayesianNetwork';

export interface Meme {
  id: string;
  name: string;
  virality: number; // [0-1]
  credibility: number; // [0-1]
  targetAlignment: number; // [-1, 1]
  infectionProbability: number; // [0-1]
  recoveryProbability: number; // [0-1]
}

export interface PropagationState {
  memeId: string;
  infected: Set<string>; // Node IDs that have adopted the meme
  exposed: Set<string>; // Node IDs that have been exposed
  immune: Set<string>; // Node IDs that are immune
  exposureCount: Map<string, number>; // Number of exposures per node
  timeStep: number;
}

export interface CascadeEvent {
  memeId: string;
  startNode: string;
  timeStep: number;
  size: number;
  depth: number;
  nodes: string[];
}

export class PropagationEngine {
  private graph: Graph;
  private bayesianNetwork: BayesianNetwork;
  private propagationStates: Map<string, PropagationState>;
  private cascades: CascadeEvent[];

  constructor(graph: Graph) {
    this.graph = graph;
    this.bayesianNetwork = new BayesianNetwork();
    this.propagationStates = new Map();
    this.cascades = [];
    this.initializeBayesianNetwork();
  }

  /**
   * Initialize Bayesian network from graph
   */
  private initializeBayesianNetwork(): void {
    this.graph.getNodes().forEach((node) => {
      this.bayesianNetwork.addNode(
        node.id,
        node.beliefState.beliefs,
        node.beliefState.credibility,
        node.beliefState.resistance,
        node.beliefState.alignment
      );
    });

    this.graph.getEdges().forEach((edge) => {
      this.bayesianNetwork.addConnection(edge.source, edge.target);
    });
  }

  /**
   * Deploy a meme from source nodes
   */
  deployMeme(meme: Meme, sourceNodeIds: string[]): PropagationState {
    const state: PropagationState = {
      memeId: meme.id,
      infected: new Set(sourceNodeIds),
      exposed: new Set(sourceNodeIds),
      immune: new Set(),
      exposureCount: new Map(),
      timeStep: 0,
    };

    // Initialize exposure counts
    sourceNodeIds.forEach((nodeId) => {
      state.exposureCount.set(nodeId, 1);
      // Add belief to source nodes
      const node = this.graph.nodes.get(nodeId);
      if (node) {
        node.beliefState.beliefs.set(meme.id, 0.9);
      }
    });

    this.propagationStates.set(meme.id, state);

    // Track cascade
    this.trackCascade(meme.id, sourceNodeIds[0], 0);

    return state;
  }

  /**
   * Simulate one time step of propagation
   */
  propagateStep(memeId: string): PropagationState {
    const state = this.propagationStates.get(memeId);
    if (!state) {
      throw new Error(`Meme ${memeId} not found`);
    }

    const meme = this.getMemeFromGraph(memeId);
    const newInfected: string[] = [];

    // For each infected node, try to spread to neighbors
    state.infected.forEach((infectedId) => {
      const infectedNode = this.graph.nodes.get(infectedId);
      if (!infectedNode) return;

      const neighbors = this.graph.getNeighbors(infectedId);

      neighbors.forEach((neighbor) => {
        // Skip if already infected or immune
        if (state.infected.has(neighbor.id) || state.immune.has(neighbor.id)) {
          return;
        }

        // Mark as exposed
        state.exposed.add(neighbor.id);

        // Increment exposure count
        const exposureCount = state.exposureCount.get(neighbor.id) || 0;
        state.exposureCount.set(neighbor.id, exposureCount + 1);

        // Calculate transmission probability
        const edge = this.graph.getEdge(infectedId, neighbor.id);
        if (!edge) return;

        const transmissionProb = this.calculateTransmissionProbability(
          infectedNode,
          neighbor,
          edge.strength,
          meme
        );

        // Attempt infection
        if (Math.random() < transmissionProb) {
          state.infected.add(neighbor.id);
          newInfected.push(neighbor.id);
          
          // Update belief
          neighbor.beliefState.beliefs.set(
            memeId,
            0.6 + Math.random() * 0.3
          );
        }
      });
    });

    // Recovery phase - some infected nodes may become immune
    const toRecover: string[] = [];
    state.infected.forEach((infectedId) => {
      const meme = this.getMemeFromGraph(memeId);
      if (Math.random() < meme.recoveryProbability) {
        toRecover.push(infectedId);
      }
    });

    toRecover.forEach((nodeId) => {
      state.infected.delete(nodeId);
      state.immune.add(nodeId);
    });

    state.timeStep++;

    // Update cascade tracking
    if (newInfected.length > 0) {
      this.updateCascade(memeId, newInfected, state.timeStep);
    }

    return state;
  }

  /**
   * Calculate transmission probability
   */
  private calculateTransmissionProbability(
    source: Node,
    target: Node,
    edgeStrength: number,
    meme: Meme
  ): number {
    // Base probability from meme virality
    let probability = meme.virality * meme.infectionProbability;

    // Adjust for source credibility
    probability *= source.beliefState.credibility;

    // Adjust for edge strength
    probability *= edgeStrength;

    // Adjust for target resistance
    probability *= 1 - target.beliefState.resistance;

    // Adjust for alignment similarity
    const alignmentDiff = Math.abs(source.beliefState.alignment - target.beliefState.alignment);
    const alignmentFactor = 1 - alignmentDiff / 2;
    probability *= alignmentFactor;

    // Adjust for target's alignment with meme
    const memeAlignmentDiff = Math.abs(target.beliefState.alignment - meme.targetAlignment);
    const memeAlignmentFactor = 1 - memeAlignmentDiff / 2;
    probability *= memeAlignmentFactor;

    // Credibility factor
    probability *= meme.credibility;

    return Math.max(0, Math.min(1, probability));
  }

  /**
   * Get meme object (simplified - would integrate with actual meme system)
   */
  private getMemeFromGraph(memeId: string): Meme {
    // Placeholder - would retrieve from actual meme storage
    return {
      id: memeId,
      name: memeId,
      virality: 0.7,
      credibility: 0.6,
      targetAlignment: 0,
      infectionProbability: 0.3,
      recoveryProbability: 0.05,
    };
  }

  /**
   * Simulate complete propagation until stabilization
   */
  simulateComplete(memeId: string, maxSteps: number = 100): PropagationState {
    const state = this.propagationStates.get(memeId);
    if (!state) {
      throw new Error(`Meme ${memeId} not found`);
    }

    let step = 0;
    let previousInfectedCount = state.infected.size;

    while (step < maxSteps) {
      this.propagateStep(memeId);
      
      // Check for stabilization
      if (state.infected.size === previousInfectedCount) {
        break;
      }
      
      previousInfectedCount = state.infected.size;
      step++;
    }

    return state;
  }

  /**
   * Detect information cascades
   */
  detectCascades(threshold: number = 10): CascadeEvent[] {
    return this.cascades.filter((cascade) => cascade.size >= threshold);
  }

  /**
   * Track cascade formation
   */
  private trackCascade(memeId: string, startNode: string, timeStep: number): void {
    this.cascades.push({
      memeId,
      startNode,
      timeStep,
      size: 1,
      depth: 0,
      nodes: [startNode],
    });
  }

  /**
   * Update cascade as it grows
   */
  private updateCascade(memeId: string, newNodes: string[], timeStep: number): void {
    const cascade = this.cascades.find(
      (c) => c.memeId === memeId && c.timeStep <= timeStep
    );
    
    if (cascade) {
      cascade.size += newNodes.length;
      cascade.nodes.push(...newNodes);
      cascade.depth = Math.max(cascade.depth, timeStep - cascade.timeStep);
    }
  }

  /**
   * Detect echo chambers
   * Groups of nodes with similar beliefs and high internal connectivity
   */
  detectEchoChambers(beliefId: string, threshold: number = 0.7): string[][] {
    const echoChambers: string[][] = [];
    const visited = new Set<string>();

    this.graph.getNodes().forEach((node) => {
      if (visited.has(node.id)) return;

      const belief = node.beliefState.beliefs.get(beliefId) || 0;
      if (belief < threshold) return;

      // BFS to find connected nodes with similar beliefs
      const chamber: string[] = [];
      const queue: string[] = [node.id];
      visited.add(node.id);

      while (queue.length > 0) {
        const currentId = queue.shift()!;
        chamber.push(currentId);

        const neighbors = this.graph.getNeighbors(currentId);
        neighbors.forEach((neighbor) => {
          if (visited.has(neighbor.id)) return;

          const neighborBelief = neighbor.beliefState.beliefs.get(beliefId) || 0;
          if (Math.abs(belief - neighborBelief) < 0.2) {
            visited.add(neighbor.id);
            queue.push(neighbor.id);
          }
        });
      }

      if (chamber.length >= 3) {
        echoChambers.push(chamber);
      }
    });

    return echoChambers;
  }

  /**
   * Calculate polarization for a belief
   */
  calculatePolarization(beliefId: string): number {
    const beliefs = this.graph.getNodes().map((node) => 
      node.beliefState.beliefs.get(beliefId) || 0
    );

    if (beliefs.length === 0) return 0;

    // Calculate mean
    const mean = beliefs.reduce((sum, b) => sum + b, 0) / beliefs.length;

    // Calculate variance
    const variance = beliefs.reduce(
      (sum, b) => sum + Math.pow(b - mean, 2),
      0
    ) / beliefs.length;

    // Normalize variance to [0, 1]
    return Math.min(1, variance * 4);
  }

  /**
   * Get propagation metrics
   */
  getPropagationMetrics(memeId: string): {
    adoptionRate: number;
    spreadRate: number;
    reachRate: number;
    avgExposures: number;
  } {
    const state = this.propagationStates.get(memeId);
    if (!state) {
      return { adoptionRate: 0, spreadRate: 0, reachRate: 0, avgExposures: 0 };
    }

    const totalNodes = this.graph.getNodeCount();
    const adoptionRate = state.infected.size / totalNodes;
    const spreadRate = state.timeStep > 0 ? state.infected.size / state.timeStep : 0;
    const reachRate = state.exposed.size / totalNodes;
    
    const totalExposures = Array.from(state.exposureCount.values())
      .reduce((sum, count) => sum + count, 0);
    const avgExposures = state.exposureCount.size > 0
      ? totalExposures / state.exposureCount.size
      : 0;

    return { adoptionRate, spreadRate, reachRate, avgExposures };
  }

  /**
   * Get current propagation state
   */
  getPropagationState(memeId: string): PropagationState | undefined {
    return this.propagationStates.get(memeId);
  }

  /**
   * Get all propagation states
   */
  getAllPropagationStates(): Map<string, PropagationState> {
    return new Map(this.propagationStates);
  }

  /**
   * Reset propagation for a meme
   */
  resetPropagation(memeId: string): void {
    this.propagationStates.delete(memeId);
    
    // Remove belief from all nodes
    this.graph.getNodes().forEach((node) => {
      node.beliefState.beliefs.delete(memeId);
    });
    
    // Remove associated cascades
    this.cascades = this.cascades.filter((c) => c.memeId !== memeId);
  }

  /**
   * Update graph (if network changes)
   */
  updateGraph(newGraph: Graph): void {
    this.graph = newGraph;
    this.bayesianNetwork = new BayesianNetwork();
    this.initializeBayesianNetwork();
  }

  /**
   * Get current state (alias for compatibility)
   */
  getState(): any {
    return {
      propagationStates: Array.from(this.propagationStates.entries()).map(([memeId, state]) => ({
        memeId,
        infected: Array.from(state.infected),
        exposed: Array.from(state.exposed),
        immune: Array.from(state.immune),
        timeStep: state.timeStep,
      })),
      cascades: this.cascades,
    };
  }

  /**
   * Advance propagation by one step
   */
  step(): void {
    // Step all active propagations
    this.propagationStates.forEach((_, memeId) => {
      this.propagateStep(memeId);
    });
  }
}
