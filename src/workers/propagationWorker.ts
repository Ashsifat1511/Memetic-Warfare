/**
 * Propagation Worker - Offloads network propagation simulation to background thread
 * Handles meme spreading calculations without blocking the UI
 */

import { PropagationEngine, Meme, PropagationState } from '../network/propagationEngine';
import { Graph, Node } from '../network/graphStructure';

// Message types
export interface PropagationWorkerMessage {
  type: 'initialize' | 'step' | 'deploy' | 'getState' | 'cancel';
  payload?: {
    graphData?: {
      nodes: Array<{ id: string; beliefState: any }>;
      edges: Array<{ id: string; source: string; target: string; strength: number }>;
    };
    meme?: Meme;
    targetNodes?: string[];
    steps?: number;
  };
}

export interface PropagationWorkerResponse {
  type: 'result' | 'error' | 'progress' | 'initialized';
  payload?: {
    state?: PropagationState;
    cascades?: Array<{
      memeId: string;
      size: number;
      duration: number;
    }>;
    echoChambers?: string[][];
    polarization?: number;
    infectedNodes?: string[];
    step?: number;
  };
  error?: string;
  progress?: number;
}

// Propagation state
let propagationEngine: PropagationEngine | null = null;
let graph: Graph | null = null;
let shouldCancel = false;

/**
 * Handle incoming messages
 */
self.onmessage = async (event: MessageEvent<PropagationWorkerMessage>) => {
  const { type, payload } = event.data;

  switch (type) {
    case 'initialize':
      if (!payload?.graphData) {
        self.postMessage({
          type: 'error',
          error: 'Missing graph data for initialization',
        } as PropagationWorkerResponse);
        return;
      }
      handleInitialize(payload.graphData);
      break;

    case 'step':
      if (!propagationEngine) {
        self.postMessage({
          type: 'error',
          error: 'Propagation engine not initialized',
        } as PropagationWorkerResponse);
        return;
      }
      await handleStep(payload?.steps || 1);
      break;

    case 'deploy':
      if (!propagationEngine || !payload?.meme || !payload?.targetNodes) {
        self.postMessage({
          type: 'error',
          error: 'Missing required data for meme deployment',
        } as PropagationWorkerResponse);
        return;
      }
      handleDeploy(payload.meme, payload.targetNodes);
      break;

    case 'getState':
      handleGetState();
      break;

    case 'cancel':
      shouldCancel = true;
      break;

    default:
      self.postMessage({
        type: 'error',
        error: `Unknown message type: ${type}`,
      } as PropagationWorkerResponse);
  }
};

/**
 * Initialize the propagation engine with graph data
 */
function handleInitialize(graphData: {
  nodes: Array<{ id: string; beliefState: any }>;
  edges: Array<{ id: string; source: string; target: string; strength: number }>;
}): void {
  try {
    // Reconstruct graph
    graph = new Graph();

    // Add nodes
    graphData.nodes.forEach((nodeData) => {
      const node = new Node(nodeData.id);
      node.beliefState = nodeData.beliefState;
      graph!.addNode(node);
    });

    // Add edges
    graphData.edges.forEach((edgeData) => {
      const sourceNode = graph!.nodes.get(edgeData.source);
      const targetNode = graph!.nodes.get(edgeData.target);
      if (sourceNode && targetNode) {
        sourceNode.addNeighbor(targetNode, edgeData.strength);
      }
    });

    // Initialize propagation engine
    propagationEngine = new PropagationEngine(graph);

    self.postMessage({
      type: 'initialized',
      payload: {
        state: propagationEngine.getState(),
      },
    } as PropagationWorkerResponse);
  } catch (error) {
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : 'Initialization failed',
    } as PropagationWorkerResponse);
  }
}

/**
 * Step the propagation simulation
 */
async function handleStep(steps: number): Promise<void> {
  if (!propagationEngine) return;

  shouldCancel = false;

  try {
    for (let i = 0; i < steps; i++) {
      if (shouldCancel) break;

      // Step the simulation
      propagationEngine.step();

      // Report progress
      const progress = ((i + 1) / steps) * 100;
      self.postMessage({
        type: 'progress',
        progress,
        payload: {
          step: i + 1,
        },
      } as PropagationWorkerResponse);

      // Send state update every 10 steps or at the end
      if ((i + 1) % 10 === 0 || i === steps - 1) {
        const state = propagationEngine.getState();
        const cascades = propagationEngine.detectCascades();
        const echoChambers = propagationEngine.detectEchoChambers(0.7);
        const polarization = propagationEngine.calculatePolarization();

        self.postMessage({
          type: 'result',
          payload: {
            state,
            cascades,
            echoChambers,
            polarization,
            step: i + 1,
          },
        } as PropagationWorkerResponse);
      }

      // Small delay to prevent blocking
      if (i % 5 === 0) {
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    }
  } catch (error) {
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : 'Step failed',
    } as PropagationWorkerResponse);
  }
}

/**
 * Deploy a meme to target nodes
 */
function handleDeploy(meme: Meme, targetNodes: string[]): void {
  if (!propagationEngine) return;

  try {
    propagationEngine.deployMeme(meme, targetNodes);

    const state = propagationEngine.getState();
    const infectedNodes = state.memes[meme.id]?.infected || [];

    self.postMessage({
      type: 'result',
      payload: {
        state,
        infectedNodes,
      },
    } as PropagationWorkerResponse);
  } catch (error) {
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : 'Deployment failed',
    } as PropagationWorkerResponse);
  }
}

/**
 * Get current propagation state
 */
function handleGetState(): void {
  if (!propagationEngine) {
    self.postMessage({
      type: 'error',
      error: 'Propagation engine not initialized',
    } as PropagationWorkerResponse);
    return;
  }

  const state = propagationEngine.getState();
  const cascades = propagationEngine.detectCascades();
  const echoChambers = propagationEngine.detectEchoChambers(0.7);
  const polarization = propagationEngine.calculatePolarization();

  self.postMessage({
    type: 'result',
    payload: {
      state,
      cascades,
      echoChambers,
      polarization,
    },
  } as PropagationWorkerResponse);
}

// Export for TypeScript
export default null;
