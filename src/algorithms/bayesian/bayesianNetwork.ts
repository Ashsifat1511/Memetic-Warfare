/**
 * Bayesian Network Implementation
 * Handles belief state representation and inference for network nodes
 */

export interface BeliefState {
  // Multi-dimensional belief vector
  beliefs: Map<string, number>; // Key: belief_id, Value: probability [0-1]
  credibility: number; // [0-1] - How trustworthy this node is
  resistance: number; // [0-1] - Resistance to new information
  alignment: number; // [-1, 1] - Political/ideological alignment
}

export interface NodeAttributes {
  id: string;
  beliefState: BeliefState;
  connections: string[]; // IDs of connected nodes
}

export class BayesianNetwork {
  private nodes: Map<string, NodeAttributes>;
  private conditionalProbabilityTables: Map<string, Map<string, number>>;

  constructor() {
    this.nodes = new Map();
    this.conditionalProbabilityTables = new Map();
  }

  /**
   * Add a node to the network with initial belief state
   */
  addNode(
    nodeId: string,
    initialBeliefs: Map<string, number>,
    credibility: number = 0.5,
    resistance: number = 0.5,
    alignment: number = 0
  ): void {
    const beliefState: BeliefState = {
      beliefs: new Map(initialBeliefs),
      credibility,
      resistance,
      alignment,
    };

    this.nodes.set(nodeId, {
      id: nodeId,
      beliefState,
      connections: [],
    });
  }

  /**
   * Add a connection between two nodes
   */
  addConnection(fromId: string, toId: string): void {
    const fromNode = this.nodes.get(fromId);
    const toNode = this.nodes.get(toId);

    if (!fromNode || !toNode) {
      throw new Error('Both nodes must exist to create a connection');
    }

    if (!fromNode.connections.includes(toId)) {
      fromNode.connections.push(toId);
    }
  }

  /**
   * Calculate prior probability for a belief
   */
  calculatePrior(beliefId: string): number {
    let totalProbability = 0;
    let nodeCount = 0;

    this.nodes.forEach((node) => {
      const prob = node.beliefState.beliefs.get(beliefId) || 0;
      totalProbability += prob;
      nodeCount++;
    });

    return nodeCount > 0 ? totalProbability / nodeCount : 0;
  }

  /**
   * Update belief based on evidence using Bayesian inference
   * P(H|E) = P(E|H) * P(H) / P(E)
   */
  updateBeliefWithEvidence(
    nodeId: string,
    beliefId: string,
    evidence: number,
    likelihood: number
  ): void {
    const node = this.nodes.get(nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found`);
    }

    const priorProbability = node.beliefState.beliefs.get(beliefId) || 0;
    
    // Bayesian update
    const numerator = likelihood * priorProbability;
    const denominator = likelihood * priorProbability + (1 - likelihood) * (1 - priorProbability);
    
    let posteriorProbability = denominator > 0 ? numerator / denominator : priorProbability;
    
    // Apply resistance factor - higher resistance means less belief change
    const resistanceFactor = node.beliefState.resistance;
    posteriorProbability = priorProbability + (posteriorProbability - priorProbability) * (1 - resistanceFactor);
    
    // Clamp to [0, 1]
    posteriorProbability = Math.max(0, Math.min(1, posteriorProbability));
    
    node.beliefState.beliefs.set(beliefId, posteriorProbability);
  }

  /**
   * Set conditional probability table for a belief
   */
  setConditionalProbability(
    beliefId: string,
    condition: string,
    probability: number
  ): void {
    if (!this.conditionalProbabilityTables.has(beliefId)) {
      this.conditionalProbabilityTables.set(beliefId, new Map());
    }
    
    const table = this.conditionalProbabilityTables.get(beliefId)!;
    table.set(condition, probability);
  }

  /**
   * Get conditional probability
   */
  getConditionalProbability(beliefId: string, condition: string): number {
    const table = this.conditionalProbabilityTables.get(beliefId);
    return table?.get(condition) || 0;
  }

  /**
   * Get node belief state
   */
  getNodeBeliefState(nodeId: string): BeliefState | undefined {
    return this.nodes.get(nodeId)?.beliefState;
  }

  /**
   * Get all nodes
   */
  getAllNodes(): NodeAttributes[] {
    return Array.from(this.nodes.values());
  }

  /**
   * Calculate belief entropy for a node (measures uncertainty)
   */
  calculateBeliefEntropy(nodeId: string): number {
    const node = this.nodes.get(nodeId);
    if (!node) return 0;

    let entropy = 0;
    node.beliefState.beliefs.forEach((prob) => {
      if (prob > 0 && prob < 1) {
        entropy -= prob * Math.log2(prob) + (1 - prob) * Math.log2(1 - prob);
      }
    });

    return entropy;
  }
}
