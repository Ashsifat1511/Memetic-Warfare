/**
 * Game Manager - Central coordinator for all game systems
 */

import { store } from '../store';
import {
  initializeGame,
  nextTurn,
  endGame as endGameAction,
  pauseGame as pauseGameAction,
  resumeGame as resumeGameAction,
  resetGame as resetGameAction,
} from '../store/gameSlice';
import { addNotification } from '../store/uiSlice';
import { Graph, Node } from '../network/graphStructure';
import { NetworkGenerator } from '../network/networkGenerator';
import { PropagationEngine } from '../network/propagationEngine';
import { NetworkRenderer, RenderConfig } from '../network/networkRenderer';
import { GameLoop } from './gameLoop';
import { PlayerActions, ActionResult } from './playerActions';
import { VictoryConditions, VictoryStatus } from './victoryConditions';

export interface GameConfig {
  playerCount: number;
  networkSize: number;
  networkType: 'scale-free' | 'small-world' | 'random';
  turnLimit?: number;
  aiDifficulty?: 'easy' | 'medium' | 'hard';
}

export class GameManager {
  private graph: Graph;
  private propagationEngine: PropagationEngine;
  private networkRenderer: NetworkRenderer | null = null;
  private gameLoop: GameLoop;
  private playerActions: PlayerActions;
  private victoryConditions: VictoryConditions;
  private config: GameConfig;
  private isRunning: boolean = false;

  constructor(config: GameConfig) {
    this.config = config;
    
    // Initialize graph
    this.graph = new Graph();
    
    // Generate network based on config
    this.generateNetwork();
    
    // Initialize propagation engine
    this.propagationEngine = new PropagationEngine(this.graph);
    
    // Initialize game systems
    this.gameLoop = new GameLoop(this.graph);
    this.playerActions = new PlayerActions(this.graph, this.propagationEngine);
    this.victoryConditions = new VictoryConditions(this.graph, this.propagationEngine);
  }

  /**
   * Generate network based on configuration
   */
  private generateNetwork(): void {
    switch (this.config.networkType) {
      case 'scale-free':
        this.graph = NetworkGenerator.generateScaleFreeNetwork(this.config.networkSize, 3);
        break;
      case 'small-world':
        this.graph = NetworkGenerator.generateSmallWorldNetwork(this.config.networkSize, 4, 0.1);
        break;
      case 'random':
        this.graph = NetworkGenerator.generateRandomNetwork(this.config.networkSize, 0.05);
        break;
      default:
        this.graph = NetworkGenerator.generateScaleFreeNetwork(this.config.networkSize, 3);
    }
    
    console.log(`Generated ${this.config.networkType} network with ${this.graph.nodes.size} nodes`);
  }

  /**
   * Initialize network visualization
   */
  initializeRenderer(container: HTMLElement): void {
    this.networkRenderer = new NetworkRenderer(container);
    // Set graph after initialization
    this.networkRenderer['graph'] = this.graph;
    console.log('Network renderer initialized');
  }

  /**
   * Start the game
   */
  async startGame(): Promise<void> {
    // Create players
    const players: any[] = [];
    for (let i = 0; i < this.config.playerCount; i++) {
      players.push({
        id: `player_${i}`,
        name: `Player ${i + 1}`,
        isAI: i > 0, // Player 0 is human, rest are AI
        resources: { influence: 1000, credibility: 500, research: 200 },
        stats: { memesDeployed: 0, nodesInfluenced: 0, factChecksSuccessful: 0 },
      });
    }

    // Dispatch Redux action to initialize game state
    store.dispatch(
      initializeGame({
        players,
        settings: {
          maxTurns: this.config.turnLimit || 100,
          networkType: this.config.networkType,
          networkSize: this.config.networkSize,
          difficulty: this.config.aiDifficulty || 'medium',
          startingResources: 1000,
        },
      })
    );
    
    this.isRunning = true;
    
    store.dispatch(
      addNotification({
        type: 'info',
        title: 'Game Started',
        message: `Memetic Warfare begins with ${this.config.playerCount} players!`,
      })
    );

    console.log('Game started');
  }

