/**
 * AI Slice - Redux state for AI opponents
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type AIPersonality = 'aggressive' | 'defensive' | 'deceptive' | 'truthful';
export type AIStrategy = 'domination' | 'influence' | 'conversion' | 'disruption';

export interface AIOpponent {
  id: string;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  personality: AIPersonality;
  strategy: AIStrategy;
  searchDepth: number;
  thinkingTime: number;
  stats: {
    decisionsCount: number;
    averageThinkTime: number;
    strategyChanges: number;
  };
}

export interface AIDecision {
  opponentId: string;
  action: string;
  target: string[];
  confidence: number;
  reasoning: string;
  timestamp: number;
}

export interface AIState {
  opponents: Record<string, AIOpponent>;
  decisions: AIDecision[];
  currentlyThinking: string | null;
  lastDecision: AIDecision | null;
}

const initialState: AIState = {
  opponents: {},
  decisions: [],
  currentlyThinking: null,
  lastDecision: null,
};

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    addAIOpponent: (state, action: PayloadAction<AIOpponent>) => {
      state.opponents[action.payload.id] = action.payload;
    },

    removeAIOpponent: (state, action: PayloadAction<string>) => {
      delete state.opponents[action.payload];
    },

    updateAIStrategy: (
      state,
      action: PayloadAction<{ opponentId: string; strategy: AIStrategy }>
    ) => {
      const opponent = state.opponents[action.payload.opponentId];
      if (opponent) {
        opponent.strategy = action.payload.strategy;
        opponent.stats.strategyChanges++;
      }
    },

    startAIThinking: (state, action: PayloadAction<string>) => {
      state.currentlyThinking = action.payload;
    },

    recordAIDecision: (state, action: PayloadAction<AIDecision>) => {
      state.decisions.push(action.payload);
      state.lastDecision = action.payload;
      state.currentlyThinking = null;

      // Update opponent stats
      const opponent = state.opponents[action.payload.opponentId];
      if (opponent) {
        opponent.stats.decisionsCount++;
        const thinkTime = Date.now() - action.payload.timestamp;
        opponent.stats.averageThinkTime =
          (opponent.stats.averageThinkTime * (opponent.stats.decisionsCount - 1) +
            thinkTime) /
          opponent.stats.decisionsCount;
      }
    },

    updateAIDifficulty: (
      state,
      action: PayloadAction<{ opponentId: string; difficulty: 'easy' | 'medium' | 'hard' }>
    ) => {
      const opponent = state.opponents[action.payload.opponentId];
      if (opponent) {
        opponent.difficulty = action.payload.difficulty;
        
        // Adjust search depth based on difficulty
        switch (action.payload.difficulty) {
          case 'easy':
            opponent.searchDepth = 2;
            break;
          case 'medium':
            opponent.searchDepth = 4;
            break;
          case 'hard':
            opponent.searchDepth = 6;
            break;
        }
      }
    },

    clearAI: () => initialState,
  },
});

export const {
  addAIOpponent,
  removeAIOpponent,
  updateAIStrategy,
  startAIThinking,
  recordAIDecision,
  updateAIDifficulty,
  clearAI,
} = aiSlice.actions;

export default aiSlice.reducer;
