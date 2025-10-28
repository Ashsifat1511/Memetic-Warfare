/**
 * Phase 7: AI Opponent Integration
 * AI player implementation with multiple difficulty levels and strategies
 */

import { AlphaBetaPruning, GameState, GameAction } from '../algorithms/alphabeta/alphaBeta';
import { MemeGenome } from '../algorithms/genetic/memeEvolution';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';
export type AIPersonality = 'aggressive' | 'defensive' | 'deceptive' | 'truthful' | 'adaptive';

export interface AIConfig {
  difficulty: DifficultyLevel;
  personality: AIPersonality;
  playerId: string;
  adaptiveLearning: boolean;
}

export interface AIStats {
  movesPlayed: number;
  avgThinkingTime: number;
  winRate: number;
  strategiesUsed: Map<string, number>;
  adaptationLevel: number;
}

/**
 * AI Player Class
 * Implements intelligent opponent with configurable difficulty and personality
 */
export class AIPlayer {
  private config: AIConfig;
  private alphaBeta: AlphaBetaPruning;
  private stats: AIStats;
  private playerStrategyHistory: Map<string, GameAction[]>;
  private adaptationRate: number;

  constructor(config: AIConfig) {
    this.config = config;
    
    // Set search depth based on difficulty
    const depthMap = {
      easy: 2,
      medium: 4,
      hard: 6,
      expert: 8,
    };
    
    this.alphaBeta = new AlphaBetaPruning(depthMap[config.difficulty]);
    
    this.stats = {
      movesPlayed: 0,
      avgThinkingTime: 0,
      winRate: 0,
      strategiesUsed: new Map(),
      adaptationLevel: 0,
    };
    
    this.playerStrategyHistory = new Map();
    this.adaptationRate = config.adaptiveLearning ? 0.1 : 0;
  }

  /**
   * Get AI's next move based on current game state
   */
  async selectAction(state: GameState): Promise<GameAction | null> {
    const startTime = Date.now();
    
    // Apply personality-based strategy modifications
    const modifiedState = this.applyPersonalityModifications(state);
    
    // Use alpha-beta search to find best move
    let action = this.alphaBeta.search(modifiedState);
    
    // Apply personality-based action filtering
    action = this.filterActionByPersonality(action, state);
    
    // Record statistics
    const thinkingTime = Date.now() - startTime;
    this.updateStats(thinkingTime, action);
    
    // Adaptive learning: Analyze opponent's strategy
    if (this.config.adaptiveLearning) {
      this.analyzeOpponentStrategy(state);
    }
    
    return action;
  }

  /**
   * Apply personality modifications to game state evaluation
   */
  private applyPersonalityModifications(state: GameState): GameState {
    const modified = { ...state };
    
    switch (this.config.personality) {
      case 'aggressive':
        // Prioritize offensive moves
        break;
        
      case 'defensive':
        // Prioritize defensive positioning
        break;
        
      case 'deceptive':
        // Use misleading memes and counter-information
        break;
        
      case 'truthful':
        // Focus on high-credibility memes
        break;
        
      case 'adaptive':
        // Adjust based on opponent's play style
        this.adaptToOpponent(modified);
        break;
    }
    
    return modified;
  }

  /**
   * Filter actions based on AI personality
   */
  private filterActionByPersonality(
    action: GameAction | null,
    state: GameState
  ): GameAction | null {
    if (!action) return null;
    
    switch (this.config.personality) {
      case 'aggressive':
        // Favor deploy_meme and build_network actions
        if (action.type === 'fact_check' && Math.random() > 0.3) {
          return this.generateAlternativeAction(state, ['deploy_meme', 'build_network']);
        }
        break;
        
      case 'defensive':
        // Favor fact_check and research actions
        if (action.type === 'deploy_meme' && Math.random() > 0.4) {
          return this.generateAlternativeAction(state, ['fact_check', 'research']);
        }
        break;
        
      case 'deceptive':
        // Use controversial memes more often
        if (action.type === 'deploy_meme') {
          // Modify meme parameters to be more controversial
        }
        break;
        
      case 'truthful':
        // Only deploy high-credibility memes
        if (action.type === 'deploy_meme' && Math.random() > 0.7) {
          return this.generateAlternativeAction(state, ['research', 'build_network']);
        }
        break;
    }
    
    return action;
  }