  /**
   * Execute player action
   */
  async executePlayerAction(
    playerId: string,
    action: string,
    params: any
  ): Promise<ActionResult> {
    // Validate player can act
    const canAct = this.playerActions.canPerformAction(
      playerId,
      action as any
    );
    
    if (!canAct.canPerform) {
      return {
        success: false,
        message: canAct.reason || 'Cannot perform action',
      };
    }

    let result: ActionResult;

    // Execute action
    switch (action) {
      case 'deploy':
        result = await this.playerActions.deployMeme(
          playerId,
          params.targetNodes,
          params.memeGenome
        );
        break;
      case 'evolve':
        result = await this.playerActions.evolveStrategy(playerId);
        break;
      case 'build':
        result = await this.playerActions.buildNetwork(
          playerId,
          params.sourceNode,
          params.targetNode
        );
        break;
      case 'factcheck':
        result = await this.playerActions.factCheck(playerId, params.targetMemeId);
        break;
      case 'research':
        result = await this.playerActions.research(playerId);
        break;
      default:
        result = {
          success: false,
          message: 'Unknown action',
        };
    }

    return result;
  }

  /**
   * End current turn and advance to next
   */
  async endCurrentTurn(): Promise<void> {
    const state = store.getState();
    
    if (!this.isRunning || state.game.phase !== 'playing') {
      return;
    }

    // Execute turn through game loop
    await this.gameLoop.executeTurn();

    // Check victory conditions
    const winner = this.victoryConditions.checkForWinner();
    
    if (winner.hasWinner) {
      this.endGame(winner.winnerId!, winner.victoryType!);
      return;
    }

    // Advance to next player
    store.dispatch(nextTurn());

    // Check turn limit
    if (this.config.turnLimit && state.game.turn >= this.config.turnLimit) {
      this.endGame(undefined, 'turn-limit');
    }
  }

  /**
   * End the game
   */
  private endGame(winnerId?: string, victoryType?: string): void {
    this.isRunning = false;
    
    if (winnerId) {
      store.dispatch(endGameAction({ winnerId }));
      
      const description = this.victoryConditions.getVictoryDescription(victoryType!);
      
      store.dispatch(
        addNotification({
          type: 'success',
          title: 'Victory!',
          message: `Player ${winnerId} wins by ${victoryType}! ${description}`,
        })
      );
      
      // Award victory bonus
      this.victoryConditions.awardVictoryBonus(winnerId, victoryType!);
    } else {
      store.dispatch(endGameAction({ winnerId: '' }));
      
      store.dispatch(
        addNotification({
          type: 'info',
          title: 'Game Over',
          message: 'Turn limit reached. No winner.',
        })
      );
    }

    console.log('Game ended:', { winnerId, victoryType });
  }

  /**
   * Get victory status for all players
   */
  getVictoryStatus(): { [playerId: string]: VictoryStatus } {
    const state = store.getState();
    const status: { [playerId: string]: VictoryStatus } = {};
    
    state.game.players.forEach((player) => {
      status[player.id] = this.victoryConditions.checkVictoryConditions(player.id);
    });
    
    return status;
  }

  /**
   * Get current game state
   */
  getGameState() {
    return {
      isRunning: this.isRunning,
      graph: this.graph,
      config: this.config,
      state: store.getState(),
    };
  }

  /**
   * Pause the game
   */
  pauseGame(): void {
    this.isRunning = false;
    store.dispatch(pauseGameAction());
    
    store.dispatch(
      addNotification({
        type: 'info',
        title: 'Game Paused',
        message: 'Game has been paused',
      })
    );
  }

  /**
   * Resume the game
   */
  resumeGame(): void {
    this.isRunning = true;
    store.dispatch(resumeGameAction());
    
    store.dispatch(
      addNotification({
        type: 'info',
        title: 'Game Resumed',
        message: 'Game has been resumed',
      })
    );
  }

  /**
   * Reset the game
   */
  resetGame(): void {
    this.isRunning = false;
    
    // Clear graph
    this.graph = new Graph();
    this.generateNetwork();
    
    // Reinitialize systems
    this.propagationEngine = new PropagationEngine(this.graph);
    this.gameLoop = new GameLoop(this.graph);
    this.playerActions = new PlayerActions(this.graph, this.propagationEngine);
    this.victoryConditions = new VictoryConditions(this.graph, this.propagationEngine);
    
    // Clear renderer if exists
    if (this.networkRenderer) {
      this.networkRenderer = null;
    }
    
    store.dispatch(
      addNotification({
        type: 'info',
        title: 'Game Reset',
        message: 'Starting new game...',
      })
    );
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    this.isRunning = false;
    this.networkRenderer = null;
  }
}
