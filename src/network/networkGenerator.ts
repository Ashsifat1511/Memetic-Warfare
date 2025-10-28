/**
 * Network Generator
 * Creates different network topologies
 */

import { Graph, Node, Edge } from './graphStructure';
import { BeliefState } from '../algorithms/bayesian/bayesianNetwork';

export type NetworkType = 'scale-free' | 'small-world' | 'random';

export class NetworkGenerator {
  /**
   * Generate a random network (Erdős-Rényi model)
   */
  static generateRandomNetwork(
    nodeCount: number,
    connectionProbability: number = 0.1
  ): Graph {
    const graph = new Graph();

    // Create nodes
    for (let i = 0; i < nodeCount; i++) {
      const node = this.createRandomNode(`node_${i}`);
      graph.addNode(node);
    }

    // Create edges based on probability
    const nodes = graph.getNodes();
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (Math.random() < connectionProbability) {
          const edge = this.createRandomEdge(nodes[i].id, nodes[j].id);
          graph.addEdge(edge);
        }
      }
    }

    return graph;
  }

  /**
   * Generate a scale-free network (Barabási-Albert model)
   * New nodes preferentially attach to highly connected nodes
   */
  static generateScaleFreeNetwork(
    nodeCount: number,
    connectionsPerNode: number = 3
  ): Graph {
    const graph = new Graph();

    // Start with a small complete graph
    const initialNodes = Math.min(connectionsPerNode + 1, nodeCount);
    for (let i = 0; i < initialNodes; i++) {
      const node = this.createRandomNode(`node_${i}`);
      graph.addNode(node);
    }

    // Connect initial nodes completely
    const nodes = graph.getNodes();
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const edge = this.createRandomEdge(nodes[i].id, nodes[j].id);
        graph.addEdge(edge);
      }
    }

    // Add remaining nodes with preferential attachment
    for (let i = initialNodes; i < nodeCount; i++) {
      const newNode = this.createRandomNode(`node_${i}`);
      graph.addNode(newNode);

      // Select nodes to connect to based on their degree (preferential attachment)
      const targets = this.selectPreferentialAttachmentTargets(
        graph,
        connectionsPerNode,
        newNode.id
      );

      targets.forEach((targetId) => {
        const edge = this.createRandomEdge(newNode.id, targetId);
        graph.addEdge(edge);
      });
    }

    return graph;
  }

  /**
   * Generate a small-world network (Watts-Strogatz model)
   * High clustering with short path lengths
   */
  static generateSmallWorldNetwork(
    nodeCount: number,
    meanDegree: number = 4,
    rewiringProbability: number = 0.1
  ): Graph {
    const graph = new Graph();

    // Create nodes arranged in a ring
    for (let i = 0; i < nodeCount; i++) {
      const node = this.createRandomNode(`node_${i}`);
      // Position nodes in a circle
      const angle = (2 * Math.PI * i) / nodeCount;
      node.position = {
        x: Math.cos(angle) * 100,
        y: Math.sin(angle) * 100,
      };
      graph.addNode(node);
    }

    const nodes = graph.getNodes();
    const neighborsEachSide = Math.floor(meanDegree / 2);

    // Create regular ring lattice
    for (let i = 0; i < nodeCount; i++) {
      for (let j = 1; j <= neighborsEachSide; j++) {
        const targetIndex = (i + j) % nodeCount;
        const edge = this.createRandomEdge(nodes[i].id, nodes[targetIndex].id);
        graph.addEdge(edge);
      }
    }

    // Rewire edges with probability p
    const edges = graph.getEdges();
    edges.forEach((edge) => {
      if (Math.random() < rewiringProbability) {
        // Remove old edge
        graph.removeEdge(edge.id);

        // Add new edge to random target
        const source = edge.source;
        let target: string;
        let attempts = 0;
        do {
          const randomIndex = Math.floor(Math.random() * nodeCount);
          target = nodes[randomIndex].id;
          attempts++;
        } while (
          (target === source || graph.getEdge(source, target)) &&
          attempts < 100
        );

        if (attempts < 100) {
          const newEdge = this.createRandomEdge(source, target);
          graph.addEdge(newEdge);
        }
      }
    });

    return graph;
  }

  /**
   * Generate network with communities
   */
  static generateCommunityNetwork(
    communityCount: number,
    nodesPerCommunity: number,
    intraConnectionProb: number = 0.3,
    interConnectionProb: number = 0.05
  ): Graph {
    const graph = new Graph();
    const communities: string[][] = [];

    // Create communities
    for (let c = 0; c < communityCount; c++) {
      const communityNodes: string[] = [];
      
      // Create nodes for this community
      for (let i = 0; i < nodesPerCommunity; i++) {
        const nodeId = `node_c${c}_${i}`;
        const node = this.createRandomNode(nodeId);
        node.group = c;
        
        // Align nodes within community
        node.beliefState.alignment = (c / communityCount) * 2 - 1;
        
        graph.addNode(node);
        communityNodes.push(nodeId);
      }
      
      communities.push(communityNodes);
    }

    // Create intra-community connections
    communities.forEach((community) => {
      for (let i = 0; i < community.length; i++) {
        for (let j = i + 1; j < community.length; j++) {
          if (Math.random() < intraConnectionProb) {
            const edge = this.createRandomEdge(community[i], community[j]);
            edge.strength = 0.8 + Math.random() * 0.2; // Strong intra-community ties
            graph.addEdge(edge);
          }
        }
      }
    });

    // Create inter-community connections
    for (let c1 = 0; c1 < communities.length; c1++) {
      for (let c2 = c1 + 1; c2 < communities.length; c2++) {
        const comm1 = communities[c1];
        const comm2 = communities[c2];
        
        comm1.forEach((node1) => {
          comm2.forEach((node2) => {
            if (Math.random() < interConnectionProb) {
              const edge = this.createRandomEdge(node1, node2);
              edge.strength = 0.2 + Math.random() * 0.3; // Weaker inter-community ties
              graph.addEdge(edge);
            }
          });
        });
      }
    }

    return graph;
  }

  /**
   * Create a random node
   */
  private static createRandomNode(id: string): Node {
    const beliefState: BeliefState = {
      beliefs: new Map(),
      credibility: 0.3 + Math.random() * 0.5, // 0.3 - 0.8
      resistance: 0.2 + Math.random() * 0.6, // 0.2 - 0.8
      alignment: Math.random() * 2 - 1, // -1 to 1
      // SIR model states
      infected: 0,
      susceptible: 1,
      recovered: 0,
    };

    return new Node({
      id,
      label: id,
      beliefState,
      position: {
        x: (Math.random() - 0.5) * 200,
        y: (Math.random() - 0.5) * 200,
      },
      size: 8 + Math.random() * 8, // 8-16
      group: 0,
    });
  }

  /**
   * Create a random edge
   */
  private static createRandomEdge(source: string, target: string): Edge {
    const edgeId = source < target ? `${source}-${target}` : `${target}-${source}`;
    
    return new Edge({
      id: edgeId,
      source,
      target,
      strength: 0.4 + Math.random() * 0.4, // 0.4 - 0.8
      informationFlowRate: 0.5 + Math.random() * 0.5, // 0.5 - 1.0
    });
  }

  /**
   * Select target nodes for preferential attachment
   */
  private static selectPreferentialAttachmentTargets(
    graph: Graph,
    count: number,
    excludeNodeId: string
  ): string[] {
    const nodes = graph.getNodes().filter((n) => n.id !== excludeNodeId);
    const targets: string[] = [];

    // Calculate total degree
    const totalDegree = nodes.reduce((sum, node) => sum + Math.max(1, node.degree), 0);

    // Select nodes based on degree probability
    for (let i = 0; i < count && targets.length < nodes.length; i++) {
      let random = Math.random() * totalDegree;
      
      for (const node of nodes) {
        if (targets.includes(node.id)) continue;
        
        const degree = Math.max(1, node.degree);
        random -= degree;
        
        if (random <= 0) {
          targets.push(node.id);
          break;
        }
      }
    }

    return targets;
  }

  /**
   * Add random beliefs to network nodes
   */
  static addRandomBeliefs(graph: Graph, beliefCount: number): void {
    const beliefIds = Array.from({ length: beliefCount }, (_, i) => `belief_${i}`);
    
    graph.getNodes().forEach((node) => {
      beliefIds.forEach((beliefId) => {
        node.beliefState.beliefs.set(beliefId, Math.random());
      });
    });
  }

  /**
   * Generate network based on type
   */
  static generateNetwork(
    type: NetworkType,
    nodeCount: number,
    options?: {
      connectionProbability?: number;
      connectionsPerNode?: number;
      meanDegree?: number;
      rewiringProbability?: number;
    }
  ): Graph {
    switch (type) {
      case 'random':
        return this.generateRandomNetwork(
          nodeCount,
          options?.connectionProbability || 0.1
        );
      case 'scale-free':
        return this.generateScaleFreeNetwork(
          nodeCount,
          options?.connectionsPerNode || 3
        );
      case 'small-world':
        return this.generateSmallWorldNetwork(
          nodeCount,
          options?.meanDegree || 4,
          options?.rewiringProbability || 0.1
        );
      default:
        return this.generateRandomNetwork(nodeCount);
    }
  }

  /**
   * Calculate network statistics
   */
  static calculateNetworkStats(graph: Graph): {
    nodeCount: number;
    edgeCount: number;
    averageDegree: number;
    clusteringCoefficient: number;
    density: number;
  } {
    const nodeCount = graph.getNodeCount();
    const edgeCount = graph.getEdgeCount();
    const averageDegree = graph.getAverageDegree();
    const clusteringCoefficient = graph.getAverageClusteringCoefficient();
    const maxPossibleEdges = (nodeCount * (nodeCount - 1)) / 2;
    const density = maxPossibleEdges > 0 ? edgeCount / maxPossibleEdges : 0;

    return {
      nodeCount,
      edgeCount,
      averageDegree,
      clusteringCoefficient,
      density,
    };
  }
}
