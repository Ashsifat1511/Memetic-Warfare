/**
 * UI Slice - Redux state for UI
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ViewMode = 'network' | 'statistics' | 'memeEvolution' | 'factChecking';
export type ColorScheme = 'belief' | 'alignment' | 'credibility' | 'custom';

export interface NotificationMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: number;
  duration?: number;
}

export interface UIState {
  viewMode: ViewMode;
  colorScheme: ColorScheme;
  showLabels: boolean;
  showTooltips: boolean;
  sidebarOpen: boolean;
  selectedPanel: 'actions' | 'stats' | 'info' | 'evolution';
  notifications: NotificationMessage[];
  loading: boolean;
  error: string | null;
}

const initialState: UIState = {
  viewMode: 'network',
  colorScheme: 'belief',
  showLabels: false,
  showTooltips: true,
  sidebarOpen: true,
  selectedPanel: 'actions',
  notifications: [],
  loading: false,
  error: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setViewMode: (state, action: PayloadAction<ViewMode>) => {
      state.viewMode = action.payload;
    },

    setColorScheme: (state, action: PayloadAction<ColorScheme>) => {
      state.colorScheme = action.payload;
    },

    toggleLabels: (state) => {
      state.showLabels = !state.showLabels;
    },

    toggleTooltips: (state) => {
      state.showTooltips = !state.showTooltips;
    },

    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },

    setSelectedPanel: (
      state,
      action: PayloadAction<'actions' | 'stats' | 'info' | 'evolution'>
    ) => {
      state.selectedPanel = action.payload;
    },

    addNotification: (state, action: PayloadAction<Omit<NotificationMessage, 'id' | 'timestamp'>>) => {
      const notification: NotificationMessage = {
        ...action.payload,
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
      };
      state.notifications.push(notification);
    },

    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
    },

    clearNotifications: (state) => {
      state.notifications = [];
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setViewMode,
  setColorScheme,
  toggleLabels,
  toggleTooltips,
  toggleSidebar,
  setSelectedPanel,
  addNotification,
  removeNotification,
  clearNotifications,
  setLoading,
  setError,
  clearError,
} = uiSlice.actions;

export default uiSlice.reducer;
