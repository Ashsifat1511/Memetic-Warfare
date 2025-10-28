/**
 * Belief Propagation Algorithm
 * Implements network-wide belief updates through message passing
 */

import { BayesianNetwork, BeliefState, NodeAttributes } from './bayesianNetwork';

export interface Message {
  fromNodeId: string;
  toNodeId: string;
  beliefId: string;
  probability: number;
  strength: number; // [0-1] - Connection strength
}

export class BeliefPropagation {
  private network: BayesianNetwork;
  private messages: Message[];
  private convergenceThreshold: number;
  private maxIterations: number;

  constructor(
    network: BayesianNetwork,
    convergenceThreshold: number = 0.01,
    maxIterations: number = 100
  ) {
    this.network = network;
    this.messages = [];
    this.convergenceThreshold = convergenceThreshold;
    this.maxIterations = maxIterations;
  }

  /**
   * Propagate beliefs across the entire network until convergence
   */
  propagateBeliefs(beliefId: string): number {
    let iteration = 0;
    let maxChange = Infinity;

    while (iteration < this.maxIterations && maxChange > this.convergenceThreshold) {
      maxChange = this.performIteration(beliefId);
      iteration++;
    }

    return iteration;
  }

  /**
   * Perform one iteration of belief propagation
   */
  private performIteration(beliefId: string): number {
    const nodes = this.network.getAllNodes();
    const oldBeliefs = new Map<string, number>();
    let maxChange = 0;

    // Store old beliefs
    nodes.forEach((node) => {
      const belief = node.beliefState.beliefs.get(beliefId) || 0;
      oldBeliefs.set(node.id, belief);
    });

    // Generate messages from all nodes to their neighbors
    this.messages = [];
    nodes.forEach((node) => {
      this.generateMessages(node, beliefId);
    });

    // Process messages and update beliefs
    this.messages.forEach((message) => {
      this.processMessage(message);
    });

    // Calculate max change
    nodes.forEach((node) => {
      const oldBelief = oldBeliefs.get(node.id) || 0;
      const newBelief = node.beliefState.beliefs.get(beliefId) || 0;
      const change = Math.abs(newBelief - oldBelief);
      maxChange = Math.max(maxChange, change);
    });

    return maxChange;
  }

  /**
   * Generate messages from a node to its neighbors
   */
  private generateMessages(node: NodeAttributes, beliefId: string): void {
    const sourceBelief = node.beliefState.beliefs.get(beliefId) || 0;
    const sourceCredibility = node.beliefState.credibility;

    node.connections.forEach((neighborId) => {
      const neighbor = this.network.getAllNodes().find((n) => n.id === neighborId);
      if (!neighbor) return;

      // Calculate message strength based on credibility and alignment
      const alignmentDiff = Math.abs(
        node.beliefState.alignment - neighbor.beliefState.alignment
      );
      const alignmentFactor = 1 - alignmentDiff / 2; // Normalize to [0, 1]
      const strength = sourceCredibility * alignmentFactor;

      this.messages.push({
        fromNodeId: node.id,
        toNodeId: neighborId,
        beliefId,
        probability: sourceBelief,
        strength,
      });
    });
  }

  /**
   * Process a message and update target node's belief
   */
  private processMessage(message: Message): void {
    const targetBeliefState = this.network.getNodeBeliefState(message.toNodeId);
    if (!targetBeliefState) return;

    const currentBelief = targetBeliefState.beliefs.get(message.beliefId) || 0;
    const incomingBelief = message.probability;
    const messageStrength = message.strength;

    // Apply resistance - higher resistance means less influence from messages
    const effectiveStrength = messageStrength * (1 - targetBeliefState.resistance);

    // Weighted average of current belief and incoming belief
    const newBelief = currentBelief * (1 - effectiveStrength) + incomingBelief * effectiveStrength;

    // Update belief
    targetBeliefState.beliefs.set(message.beliefId, Math.max(0, Math.min(1, newBelief)));
  }

  /**
   * Propagate a specific meme through the network
   * Returns the number of nodes that adopted the meme (belief > 0.5)
   */
  propagateMeme(
    memeId: string,
    sourceNodeIds: string[],
    initialProbability: number = 0.9
  ): number {
    // Set initial beliefs for source nodes
    sourceNodeIds.forEach((nodeId) => {
      const beliefState = this.network.getNodeBeliefState(nodeId);
      if (beliefState) {
        beliefState.beliefs.set(memeId, initialProbability);
      }
    });

    // Propagate beliefs
    this.propagateBeliefs(memeId);

    // Count adoptions
    let adoptionCount = 0;
    this.network.getAllNodes().forEach((node) => {
      const belief = node.beliefState.beliefs.get(memeId) || 0;
      if (belief > 0.5) {
        adoptionCount++;
      }
    });

    return adoptionCount;
  }

  /**
   * Detect convergence - returns true if network has stabilized
   */
  hasConverged(beliefId: string): boolean {
    const change = this.performIteration(beliefId);
    return change < this.convergenceThreshold;
  }

  /**
   * Calculate network polarization for a belief
   * Returns value between 0 (consensus) and 1 (maximum polarization)
   */
  calculatePolarization(beliefId: string): number {
    const nodes = this.network.getAllNodes();
    const beliefs = nodes.map((node) => node.beliefState.beliefs.get(beliefId) || 0);

    if (beliefs.length === 0) return 0;

    // Calculate mean
    const mean = beliefs.reduce((sum, b) => sum + b, 0) / beliefs.length;

    // Calculate variance
    const variance = beliefs.reduce((sum, b) => sum + Math.pow(b - mean, 2), 0) / beliefs.length;

    // Normalize variance to [0, 1] (max variance is 0.25 when beliefs are at extremes)
    return Math.min(1, variance * 4);
  }

  /**
   * Get current messages (for visualization)
   */
  getMessages(): Message[] {
    return [...this.messages];
  }
}
