/**
 * Victory Conditions - Implementation of the 4 victory types
 */

import { store } from '../store';
import { updateVictoryProgress, Player } from '../store/gameSlice';
import { Graph } from '../network/graphStructure';
import { PropagationEngine } from '../network/propagationEngine';

export interface VictoryCheck {
  achieved: boolean;
  progress: number;
  message: string;
}

export interface VictoryStatus {
  influence: VictoryCheck;
  domination: VictoryCheck;
  truth: VictoryCheck;
  conversion: VictoryCheck;
}

export class VictoryConditions {
  private graph: Graph;
  private propagationEngine: PropagationEngine;

  // Victory thresholds
  private readonly INFLUENCE_THRESHOLD = 10000;
  private readonly DOMINATION_THRESHOLD = 0.75; // 75% of nodes
  private readonly TRUTH_THRESHOLD = 20; // 20 successful fact-checks
  private readonly CONVERSION_THRESHOLD = 5; // 5 strongly opposed nodes

  constructor(graph: Graph, propagationEngine: PropagationEngine) {
    this.graph = graph;
    this.propagationEngine = propagationEngine;
  }

  /**
   * Check all victory conditions for a player
   */
  checkVictoryConditions(playerId: string): VictoryStatus {
    const state = store.getState();
    const player = state.game.players.find((p) => p.id === playerId);

    if (!player) {
      throw new Error('Player not found');
    }

    const status: VictoryStatus = {
      influence: this.checkInfluenceVictory(player),
      domination: this.checkDominationVictory(player),
      truth: this.checkTruthVictory(player),
      conversion: this.checkConversionVictory(player),
    };

    // Update store with progress
    store.dispatch(
      updateVictoryProgress({
        playerId,
        progress: {
          influence: { current: player.resources.influence, target: this.INFLUENCE_THRESHOLD },
          domination: { current: 0, target: Math.ceil(this.graph.nodes.size * this.DOMINATION_THRESHOLD) },
          truth: { current: player.stats.factChecksSuccessful, target: this.TRUTH_THRESHOLD },
          conversion: { current: 0, target: this.CONVERSION_THRESHOLD },
        },
      })
    );

    return status;
  }

  /**
   * Victory Type 1: Influence Victory
   * Accumulate 10,000 influence points
   */
  private checkInfluenceVictory(player: Player): VictoryCheck {
    const influence = player.resources.influence;
    const progress = Math.min(influence / this.INFLUENCE_THRESHOLD, 1.0);

    return {
      achieved: influence >= this.INFLUENCE_THRESHOLD,
      progress,
      message: `${influence.toLocaleString()} / ${this.INFLUENCE_THRESHOLD.toLocaleString()} influence points`,
    };
  }

  /**
   * Victory Type 2: Domination Victory
   * Control 75% of network nodes
   */
  private checkDominationVictory(player: Player): VictoryCheck {
    const totalNodes = this.graph.nodes.size;
    let controlledNodes = 0;

    // Count nodes where player's memes dominate
    this.graph.nodes.forEach((node) => {
      let maxBelief = 0;
      let dominantPlayerId = '';

      // Check each player's memes at this node
      const state = store.getState();
      Object.values(state.meme.activeMemes).forEach((meme: any) => {
        if (meme.ownerId === player.id && meme.infectedNodes.includes(node.id)) {
          const belief = node.beliefState.beliefs.get(player.id) || 0;
          if (belief > maxBelief) {
            maxBelief = belief;
            dominantPlayerId = player.id;
          }
        }
      });

      if (dominantPlayerId === player.id && maxBelief > 0.5) {
        controlledNodes++;
      }
    });

    const progress = totalNodes > 0 ? controlledNodes / (totalNodes * this.DOMINATION_THRESHOLD) : 0;

    return {
      achieved: progress >= 1.0,
      progress: Math.min(progress, 1.0),
      message: `${controlledNodes} / ${Math.ceil(totalNodes * this.DOMINATION_THRESHOLD)} nodes controlled`,
    };
  }

  /**
   * Victory Type 3: Truth Victory
   * Successfully fact-check 20 claims
   */
  private checkTruthVictory(player: Player): VictoryCheck {
    const factChecks = player.stats.factChecksSuccessful;
    const progress = Math.min(factChecks / this.TRUTH_THRESHOLD, 1.0);

    return {
      achieved: factChecks >= this.TRUTH_THRESHOLD,
      progress,
      message: `${factChecks} / ${this.TRUTH_THRESHOLD} successful fact-checks`,
    };
  }

