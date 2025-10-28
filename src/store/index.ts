/**
 * Redux Store Configuration
 */

import { configureStore } from '@reduxjs/toolkit';
import gameReducer from './gameSlice';
import networkReducer from './networkSlice';
import memeReducer from './memeSlice';
import aiReducer from './aiSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    game: gameReducer,
    network: networkReducer,
    meme: memeReducer,
    ai: aiReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these paths in the state for serializable checks
        ignoredActions: ['network/setNetwork', 'network/updateNode', 'network/updateEdge'],
        ignoredPaths: ['network.nodes', 'network.edges'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
