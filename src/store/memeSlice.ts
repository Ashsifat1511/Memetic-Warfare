/**
 * Meme Slice - Redux state for memes
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MemeGenome } from '../algorithms/genetic/memeEvolution';

export interface DeployedMeme {
  id: string;
  genome: MemeGenome;
  ownerId: string;
  deployedNodes: string[];
  infectedNodes: string[];
  exposedNodes: string[];
  immuneNodes: string[];
  generation: number;
  createdAt: number;
  effectiveness: number;
}

export interface MemeState {
  activeMemes: Record<string, DeployedMeme>;
  memeLibrary: Record<string, MemeGenome>;
  evolutionHistory: Array<{
    memeId: string;
    generation: number;
    fitness: number;
    timestamp: number;
  }>;
  selectedMemeId: string | null;
}

const initialState: MemeState = {
  activeMemes: {},
  memeLibrary: {},
  evolutionHistory: [],
  selectedMemeId: null,
};

const memeSlice = createSlice({
  name: 'meme',
  initialState,
  reducers: {
    deployMeme: (
      state,
      action: PayloadAction<{
        meme: DeployedMeme;
      }>
    ) => {
      state.activeMemes[action.payload.meme.id] = action.payload.meme;
    },

    updateMemeSpread: (
      state,
      action: PayloadAction<{
        memeId: string;
        infected: string[];
        exposed: string[];
        immune: string[];
      }>
    ) => {
      const meme = state.activeMemes[action.payload.memeId];
      if (meme) {
        meme.infectedNodes = action.payload.infected;
        meme.exposedNodes = action.payload.exposed;
        meme.immuneNodes = action.payload.immune;
      }
    },

    updateMemeEffectiveness: (
      state,
      action: PayloadAction<{ memeId: string; effectiveness: number }>
    ) => {
      const meme = state.activeMemes[action.payload.memeId];
      if (meme) {
        meme.effectiveness = action.payload.effectiveness;
      }
    },

    evolveMeme: (
      state,
      action: PayloadAction<{
        originalMemeId: string;
        newGenome: MemeGenome;
        newMemeId: string;
      }>
    ) => {
      const originalMeme = state.activeMemes[action.payload.originalMemeId];
      if (originalMeme) {
        const newMeme: DeployedMeme = {
          ...originalMeme,
          id: action.payload.newMemeId,
          genome: action.payload.newGenome,
          generation: originalMeme.generation + 1,
          createdAt: Date.now(),
        };
        state.activeMemes[action.payload.newMemeId] = newMeme;

        // Record evolution
        state.evolutionHistory.push({
          memeId: action.payload.newMemeId,
          generation: newMeme.generation,
          fitness: 0, // Will be updated
          timestamp: Date.now(),
        });
      }
    },

    addToLibrary: (
      state,
      action: PayloadAction<{ memeId: string; genome: MemeGenome }>
    ) => {
      state.memeLibrary[action.payload.memeId] = action.payload.genome;
    },

    removeMeme: (state, action: PayloadAction<string>) => {
      delete state.activeMemes[action.payload];
    },

    selectMeme: (state, action: PayloadAction<string | null>) => {
      state.selectedMemeId = action.payload;
    },

    clearMemes: () => initialState,
  },
});

export const {
  deployMeme,
  updateMemeSpread,
  updateMemeEffectiveness,
  evolveMeme,
  addToLibrary,
  removeMeme,
  selectMeme,
  clearMemes,
} = memeSlice.actions;

export default memeSlice.reducer;
