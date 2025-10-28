/**
 * Graph Structure - Node and Edge Classes
 * Foundation for network representation
 */

import { BeliefState } from '../algorithms/bayesian/bayesianNetwork';

export interface NodeData {
  id: string;
  label: string;
  beliefState: BeliefState;
  position?: { x: number; y: number };
  color?: string;
  size?: number;
  group?: string | number;
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  strength: number; // [0-1] Connection strength
  informationFlowRate: number; // [0-1] How fast information flows
  weight?: number;
}

export class Node implements NodeData {
  id: string;
  label: string;
  beliefState: BeliefState;
  position: { x: number; y: number };
  color: string;
  size: number;
  group: string | number;
  
  // Additional properties for simulation
  velocity: { x: number; y: number };
  force: { x: number; y: number };
  degree: number; // Number of connections
  
  // D3 simulation properties
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
  
  constructor(data: NodeData) {
    this.id = data.id;
    this.label = data.label;
    this.beliefState = data.beliefState;
    this.position = data.position || { x: 0, y: 0 };
    this.color = data.color || '#3b82f6';
    this.size = data.size || 10;
    this.group = data.group || 0;
    this.velocity = { x: 0, y: 0 };
    this.force = { x: 0, y: 0 };
    this.degree = 0;
  }

  /**
   * Update node position based on forces
   */
  updatePosition(damping: number = 0.9): void {
    this.velocity.x = (this.velocity.x + this.force.x) * damping;
    this.velocity.y = (this.velocity.y + this.force.y) * damping;
    
    this.position.x += this.velocity.x;
    this.position.y += this.velocity.y;
    
    // Reset forces
    this.force = { x: 0, y: 0 };
  }

  /**
   * Apply force to node
   */
  applyForce(fx: number, fy: number): void {
    this.force.x += fx;
    this.force.y += fy;
  }

  /**
   * Get distance to another node
   */
  distanceTo(other: Node): number {
    const dx = this.position.x - other.position.x;
    const dy = this.position.y - other.position.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Calculate influence level (0-1)
   */
  getInfluenceLevel(): number {
    // Based on credibility and degree centrality
    const beliefStrength = Array.from(this.beliefState.beliefs.values())
      .reduce((sum, val) => sum + val, 0) / this.beliefState.beliefs.size;
    
    return (this.beliefState.credibility + beliefStrength) / 2;
  }

  /**
   * Clone node
   */
  clone(): Node {
    return new Node({
      id: this.id,
      label: this.label,
      beliefState: {
        beliefs: new Map(this.beliefState.beliefs),
        credibility: this.beliefState.credibility,
        resistance: this.beliefState.resistance,
        alignment: this.beliefState.alignment,
      },
      position: { ...this.position },
      color: this.color,
      size: this.size,
      group: this.group,
    });
  }
}

export class Edge implements EdgeData {
  id: string;
  source: string;
  target: string;
  strength: number;
  informationFlowRate: number;
  weight: number;
  
  constructor(data: EdgeData) {
    this.id = data.id;
    this.source = data.source;
    this.target = data.target;
    this.strength = data.strength;
    this.informationFlowRate = data.informationFlowRate;
    this.weight = data.weight || 1;
  }

  /**
   * Calculate effective transmission probability
   */
  getTransmissionProbability(sourceCredibility: number): number {
    return this.strength * this.informationFlowRate * sourceCredibility;
  }

  /**
   * Strengthen the connection
   */
  strengthen(amount: number = 0.1): void {
    this.strength = Math.min(1, this.strength + amount);
  }

  /**
   * Weaken the connection
   */
  weaken(amount: number = 0.1): void {
    this.strength = Math.max(0, this.strength - amount);
  }

  /**
   * Clone edge
   */
  clone(): Edge {
    return new Edge({
      id: this.id,
      source: this.source,
      target: this.target,
      strength: this.strength,
      informationFlowRate: this.informationFlowRate,
      weight: this.weight,
    });
  }
}

export class Graph {
  nodes: Map<string, Node>;
  edges: Map<string, Edge>;
  adjacencyList: Map<string, string[]>;

  constructor() {
    this.nodes = new Map();
    this.edges = new Map();
    this.adjacencyList = new Map();
  }

  /**
   * Add node to graph
   */
  addNode(node: Node): void {
    this.nodes.set(node.id, node);
    if (!this.adjacencyList.has(node.id)) {
      this.adjacencyList.set(node.id, []);
    }
  }

