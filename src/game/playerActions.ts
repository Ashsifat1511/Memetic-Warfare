/**
 * Player Actions - Implementation of all 5 player actions
 */

import { store } from '../store';
import {
  updatePlayerResources,
  updatePlayerStats,
  recordAction,
  Player,
} from '../store/gameSlice';
import {
  deployMeme,
  updateMemeSpread,
  evolveMeme,
  DeployedMeme,
} from '../store/memeSlice';
import { strengthenConnection, updateNodeBelief } from '../store/networkSlice';
import { addNotification } from '../store/uiSlice';
import { Graph } from '../network/graphStructure';
import { PropagationEngine, Meme } from '../network/propagationEngine';
import { MemeEvolution } from '../algorithms/genetic/memeEvolution';
import { GeneticAlgorithmConfig } from '../algorithms/genetic/geneticAlgorithm';
import { FactChecker, Claim } from '../algorithms/fol/factChecker';

export interface ActionResult {
  success: boolean;
  message: string;
  data?: any;
}

export class PlayerActions {
  private graph: Graph;
  private propagationEngine: PropagationEngine;
  private memeEvolution: MemeEvolution;
  private factChecker: FactChecker;

  constructor(graph: Graph, propagationEngine: PropagationEngine) {
    this.graph = graph;
    this.propagationEngine = propagationEngine;
    
    // Initialize meme evolution
    const gaConfig: GeneticAlgorithmConfig = {
      populationSize: 20,
      mutationRate: 0.1,
      crossoverRate: 0.8,
      elitismCount: 2,
      maxGenerations: 50,
    };
    this.memeEvolution = new MemeEvolution(gaConfig);
    this.memeEvolution.initializeMemePopulation();
    
    // Initialize fact checker
    this.factChecker = new FactChecker();
  }

