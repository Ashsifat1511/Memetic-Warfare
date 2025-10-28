/**
 * Alpha-Beta Pruning Implementation
 * Minimax algorithm with alpha-beta pruning for game AI
 */

export interface GameState {
  networkState: any; // Network configuration
  playerResources: Map<string, number>; // Resources for each player
  deployedMemes: Map<string, any[]>; // Memes deployed by each player
  turn: number;
  currentPlayer: string;
}

export interface GameAction {
  type: 'deploy_meme' | 'evolve_strategy' | 'build_network' | 'fact_check' | 'research';
  playerId: string;
  targetNodes?: string[];
  memeId?: string;
  parameters?: Record<string, any>;
}

// Export aliases for worker compatibility
export type Action = GameAction;
export type ABGameState = GameState;

export interface EvaluationMetrics {
  influenceScore: number; // Total influence points
  nodeControl: number; // Percentage of nodes controlled
  resourceAdvantage: number; // Resource differential
  memeEffectiveness: number; // Quality of deployed memes
  networkPosition: number; // Strategic positioning in network
}

export class AlphaBetaPruning {
  private maxDepth: number;
  private nodesEvaluated: number;
  private pruneCount: number;
  private playerIds: string[];

  constructor(maxDepth: number = 4, playerIds: string[] = ['player', 'ai']) {
    this.maxDepth = maxDepth;
    this.nodesEvaluated = 0;
    this.pruneCount = 0;
    this.playerIds = playerIds;
  }

  /**
   * Main alpha-beta search function
   * Returns the best action for the current player
   */
  search(state: GameState, depth?: number): GameAction | null {
    this.nodesEvaluated = 0;
    this.pruneCount = 0;
    
    const searchDepth = depth || this.maxDepth;
    const isMaximizing = state.currentPlayer === this.playerIds[0];
    
    const [score, action] = this.alphaBeta(
      state,
      searchDepth,
      -Infinity,
      Infinity,
      isMaximizing
    );
    
    return action;
  }

  /**
   * Alpha-beta pruning recursive function
   */
  private alphaBeta(
    state: GameState,
    depth: number,
    alpha: number,
    beta: number,
    isMaximizing: boolean
  ): [number, GameAction | null] {
    this.nodesEvaluated++;
    
    // Terminal conditions
    if (depth === 0 || this.isTerminalState(state)) {
      return [this.evaluateState(state, this.playerIds[0]), null];
    }
    
    const possibleActions = this.generatePossibleActions(state);
    
    // Order moves for better pruning
    const orderedActions = this.orderActions(possibleActions, state);
    
    if (isMaximizing) {
      let maxScore = -Infinity;
      let bestAction: GameAction | null = null;
      
      for (const action of orderedActions) {
        const newState = this.applyAction(state, action);
        const [score] = this.alphaBeta(newState, depth - 1, alpha, beta, false);
        
        if (score > maxScore) {
          maxScore = score;
          bestAction = action;
        }
        
        alpha = Math.max(alpha, score);
        
        // Beta cutoff (pruning)
        if (beta <= alpha) {
          this.pruneCount++;
          break;
        }
      }
      
      return [maxScore, bestAction];
    } else {
      let minScore = Infinity;
      let bestAction: GameAction | null = null;
      
      for (const action of orderedActions) {
        const newState = this.applyAction(state, action);
        const [score] = this.alphaBeta(newState, depth - 1, alpha, beta, true);
        
        if (score < minScore) {
          minScore = score;
          bestAction = action;
        }
        
        beta = Math.min(beta, score);
        
        // Alpha cutoff (pruning)
        if (beta <= alpha) {
          this.pruneCount++;
          break;
        }
      }
      
      return [minScore, bestAction];
    }
  }

  /**
   * Evaluate game state for a player
   * Returns a score where higher is better for the player
   */
  private evaluateState(state: GameState, playerId: string): number {
    const metrics = this.calculateMetrics(state, playerId);
    
    // Weighted evaluation
    const score =
      metrics.influenceScore * 0.35 +
      metrics.nodeControl * 0.25 +
      metrics.resourceAdvantage * 0.15 +
      metrics.memeEffectiveness * 0.15 +
      metrics.networkPosition * 0.10;
    
    return score;
  }