  /**
   * Generate an alternative action of specified types
   */
  private generateAlternativeAction(
    state: GameState,
    allowedTypes: GameAction['type'][]
  ): GameAction {
    const actionType = allowedTypes[Math.floor(Math.random() * allowedTypes.length)];
    
    return {
      type: actionType,
      playerId: this.config.playerId,
      targetNodes: this.selectTargetNodes(state, 3),
      parameters: {},
    };
  }

  /**
   * Select target nodes based on strategy
   */
  private selectTargetNodes(state: GameState, count: number): string[] {
    // Simple implementation: select random nodes
    // In full implementation, would use network analysis
    const allNodes = Array.from((state.networkState?.nodes || new Map()).keys()) as string[];
    const shuffled = allNodes.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  /**
   * Analyze opponent's strategy and adapt
   */
  private analyzeOpponentStrategy(state: GameState): void {
    const opponentId = this.getOpponentId(state);
    
    if (!this.playerStrategyHistory.has(opponentId)) {
      this.playerStrategyHistory.set(opponentId, []);
    }
    
    const history = this.playerStrategyHistory.get(opponentId)!;
    
    // Analyze patterns
    if (history.length > 5) {
      const recentActions = history.slice(-5);
      
      // Detect if opponent is aggressive (many deploy_meme actions)
      const aggressiveActions = recentActions.filter(a => a.type === 'deploy_meme').length;
      if (aggressiveActions > 3) {
        // Shift to defensive strategy
        this.stats.adaptationLevel = Math.min(1, this.stats.adaptationLevel + this.adaptationRate);
      }
      
      // Detect if opponent is defensive (many fact_check actions)
      const defensiveActions = recentActions.filter(a => a.type === 'fact_check').length;
      if (defensiveActions > 3) {
        // Shift to aggressive strategy
        this.stats.adaptationLevel = Math.min(1, this.stats.adaptationLevel + this.adaptationRate);
      }
    }
  }

  /**
   * Adapt AI behavior to opponent's play style
   */
  private adaptToOpponent(state: GameState): void {
    const opponentId = this.getOpponentId(state);
    const history = this.playerStrategyHistory.get(opponentId) || [];
    
    if (history.length < 3) return;
    
    // Count action types
    const actionCounts = new Map<GameAction['type'], number>();
    history.forEach(action => {
      actionCounts.set(action.type, (actionCounts.get(action.type) || 0) + 1);
    });
    
    // Adjust AI strategy based on opponent's most common actions
    const mostCommon = Array.from(actionCounts.entries())
      .sort((a, b) => b[1] - a[1])[0];
    
    if (mostCommon) {
      // Counter the opponent's strategy
      // This is a simplified counter-strategy system
    }
  }

  /**
   * Get opponent player ID
   */
  private getOpponentId(state: GameState): string {
    // Assume two-player game
    return state.currentPlayer === this.config.playerId
      ? 'player'
      : this.config.playerId;
  }

  /**
   * Update AI statistics
   */
  private updateStats(thinkingTime: number, action: GameAction | null): void {
    this.stats.movesPlayed++;
    
    // Update average thinking time
    this.stats.avgThinkingTime = 
      (this.stats.avgThinkingTime * (this.stats.movesPlayed - 1) + thinkingTime) / 
      this.stats.movesPlayed;
    
    // Record strategy used
    if (action) {
      this.stats.strategiesUsed.set(
        action.type,
        (this.stats.strategiesUsed.get(action.type) || 0) + 1
      );
    }
  }

  /**
   * Record opponent's action for adaptive learning
   */
  recordOpponentAction(playerId: string, action: GameAction): void {
    if (!this.playerStrategyHistory.has(playerId)) {
      this.playerStrategyHistory.set(playerId, []);
    }
    
    this.playerStrategyHistory.get(playerId)!.push(action);
    
    // Keep only last 20 actions
    if (this.playerStrategyHistory.get(playerId)!.length > 20) {
      this.playerStrategyHistory.get(playerId)!.shift();
    }
  }

  /**
   * Get AI statistics
   */
  getStats(): AIStats {
    return { ...this.stats };
  }

  /**
   * Get AI configuration
   */
  getConfig(): AIConfig {
    return { ...this.config };
  }

  /**
   * Update AI difficulty
   */
  setDifficulty(difficulty: DifficultyLevel): void {
    this.config.difficulty = difficulty;
    
    const depthMap = {
      easy: 2,
      medium: 4,
      hard: 6,
      expert: 8,
    };
    
    this.alphaBeta.setMaxDepth(depthMap[difficulty]);
  }

  /**
   * Update AI personality
   */
  setPersonality(personality: AIPersonality): void {
    this.config.personality = personality;
  }

  /**
   * Reset AI statistics
   */
  resetStats(): void {
    this.stats = {
      movesPlayed: 0,
      avgThinkingTime: 0,
      winRate: 0,
      strategiesUsed: new Map(),
      adaptationLevel: 0,
    };
  }

  /**
   * Suggest optimal meme genome based on current game state
   */
  suggestMemeGenome(state: GameState): MemeGenome {
    // Analyze current network state and suggest optimal meme characteristics
    const personality = this.config.personality;
    
    const baseGenome: MemeGenome = {
      virality: 0.5,
      credibility: 0.5,
      emotionalAppeal: 0.5,
      simplicity: 0.5,
      controversy: 0.5,
      novelty: 0.5,
      targetAlignment: 0,
      persistence: 0.5,
    };
    
    switch (personality) {
      case 'aggressive':
        return {
          ...baseGenome,
          virality: 0.8,
          emotionalAppeal: 0.7,
          controversy: 0.6,
        };
        
      case 'defensive':
        return {
          ...baseGenome,
          credibility: 0.8,
          persistence: 0.7,
          simplicity: 0.6,
        };
        
      case 'deceptive':
        return {
          ...baseGenome,
          controversy: 0.8,
          emotionalAppeal: 0.7,
          credibility: 0.3,
        };
        
      case 'truthful':
        return {
          ...baseGenome,
          credibility: 0.9,
          simplicity: 0.7,
          virality: 0.6,
        };
        
      case 'adaptive':
        // Analyze opponent's weaknesses
        return this.adaptMemeToOpponent(state, baseGenome);
    }
    
    return baseGenome;
  }

  /**
   * Adapt meme characteristics to counter opponent
   */
  private adaptMemeToOpponent(state: GameState, baseGenome: MemeGenome): MemeGenome {
    // Simplified adaptation logic
    // In full implementation, would analyze network state and opponent's memes
    
    return {
      ...baseGenome,
      virality: 0.7,
      credibility: 0.6,
      emotionalAppeal: 0.6,
    };
  }
}

/**
 * AI Manager - Handles multiple AI opponents
 */
export class AIManager {
  private aiPlayers: Map<string, AIPlayer>;
  
  constructor() {
    this.aiPlayers = new Map();
  }
  
  /**
   * Create a new AI player
   */
  createAI(config: AIConfig): AIPlayer {
    const ai = new AIPlayer(config);
    this.aiPlayers.set(config.playerId, ai);
    return ai;
  }
  
  /**
   * Get AI player by ID
   */
  getAI(playerId: string): AIPlayer | undefined {
    return this.aiPlayers.get(playerId);
  }
  
  /**
   * Remove AI player
   */
  removeAI(playerId: string): void {
    this.aiPlayers.delete(playerId);
  }
  
  /**
   * Get all AI players
   */
  getAllAIs(): AIPlayer[] {
    return Array.from(this.aiPlayers.values());
  }
}