  /**
   * Action 1: Deploy Meme
   * Deploy a meme to target nodes in the network
   */
  async deployMeme(
    playerId: string,
    targetNodeIds: string[],
    memeGenome?: any
  ): Promise<ActionResult> {
    const state = store.getState();
    const player = state.game.players.find((p) => p.id === playerId);

    if (!player) {
      return { success: false, message: 'Player not found' };
    }

    // Check if player has enough resources
    const cost = 100;
    if (player.resources.influence < cost) {
      return { success: false, message: 'Not enough influence points' };
    }

    // Use best evolved meme or create new one
    const genome = memeGenome || this.memeEvolution.getBestMeme();
    if (!genome) {
      return { success: false, message: 'No meme available' };
    }

    // Create deployed meme
    const memeId = `meme_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const deployedMeme: DeployedMeme = {
      id: memeId,
      genome,
      ownerId: playerId,
      deployedNodes: targetNodeIds,
      infectedNodes: [...targetNodeIds],
      exposedNodes: [...targetNodeIds],
      immuneNodes: [],
      generation: 0,
      createdAt: Date.now(),
      effectiveness: 0.5,
    };

    // Deploy to propagation engine
    const meme: Meme = {
      id: memeId,
      name: `Meme ${memeId.substr(-6)}`,
      virality: genome.virality,
      credibility: genome.credibility,
      targetAlignment: genome.targetAlignment,
      infectionProbability: genome.virality * 0.3,
      recoveryProbability: 0.05,
    };

    this.propagationEngine.deployMeme(meme, targetNodeIds);

    // Update store
    store.dispatch(deployMeme({ meme: deployedMeme }));
    store.dispatch(
      updatePlayerResources({
        playerId,
        resources: { influence: player.resources.influence - cost },
      })
    );
    store.dispatch(
      updatePlayerStats({
        playerId,
        stats: { memesDeployed: player.stats.memesDeployed + 1 },
      })
    );
    store.dispatch(recordAction({ playerId, actionType: 'deploy_meme' }));

    // Show notification
    store.dispatch(
      addNotification({
        type: 'success',
        title: 'Meme Deployed',
        message: `Deployed meme to ${targetNodeIds.length} nodes`,
      })
    );

    return {
      success: true,
      message: 'Meme deployed successfully',
      data: { memeId, targetNodes: targetNodeIds },
    };
  }

  /**
   * Action 2: Evolve Strategy
   * Use genetic algorithm to evolve better memes
   */
  async evolveStrategy(playerId: string): Promise<ActionResult> {
    const state = store.getState();
    const player = state.game.players.find((p) => p.id === playerId);

    if (!player) {
      return { success: false, message: 'Player not found' };
    }

    // Check if player has enough resources
    const cost = 200;
    if (player.resources.research < cost) {
      return { success: false, message: 'Not enough research points' };
    }

    // Evolve memes
    const newGenome = this.memeEvolution.evolveMemes('tournament', 'two-point', 'gaussian');

    // Update store
    store.dispatch(
      updatePlayerResources({
        playerId,
        resources: { research: player.resources.research - cost },
      })
    );
    store.dispatch(recordAction({ playerId, actionType: 'evolve_strategy' }));

    // Show notification
    store.dispatch(
      addNotification({
        type: 'success',
        title: 'Strategy Evolved',
        message: 'New meme variants generated',
      })
    );

    return {
      success: true,
      message: 'Strategy evolved successfully',
      data: { newGenome },
    };
  }

  /**
   * Action 3: Build Network
   * Strengthen connections in the network
   */
  async buildNetwork(
    playerId: string,
    sourceNodeId: string,
    targetNodeId: string
  ): Promise<ActionResult> {
    const state = store.getState();
    const player = state.game.players.find((p) => p.id === playerId);

    if (!player) {
      return { success: false, message: 'Player not found' };
    }

    // Check if player has enough resources
    const cost = 50;
    if (player.resources.influence < cost) {
      return { success: false, message: 'Not enough influence points' };
    }

    // Get edge
    const edge = this.graph.getEdge(sourceNodeId, targetNodeId);
    if (!edge) {
      return { success: false, message: 'Connection not found' };
    }

    // Strengthen connection
    const strengthAmount = 0.1;
    store.dispatch(strengthenConnection({ edgeId: edge.id, amount: strengthAmount }));
    edge.strengthen(strengthAmount);

    // Update store
    store.dispatch(
      updatePlayerResources({
        playerId,
        resources: { influence: player.resources.influence - cost },
      })
    );
    store.dispatch(recordAction({ playerId, actionType: 'build_network' }));

    // Show notification
    store.dispatch(
      addNotification({
        type: 'success',
        title: 'Network Strengthened',
        message: `Connection between ${sourceNodeId} and ${targetNodeId} strengthened`,
      })
    );

    return {
      success: true,
      message: 'Network connection strengthened',
      data: { edge: edge.id, newStrength: edge.strength },
    };
  }

  /**
   * Action 4: Fact-Check
   * Use FOL to verify claims and counter misinformation
   */
  async factCheck(
    playerId: string,
    targetMemeId: string
  ): Promise<ActionResult> {
    const state = store.getState();
    const player = state.game.players.find((p) => p.id === playerId);

    if (!player) {
      return { success: false, message: 'Player not found' };
    }

    // Check if player has enough resources
    const cost = 150;
    if (player.resources.credibility < cost) {
      return { success: false, message: 'Not enough credibility points' };
    }

    // Get target meme
    const targetMeme = state.meme.activeMemes[targetMemeId];
    if (!targetMeme) {
      return { success: false, message: 'Target meme not found' };
    }

    // Perform fact check (simplified)
    const factCheckSuccess = Math.random() < 0.6; // 60% success rate
    
    if (factCheckSuccess) {
      // Reduce target meme's effectiveness
      const infectedNodes = targetMeme.infectedNodes;
      infectedNodes.forEach((nodeId) => {
        const node = this.graph.nodes.get(nodeId);
        if (node) {
          const currentBelief = node.beliefState.beliefs.get(targetMemeId) || 0;
          const newBelief = currentBelief * 0.5; // Reduce belief by 50%
          node.beliefState.beliefs.set(targetMemeId, newBelief);
          store.dispatch(
            updateNodeBelief({ nodeId, beliefId: targetMemeId, value: newBelief })
          );
        }
      });

      // Update player stats
      store.dispatch(
        updatePlayerStats({
          playerId,
          stats: {
            factChecksSuccessful: player.stats.factChecksSuccessful + 1,
          },
        })
      );

      store.dispatch(
        addNotification({
          type: 'success',
          title: 'Fact-Check Successful',
          message: `Debunked meme ${targetMemeId}`,
        })
      );
    } else {
      store.dispatch(
        addNotification({
          type: 'warning',
          title: 'Fact-Check Failed',
          message: 'Unable to conclusively debunk the meme',
        })
      );
    }

    // Update store
    store.dispatch(
      updatePlayerResources({
        playerId,
        resources: { credibility: player.resources.credibility - cost },
      })
    );
    store.dispatch(recordAction({ playerId, actionType: 'fact_check' }));

    return {
      success: factCheckSuccess,
      message: factCheckSuccess
        ? 'Fact-check successful'
        : 'Fact-check inconclusive',
      data: { targetMemeId, success: factCheckSuccess },
    };
  }

  /**
   * Action 5: Research
   * Gain research points and unlock new capabilities
   */
  async research(playerId: string): Promise<ActionResult> {
    const state = store.getState();
    const player = state.game.players.find((p) => p.id === playerId);

    if (!player) {
      return { success: false, message: 'Player not found' };
    }

    // Check if player has enough resources
    const cost = 50;
    if (player.resources.influence < cost) {
      return { success: false, message: 'Not enough influence points' };
    }

    // Gain research points
    const researchGained = 100 + Math.floor(Math.random() * 50);

    // Update store
    store.dispatch(
      updatePlayerResources({
        playerId,
        resources: {
          influence: player.resources.influence - cost,
          research: player.resources.research + researchGained,
        },
      })
    );
    store.dispatch(recordAction({ playerId, actionType: 'research' }));

    // Show notification
    store.dispatch(
      addNotification({
        type: 'info',
        title: 'Research Complete',
        message: `Gained ${researchGained} research points`,
      })
    );

    return {
      success: true,
      message: 'Research completed',
      data: { researchGained },
    };
  }

  /**
   * Validate if player can perform action
   */
  canPerformAction(
    playerId: string,
    actionType: 'deploy' | 'evolve' | 'build' | 'factcheck' | 'research'
  ): { canPerform: boolean; reason?: string } {
    const state = store.getState();
    const player = state.game.players.find((p) => p.id === playerId);

    if (!player) {
      return { canPerform: false, reason: 'Player not found' };
    }

    if (state.game.currentPlayerId !== playerId) {
      return { canPerform: false, reason: 'Not your turn' };
    }

    if (state.game.phase !== 'playing') {
      return { canPerform: false, reason: 'Game not in playing phase' };
    }

    // Check resource requirements
    const costs = {
      deploy: { influence: 100 },
      evolve: { research: 200 },
      build: { influence: 50 },
      factcheck: { credibility: 150 },
      research: { influence: 50 },
    };

    const requiredCost = costs[actionType];
    for (const [resource, amount] of Object.entries(requiredCost)) {
      if (player.resources[resource as keyof Player['resources']] < amount) {
        return {
          canPerform: false,
          reason: `Not enough ${resource} (need ${amount})`,
        };
      }
    }

    return { canPerform: true };
  }
}
