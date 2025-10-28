/**
 * Game Loop - Core game logic and turn management
 */

import { store } from '../store';
import {
  nextTurn,
  checkVictoryConditions,
  updateVictoryProgress,
  recordAction,
  Player,
} from '../store/gameSlice';
import { Graph } from '../network/graphStructure';
import { PropagationEngine } from '../network/propagationEngine';

export class GameLoop {
  private graph: Graph;
  private propagationEngine: PropagationEngine;
  private isRunning: boolean;
  private turnTimer: NodeJS.Timeout | null;

  constructor(graph: Graph) {
    this.graph = graph;
    this.propagationEngine = new PropagationEngine(graph);
    this.isRunning = false;
    this.turnTimer = null;
  }

  /**
   * Start the game loop
   */
  start(): void {
    this.isRunning = true;
    console.log('Game loop started');
  }

  /**
   * Stop the game loop
   */
  stop(): void {
    this.isRunning = false;
    if (this.turnTimer) {
      clearTimeout(this.turnTimer);
      this.turnTimer = null;
    }
    console.log('Game loop stopped');
  }

  /**
   * Execute one turn
   */
  executeTurn(): void {
    if (!this.isRunning) return;

    const state = store.getState();
    const currentPlayer = state.game.players.find(
      (p) => p.id === state.game.currentPlayerId
    );

    if (!currentPlayer) return;

    console.log(`Turn ${state.game.turn} - Player: ${currentPlayer.name}`);

    // Update propagation for all active memes
    this.updateMemePropagation();

    // Update victory progress
    this.updateVictoryConditions();

    // Check victory conditions
    store.dispatch(checkVictoryConditions());

    // If game ended, stop the loop
    if (store.getState().game.phase === 'ended') {
      this.stop();
      return;
    }
  }

  /**
   * End turn and move to next player
   */
  endTurn(): void {
    const state = store.getState();
    
    // Record turn completion
    console.log(`Turn ${state.game.turn} ended for ${state.game.currentPlayerId}`);

    // Move to next turn
    store.dispatch(nextTurn());

    // Execute AI turn if next player is AI
    const newState = store.getState();
    const nextPlayer = newState.game.players.find(
      (p) => p.id === newState.game.currentPlayerId
    );

    if (nextPlayer?.type === 'ai') {
      // Delay AI turn for better UX
      this.turnTimer = setTimeout(() => {
        this.executeAITurn(nextPlayer);
      }, 1000);
    }
  }

  /**
   * Execute AI turn
   */
  private executeAITurn(player: Player): void {
    console.log(`AI ${player.name} is thinking...`);
    
    // AI decision making would be integrated here
    // For now, just end turn after a delay
    setTimeout(() => {
      this.endTurn();
    }, 2000);
  }

  /**
   * Update meme propagation
   */
  private updateMemePropagation(): void {
    const state = store.getState();
    const activeMemes = state.meme.activeMemes;

    Object.values(activeMemes).forEach((meme) => {
      // Simulate one step of propagation
      try {
        const propagationState = this.propagationEngine.getPropagationState(meme.id);
        if (propagationState) {
          this.propagationEngine.propagateStep(meme.id);
        }
      } catch (error) {
        console.error(`Error propagating meme ${meme.id}:`, error);
      }
    });
  }

  /**
   * Update victory conditions for all players
   */
  private updateVictoryConditions(): void {
    const state = store.getState();
    const networkNodes = Object.values(state.network.nodes);
    const totalNodes = networkNodes.length;

    state.game.players.forEach((player) => {
      // Calculate domination percentage
      const controlledNodes = networkNodes.filter((node) => {
        // Check if player has strong influence on this node
        const playerMemes = Object.values(state.meme.activeMemes).filter(
          (m) => m.ownerId === player.id
        );
        
        return playerMemes.some((meme) =>
          meme.infectedNodes.includes(node.id)
        );
      });

      const dominationPercent = (controlledNodes.length / totalNodes) * 100;

      // Update victory progress
      store.dispatch(
        updateVictoryProgress({
          playerId: player.id,
          progress: {
            influence: {
              current: player.resources.influence,
              target: 10000,
            },
            domination: {
              current: dominationPercent,
              target: 75,
            },
            truth: {
              current: player.stats.factChecksSuccessful,
              target: 20,
            },
            conversion: {
              current: player.stats.conversionsAchieved,
              target: 5,
            },
          },
        })
      );
    });
  }

  /**
   * Update graph (when network changes)
   */
  updateGraph(newGraph: Graph): void {
    this.graph = newGraph;
    this.propagationEngine.updateGraph(newGraph);
  }

  /**
   * Get current game state summary
   */
  getGameState(): {
    turn: number;
    currentPlayer: string;
    phase: string;
    isRunning: boolean;
  } {
    const state = store.getState();
    return {
      turn: state.game.turn,
      currentPlayer: state.game.currentPlayerId,
      phase: state.game.phase,
      isRunning: this.isRunning,
    };
  }

  /**
   * Get propagation engine (for external access)
   */
  getPropagationEngine(): PropagationEngine {
    return this.propagationEngine;
  }
}
