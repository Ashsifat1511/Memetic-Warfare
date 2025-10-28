/**
 * AI Worker - Offloads AI computation (Alpha-Beta pruning) to background thread
 * Prevents UI blocking during complex AI decision-making
 */

import { AlphaBetaSearch, GameState as ABGameState, Action } from '../algorithms/alphabeta/alphaBeta';

// Message types for communication
export interface AIWorkerMessage {
  type: 'compute' | 'cancel';
  payload?: {
    gameState: ABGameState;
    depth: number;
    playerId: string;
  };
}

export interface AIWorkerResponse {
  type: 'result' | 'error' | 'progress';
  payload?: {
    action: Action;
    value: number;
    nodesEvaluated?: number;
    pruned?: number;
    timeMs?: number;
  };
  error?: string;
  progress?: number;
}

// AI computation state
let currentComputation: Promise<any> | null = null;
let shouldCancel = false;

// Initialize Alpha-Beta search
const alphaBeta = new AlphaBetaSearch();

/**
 * Handle incoming messages from main thread
 */
self.onmessage = async (event: MessageEvent<AIWorkerMessage>) => {
  const { type, payload } = event.data;

  switch (type) {
    case 'compute':
      if (!payload) {
        self.postMessage({
          type: 'error',
          error: 'Missing payload for compute',
        } as AIWorkerResponse);
        return;
      }

      await handleCompute(payload.gameState, payload.depth, payload.playerId);
      break;

    case 'cancel':
      shouldCancel = true;
      break;

    default:
      self.postMessage({
        type: 'error',
        error: `Unknown message type: ${type}`,
      } as AIWorkerResponse);
  }
};

/**
 * Perform AI computation using Alpha-Beta pruning
 */
async function handleCompute(
  gameState: ABGameState,
  depth: number,
  playerId: string
): Promise<void> {
  shouldCancel = false;
  const startTime = Date.now();

  try {
    // Report progress
    self.postMessage({
      type: 'progress',
      progress: 0,
    } as AIWorkerResponse);

    // Perform search with cancellation check
    const result = alphaBeta.search(gameState, depth, playerId);

    // Check if cancelled
    if (shouldCancel) {
      return;
    }

    const timeMs = Date.now() - startTime;
    const stats = alphaBeta.getStatistics();

    // Report progress
    self.postMessage({
      type: 'progress',
      progress: 100,
    } as AIWorkerResponse);

    // Send result back to main thread
    self.postMessage({
      type: 'result',
      payload: {
        action: result.action,
        value: result.value,
        nodesEvaluated: stats.nodesEvaluated,
        pruned: stats.pruned,
        timeMs,
      },
    } as AIWorkerResponse);
  } catch (error) {
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as AIWorkerResponse);
  }
}

/**
 * Evaluate game state (helper for incremental computation)
 */
function evaluateState(state: ABGameState, playerId: string): number {
  // Simple heuristic evaluation
  // In real implementation, this would use more sophisticated metrics
  let score = 0;

  // Add influence score
  score += (state.playerResources[playerId]?.influence || 0) * 0.1;

  // Add credibility score
  score += (state.playerResources[playerId]?.credibility || 0) * 0.15;

  // Add research score
  score += (state.playerResources[playerId]?.research || 0) * 0.05;

  // Add controlled nodes score
  const controlledNodes = state.controlledNodes[playerId]?.length || 0;
  score += controlledNodes * 10;

  return score;
}

// Export for TypeScript (won't be used in worker context)
export default null;
