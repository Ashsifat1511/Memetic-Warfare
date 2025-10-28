/**
 * Network Slice - Redux state for network/graph
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Node, Edge } from '../network/graphStructure';

export interface NetworkState {
  nodes: Record<string, Node>;
  edges: Record<string, Edge>;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  topology: 'random' | 'scale-free' | 'small-world';
  statistics: {
    nodeCount: number;
    edgeCount: number;
    averageDegree: number;
    clusteringCoefficient: number;
    density: number;
  };
}

const initialState: NetworkState = {
  nodes: {},
  edges: {},
  selectedNodeId: null,
  hoveredNodeId: null,
  topology: 'scale-free',
  statistics: {
    nodeCount: 0,
    edgeCount: 0,
    averageDegree: 0,
    clusteringCoefficient: 0,
    density: 0,
  },
};

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    setNetwork: (
      state,
      action: PayloadAction<{ nodes: Node[]; edges: Edge[]; topology: string }>
    ) => {
      state.nodes = {};
      state.edges = {};
      
      action.payload.nodes.forEach((node) => {
        state.nodes[node.id] = node;
      });
      
      action.payload.edges.forEach((edge) => {
        state.edges[edge.id] = edge;
      });
      
      state.topology = action.payload.topology as any;
    },

    updateNode: (
      state,
      action: PayloadAction<{ id: string; updates: Partial<Node> }>
    ) => {
      const node = state.nodes[action.payload.id];
      if (node) {
        Object.assign(node, action.payload.updates);
      }
    },

    updateNodeProperties: (
      state,
      action: PayloadAction<{ nodeId: string; color?: string; size?: number }>
    ) => {
      const node = state.nodes[action.payload.nodeId];
      if (node) {
        if (action.payload.color !== undefined) {
          node.color = action.payload.color;
        }
        if (action.payload.size !== undefined) {
          node.size = action.payload.size;
        }
      }
    },

    updateNodeBelief: (
      state,
      action: PayloadAction<{ nodeId: string; beliefId: string; value: number }>
    ) => {
      const node = state.nodes[action.payload.nodeId];
      if (node) {
        node.beliefState.beliefs.set(action.payload.beliefId, action.payload.value);
      }
    },

    updateEdge: (state, action: PayloadAction<Edge>) => {
      state.edges[action.payload.id] = action.payload;
    },

    strengthenConnection: (
      state,
      action: PayloadAction<{ edgeId: string; amount: number }>
    ) => {
      const edge = state.edges[action.payload.edgeId];
      if (edge) {
        edge.strength = Math.min(1, edge.strength + action.payload.amount);
      }
    },

    weakenConnection: (
      state,
      action: PayloadAction<{ edgeId: string; amount: number }>
    ) => {
      const edge = state.edges[action.payload.edgeId];
      if (edge) {
        edge.strength = Math.max(0, edge.strength - action.payload.amount);
      }
    },

    selectNode: (state, action: PayloadAction<string | null>) => {
      state.selectedNodeId = action.payload;
    },

    hoverNode: (state, action: PayloadAction<string | null>) => {
      state.hoveredNodeId = action.payload;
    },

    updateStatistics: (
      state,
      action: PayloadAction<Partial<NetworkState['statistics']>>
    ) => {
      state.statistics = { ...state.statistics, ...action.payload };
    },

    clearNetwork: () => initialState,
  },
});

export const {
  setNetwork,
  updateNode,
  updateNodeProperties,
  updateNodeBelief,
  updateEdge,
  strengthenConnection,
  weakenConnection,
  selectNode,
  hoverNode,
  updateStatistics,
  clearNetwork,
} = networkSlice.actions;

export default networkSlice.reducer;