  /**
   * Calculate evaluation metrics for a player
   */
  private calculateMetrics(state: GameState, playerId: string): EvaluationMetrics {
    // Influence score
    const playerInfluence = state.playerResources.get(`${playerId}_influence`) || 0;
    const opponentInfluence = state.playerResources.get(`${this.getOpponent(playerId)}_influence`) || 0;
    const influenceScore = (playerInfluence / (playerInfluence + opponentInfluence + 1)) * 100;
    
    // Node control (placeholder - would use actual network data)
    const controlledNodes = this.countControlledNodes(state, playerId);
    const totalNodes = this.getTotalNodes(state);
    const nodeControl = (controlledNodes / totalNodes) * 100;
    
    // Resource advantage
    const playerResources = this.getTotalResources(state, playerId);
    const opponentResources = this.getTotalResources(state, this.getOpponent(playerId));
    const resourceAdvantage = ((playerResources - opponentResources) / (playerResources + opponentResources + 1)) * 50 + 50;
    
    // Meme effectiveness
    const playerMemes = state.deployedMemes.get(playerId) || [];
    const memeEffectiveness = this.calculateMemeEffectiveness(playerMemes);
    
    // Network position
    const networkPosition = this.calculateNetworkPosition(state, playerId);
    
    return {
      influenceScore,
      nodeControl,
      resourceAdvantage,
      memeEffectiveness,
      networkPosition,
    };
  }

  /**
   * Generate all possible actions from current state
   */
  private generatePossibleActions(state: GameState): GameAction[] {
    const actions: GameAction[] = [];
    const currentPlayer = state.currentPlayer;
    
    // Deploy meme actions
    const deployableNodes = this.getDeployableNodes(state, currentPlayer);
    deployableNodes.forEach((nodeId) => {
      actions.push({
        type: 'deploy_meme',
        playerId: currentPlayer,
        targetNodes: [nodeId],
        memeId: 'meme_' + Math.random().toString(36).substr(2, 9),
      });
    });
    
    // Evolve strategy action
    if (this.canEvolveStrategy(state, currentPlayer)) {
      actions.push({
        type: 'evolve_strategy',
        playerId: currentPlayer,
      });
    }
    
    // Build network actions
    const buildableConnections = this.getBuildableConnections(state, currentPlayer);
    buildableConnections.forEach((connection) => {
      actions.push({
        type: 'build_network',
        playerId: currentPlayer,
        targetNodes: [connection.from, connection.to],
      });
    });
    
    // Fact-check actions
    const opponentMemes = state.deployedMemes.get(this.getOpponent(currentPlayer)) || [];
    if (opponentMemes.length > 0) {
      actions.push({
        type: 'fact_check',
        playerId: currentPlayer,
        memeId: opponentMemes[0].id,
      });
    }
    
    // Research action
    if (this.canResearch(state, currentPlayer)) {
      actions.push({
        type: 'research',
        playerId: currentPlayer,
      });
    }
    
    return actions;
  }

  /**
   * Order actions for better alpha-beta pruning
   * More promising actions first leads to more cutoffs
   */
  private orderActions(actions: GameAction[], state: GameState): GameAction[] {
    return actions.sort((a, b) => {
      const scoreA = this.estimateActionValue(a, state);
      const scoreB = this.estimateActionValue(b, state);
      return scoreB - scoreA;
    });
  }

  /**
   * Quick heuristic to estimate action value
   */
  private estimateActionValue(action: GameAction, state: GameState): number {
    switch (action.type) {
      case 'deploy_meme':
        return 5; // High priority
      case 'fact_check':
        return 4; // Counter opponent
      case 'build_network':
        return 3; // Strategic positioning
      case 'evolve_strategy':
        return 2; // Long-term benefit
      case 'research':
        return 1; // Long-term benefit
      default:
        return 0;
    }
  }