  /**
   * Add edge to graph
   */
  addEdge(edge: Edge): void {
    this.edges.set(edge.id, edge);
    
    // Update adjacency list
    if (!this.adjacencyList.has(edge.source)) {
      this.adjacencyList.set(edge.source, []);
    }
    if (!this.adjacencyList.has(edge.target)) {
      this.adjacencyList.set(edge.target, []);
    }
    
    this.adjacencyList.get(edge.source)!.push(edge.target);
    this.adjacencyList.get(edge.target)!.push(edge.source);
    
    // Update node degrees
    const sourceNode = this.nodes.get(edge.source);
    const targetNode = this.nodes.get(edge.target);
    if (sourceNode) sourceNode.degree++;
    if (targetNode) targetNode.degree++;
  }

  /**
   * Remove node from graph
   */
  removeNode(nodeId: string): void {
    // Remove all connected edges
    const neighbors = this.adjacencyList.get(nodeId) || [];
    neighbors.forEach((neighborId) => {
      const edgeId = this.getEdgeId(nodeId, neighborId);
      this.edges.delete(edgeId);
    });
    
    this.nodes.delete(nodeId);
    this.adjacencyList.delete(nodeId);
  }

  /**
   * Remove edge from graph
   */
  removeEdge(edgeId: string): void {
    const edge = this.edges.get(edgeId);
    if (!edge) return;
    
    this.edges.delete(edgeId);
    
    // Update adjacency list
    const sourceNeighbors = this.adjacencyList.get(edge.source);
    if (sourceNeighbors) {
      const index = sourceNeighbors.indexOf(edge.target);
      if (index > -1) sourceNeighbors.splice(index, 1);
    }
    
    const targetNeighbors = this.adjacencyList.get(edge.target);
    if (targetNeighbors) {
      const index = targetNeighbors.indexOf(edge.source);
      if (index > -1) targetNeighbors.splice(index, 1);
    }
    
    // Update node degrees
    const sourceNode = this.nodes.get(edge.source);
    const targetNode = this.nodes.get(edge.target);
    if (sourceNode) sourceNode.degree--;
    if (targetNode) targetNode.degree--;
  }

  /**
   * Get edge by source and target
   */
  getEdge(source: string, target: string): Edge | undefined {
    const edgeId = this.getEdgeId(source, target);
    return this.edges.get(edgeId);
  }

  /**
   * Get neighbors of a node
   */
  getNeighbors(nodeId: string): Node[] {
    const neighborIds = this.adjacencyList.get(nodeId) || [];
    return neighborIds.map((id) => this.nodes.get(id)!).filter((n) => n);
  }

  /**
   * Generate edge ID from source and target
   */
  private getEdgeId(source: string, target: string): string {
    // Ensure consistent edge ID regardless of direction
    return source < target ? `${source}-${target}` : `${target}-${source}`;
  }

  /**
   * Get all nodes as array
   */
  getNodes(): Node[] {
    return Array.from(this.nodes.values());
  }

  /**
   * Get all edges as array
   */
  getEdges(): Edge[] {
    return Array.from(this.edges.values());
  }

  /**
   * Get node count
   */
  getNodeCount(): number {
    return this.nodes.size;
  }

  /**
   * Get edge count
   */
  getEdgeCount(): number {
    return this.edges.size;
  }

  /**
   * Calculate average degree
   */
  getAverageDegree(): number {
    if (this.nodes.size === 0) return 0;
    const totalDegree = Array.from(this.nodes.values())
      .reduce((sum, node) => sum + node.degree, 0);
    return totalDegree / this.nodes.size;
  }

  /**
   * Calculate clustering coefficient
   */
  getClusteringCoefficient(nodeId: string): number {
    const neighbors = this.adjacencyList.get(nodeId) || [];
    if (neighbors.length < 2) return 0;
    
    let connectedPairs = 0;
    for (let i = 0; i < neighbors.length; i++) {
      for (let j = i + 1; j < neighbors.length; j++) {
        if (this.getEdge(neighbors[i], neighbors[j])) {
          connectedPairs++;
        }
      }
    }
    
    const possiblePairs = (neighbors.length * (neighbors.length - 1)) / 2;
    return connectedPairs / possiblePairs;
  }

  /**
   * Calculate average clustering coefficient
   */
  getAverageClusteringCoefficient(): number {
    const nodes = Array.from(this.nodes.keys());
    if (nodes.length === 0) return 0;
    
    const sum = nodes.reduce((acc, nodeId) => {
      return acc + this.getClusteringCoefficient(nodeId);
    }, 0);
    
    return sum / nodes.length;
  }

  /**
   * Clone graph
   */
  clone(): Graph {
    const newGraph = new Graph();
    
    this.nodes.forEach((node) => {
      newGraph.addNode(node.clone());
    });
    
    this.edges.forEach((edge) => {
      newGraph.addEdge(edge.clone());
    });
    
    return newGraph;
  }

  /**
   * Clear graph
   */
  clear(): void {
    this.nodes.clear();
    this.edges.clear();
    this.adjacencyList.clear();
  }
}