  /**
   * Victory Type 4: Conversion Victory
   * Convert 5 strongly opposed nodes to your side
   */
  private checkConversionVictory(player: Player): VictoryCheck {
    let conversions = 0;

    // Find nodes that were strongly opposed but are now aligned
    this.graph.nodes.forEach((node) => {
      const playerBelief = node.beliefState.beliefs.get(player.id) || 0;
      
      // Check if node is now strongly aligned with player (belief > 0.7)
      if (playerBelief > 0.7) {
        // Check if node was previously opposed to other players
        let wasOpposed = false;
        const state = store.getState();
        
        state.game.players.forEach((otherPlayer) => {
          if (otherPlayer.id !== player.id) {
            const otherBelief = node.beliefState.beliefs.get(otherPlayer.id) || 0;
            // If this node had strong belief in another player (> 0.6) and now supports current player
            if (otherBelief > 0.6 && playerBelief > otherBelief) {
              wasOpposed = true;
            }
          }
        });

        if (wasOpposed) {
          conversions++;
        }
      }
    });

    const progress = Math.min(conversions / this.CONVERSION_THRESHOLD, 1.0);

    return {
      achieved: conversions >= this.CONVERSION_THRESHOLD,
      progress,
      message: `${conversions} / ${this.CONVERSION_THRESHOLD} conversions`,
    };
  }

  /**
   * Check if any player has won
   */
  checkForWinner(): { hasWinner: boolean; winnerId?: string; victoryType?: string } {
    const state = store.getState();

    for (const player of state.game.players) {
      const status = this.checkVictoryConditions(player.id);

      if (status.influence.achieved) {
        return { hasWinner: true, winnerId: player.id, victoryType: 'influence' };
      }
      if (status.domination.achieved) {
        return { hasWinner: true, winnerId: player.id, victoryType: 'domination' };
      }
      if (status.truth.achieved) {
        return { hasWinner: true, winnerId: player.id, victoryType: 'truth' };
      }
      if (status.conversion.achieved) {
        return { hasWinner: true, winnerId: player.id, victoryType: 'conversion' };
      }
    }

    return { hasWinner: false };
  }

  /**
   * Get victory type description
   */
  getVictoryDescription(type: string): string {
    const descriptions: { [key: string]: string } = {
      influence: 'Accumulated 10,000 influence points through meme deployment and network control',
      domination: 'Controlled 75% of network nodes through belief dominance',
      truth: 'Successfully fact-checked 20 false claims, establishing credibility',
      conversion: 'Converted 5 strongly opposed nodes to your ideology',
    };
    return descriptions[type] || 'Unknown victory type';
  }

  /**
   * Calculate overall progress for UI display
   */
  getOverallProgress(playerId: string): number {
    const status = this.checkVictoryConditions(playerId);
    const avgProgress = (
      status.influence.progress +
      status.domination.progress +
      status.truth.progress +
      status.conversion.progress
    ) / 4;
    return avgProgress;
  }

  /**
   * Get closest victory path for player
   */
  getClosestVictory(playerId: string): { type: string; progress: number; message: string } {
    const status = this.checkVictoryConditions(playerId);
    
    const victories = [
      { type: 'influence', ...status.influence },
      { type: 'domination', ...status.domination },
      { type: 'truth', ...status.truth },
      { type: 'conversion', ...status.conversion },
    ];

    // Sort by progress (descending)
    victories.sort((a, b) => b.progress - a.progress);

    return victories[0];
  }

  /**
   * Award victory bonuses based on type
   */
  awardVictoryBonus(playerId: string, victoryType: string): void {
    const state = store.getState();
    const player = state.game.players.find((p) => p.id === playerId);
    
    if (!player) return;

    // Award different bonuses based on victory type
    const bonuses: { [key: string]: Partial<Player['resources']> } = {
      influence: { influence: 5000, credibility: 1000 },
      domination: { influence: 3000, credibility: 2000 },
      truth: { credibility: 5000, research: 1000 },
      conversion: { influence: 2000, credibility: 3000 },
    };

    const bonus = bonuses[victoryType];
    if (bonus) {
      // Apply bonuses (would need to implement in gameSlice)
      console.log(`Victory bonus for ${playerId}:`, bonus);
    }
  }
}