  /**
   * Apply an action to a state and return new state
   */
  private applyAction(state: GameState, action: GameAction): GameState {
    // Create a deep copy of the state
    const newState: GameState = {
      ...state,
      playerResources: new Map(state.playerResources),
      deployedMemes: new Map(state.deployedMemes),
      turn: state.turn + 1,
      currentPlayer: this.getOpponent(state.currentPlayer),
    };
    
    // Apply action effects
    switch (action.type) {
      case 'deploy_meme':
        this.applyDeployMeme(newState, action);
        break;
      case 'evolve_strategy':
        this.applyEvolveStrategy(newState, action);
        break;
      case 'build_network':
        this.applyBuildNetwork(newState, action);
        break;
      case 'fact_check':
        this.applyFactCheck(newState, action);
        break;
      case 'research':
        this.applyResearch(newState, action);
        break;
    }
    
    return newState;
  }

  /**
   * Check if state is terminal (game over)
   */
  private isTerminalState(state: GameState): boolean {
    // Check victory conditions (simplified)
    const player1Influence = state.playerResources.get(`${this.playerIds[0]}_influence`) || 0;
    const player2Influence = this.playerIds[1] ? state.playerResources.get(`${this.playerIds[1]}_influence`) || 0 : 0;
    
    // Influence victory
    if (player1Influence >= 10000 || player2Influence >= 10000) {
      return true;
    }
    
    // Max turns reached
    if (state.turn >= 100) {
      return true;
    }
    
    return false;
  }

  // Helper methods (simplified implementations)

  private getOpponent(playerId: string): string {
    return playerId === this.playerIds[0] ? this.playerIds[1] : this.playerIds[0];
  }

  private countControlledNodes(state: GameState, playerId: string): number {
    // Simplified - would use actual network analysis
    return Math.floor(Math.random() * 50) + 20;
  }

  private getTotalNodes(state: GameState): number {
    return 100; // Placeholder
  }

  private getTotalResources(state: GameState, playerId: string): number {
    let total = 0;
    state.playerResources.forEach((value, key) => {
      if (key.startsWith(playerId)) {
        total += value;
      }
    });
    return total;
  }

  private calculateMemeEffectiveness(memes: any[]): number {
    if (memes.length === 0) return 0;
    return memes.reduce((sum, meme) => sum + (meme.effectiveness || 0.5), 0) / memes.length * 100;
  }

  private calculateNetworkPosition(state: GameState, playerId: string): number {
    // Simplified - would analyze actual network centrality
    return 50 + Math.random() * 20;
  }

  private getDeployableNodes(state: GameState, playerId: string): string[] {
    // Simplified
    return ['node1', 'node2', 'node3'];
  }

  private canEvolveStrategy(state: GameState, playerId: string): boolean {
    const resources = state.playerResources.get(`${playerId}_resources`) || 0;
    return resources >= 100;
  }

  private getBuildableConnections(state: GameState, playerId: string): Array<{ from: string; to: string }> {
    return [{ from: 'node1', to: 'node2' }];
  }

  private canResearch(state: GameState, playerId: string): boolean {
    const resources = state.playerResources.get(`${playerId}_resources`) || 0;
    return resources >= 50;
  }

  private applyDeployMeme(state: GameState, action: GameAction): void {
    const playerMemes = state.deployedMemes.get(action.playerId) || [];
    playerMemes.push({ id: action.memeId, effectiveness: 0.6 });
    state.deployedMemes.set(action.playerId, playerMemes);
  }

  private applyEvolveStrategy(state: GameState, action: GameAction): void {
    // Increase meme effectiveness
  }

  private applyBuildNetwork(state: GameState, action: GameAction): void {
    // Strengthen connections
  }

  private applyFactCheck(state: GameState, action: GameAction): void {
    // Counter opponent meme
  }

  private applyResearch(state: GameState, action: GameAction): void {
    // Unlock new capabilities
  }

  /**
   * Get statistics about the search
   */
  getSearchStatistics(): { nodesEvaluated: number; pruneCount: number; efficiency: number } {
    const efficiency = this.pruneCount / (this.nodesEvaluated + this.pruneCount);
    return {
      nodesEvaluated: this.nodesEvaluated,
      pruneCount: this.pruneCount,
      efficiency,
    };
  }

  /**
   * Set maximum search depth
   */
  setMaxDepth(depth: number): void {
    this.maxDepth = depth;
  }
}

// Export alias for worker compatibility
export class AlphaBetaSearch extends AlphaBetaPruning {}
