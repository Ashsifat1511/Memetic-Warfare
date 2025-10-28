/**
 * Game Slice - Redux state for game logic
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type GamePhase = 'setup' | 'playing' | 'paused' | 'ended';
export type PlayerType = 'human' | 'ai';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Player {
  id: string;
  name: string;
  type: PlayerType;
  color: string;
  resources: {
    influence: number;
    credibility: number;
    research: number;
  };
  stats: {
    memesDeployed: number;
    nodesControlled: number;
    factChecksSuccessful: number;
    conversionsAchieved: number;
  };
  isActive: boolean;
}

export interface GameSettings {
  difficulty: Difficulty;
  maxTurns: number;
  startingResources: number;
  networkSize: number;
  networkType: 'random' | 'scale-free' | 'small-world';
}

export interface VictoryProgress {
  influence: { current: number; target: number };
  domination: { current: number; target: number };
  truth: { current: number; target: number };
  conversion: { current: number; target: number };
}

export interface GameState {
  phase: GamePhase;
  turn: number;
  currentPlayerId: string;
  players: Player[];
  settings: GameSettings;
  victoryProgress: Record<string, VictoryProgress>;
  winner: string | null;
  actionHistory: Array<{
    playerId: string;
    action: string;
    turn: number;
    timestamp: number;
  }>;
}

const initialState: GameState = {
  phase: 'setup',
  turn: 0,
  currentPlayerId: '',
  players: [],
  settings: {
    difficulty: 'medium',
    maxTurns: 100,
    startingResources: 1000,
    networkSize: 100,
    networkType: 'scale-free',
  },
  victoryProgress: {},
  winner: null,
  actionHistory: [],
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    initializeGame: (state, action: PayloadAction<{ players: Player[]; settings: GameSettings }>) => {
      state.players = action.payload.players;
      state.settings = action.payload.settings;
      state.currentPlayerId = action.payload.players[0].id;
      state.phase = 'playing';
      state.turn = 1;
      state.winner = null;
      state.actionHistory = [];

      // Initialize victory progress for each player
      action.payload.players.forEach((player) => {
        state.victoryProgress[player.id] = {
          influence: { current: 0, target: 10000 },
          domination: { current: 0, target: 75 },
          truth: { current: 0, target: 20 },
          conversion: { current: 0, target: 5 },
        };
      });
    },

    nextTurn: (state) => {
      const currentIndex = state.players.findIndex((p) => p.id === state.currentPlayerId);
      const nextIndex = (currentIndex + 1) % state.players.length;
      
      if (nextIndex === 0) {
        state.turn++;
      }
      
      state.currentPlayerId = state.players[nextIndex].id;

      // Check for max turns victory condition
      if (state.turn >= state.settings.maxTurns) {
        state.phase = 'ended';
        // Winner is player with highest influence
        const winner = state.players.reduce((prev, current) => 
          current.resources.influence > prev.resources.influence ? current : prev
        );
        state.winner = winner.id;
      }
    },

    updatePlayerResources: (
      state,
      action: PayloadAction<{ playerId: string; resources: Partial<Player['resources']> }>
    ) => {
      const player = state.players.find((p) => p.id === action.payload.playerId);
      if (player) {
        player.resources = { ...player.resources, ...action.payload.resources };
      }
    },

    updatePlayerStats: (
      state,
      action: PayloadAction<{ playerId: string; stats: Partial<Player['stats']> }>
    ) => {
      const player = state.players.find((p) => p.id === action.payload.playerId);
      if (player) {
        player.stats = { ...player.stats, ...action.payload.stats };
      }
    },

    updateVictoryProgress: (
      state,
      action: PayloadAction<{ playerId: string; progress: Partial<VictoryProgress> }>
    ) => {
      if (state.victoryProgress[action.payload.playerId]) {
        state.victoryProgress[action.payload.playerId] = {
          ...state.victoryProgress[action.payload.playerId],
          ...action.payload.progress,
        };
      }
    },

    checkVictoryConditions: (state) => {
      for (const player of state.players) {
        const progress = state.victoryProgress[player.id];
        
        // Check Influence Victory (10,000 influence points)
        if (progress.influence.current >= progress.influence.target) {
          state.phase = 'ended';
          state.winner = player.id;
          return;
        }

        // Check Domination Victory (75% of nodes)
        if (progress.domination.current >= progress.domination.target) {
          state.phase = 'ended';
          state.winner = player.id;
          return;
        }

        // Check Truth Victory (20 successful fact-checks)
        if (progress.truth.current >= progress.truth.target) {
          state.phase = 'ended';
          state.winner = player.id;
          return;
        }

        // Check Conversion Victory (5 strongly opposed nodes converted)
        if (progress.conversion.current >= progress.conversion.target) {
          state.phase = 'ended';
          state.winner = player.id;
          return;
        }
      }
    },

    recordAction: (
      state,
      action: PayloadAction<{ playerId: string; actionType: string }>
    ) => {
      state.actionHistory.push({
        playerId: action.payload.playerId,
        action: action.payload.actionType,
        turn: state.turn,
        timestamp: Date.now(),
      });
    },

    pauseGame: (state) => {
      state.phase = 'paused';
    },

    resumeGame: (state) => {
      state.phase = 'playing';
    },

    endGame: (state, action: PayloadAction<{ winnerId: string }>) => {
      state.phase = 'ended';
      state.winner = action.payload.winnerId;
    },

    resetGame: () => initialState,
  },
});

export const {
  initializeGame,
  nextTurn,
  updatePlayerResources,
  updatePlayerStats,
  updateVictoryProgress,
  checkVictoryConditions,
  recordAction,
  pauseGame,
  resumeGame,
  endGame,
  resetGame,
} = gameSlice.actions;

export default gameSlice.reducer;
