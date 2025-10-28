/**
 * GameplayScreen Component - Main game interface
 * Integrates all game components into a single layout
 */

'use client';

import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import NetworkVisualization from './NetworkVisualization';
import PlayerStats from './PlayerStats';
import ActionPanel from './ActionPanel';
import GameInfo from './GameInfo';
import NotificationList from './NotificationList';
import MemeList from './MemeList';
import { Graph } from '@/network/graphStructure';

export default function GameplayScreen() {
  const networkState = useSelector((state: RootState) => state.network);
  const currentPlayerId = useSelector((state: RootState) => state.game.currentPlayerId);

  // Convert network state to Graph format for visualization
  const graph = useMemo(() => {
    const g = new Graph();

    // Add nodes
    Object.values(networkState.nodes).forEach((node) => {
      g.addNode(node);
    });

    // Add edges
    Object.values(networkState.edges).forEach((edge) => {
      g.addEdge(edge);
    });

    return g;
  }, [networkState]);

  const handleAction = (action: string, params: any) => {
    // This will be handled by GameManager in a future integration
    console.log('Action:', action, params);
  };

  return (
    <div className="h-screen bg-gray-900 flex flex-col overflow-hidden">
      {/* Top Bar - Game Info */}
      <div className="flex-shrink-0">
        <GameInfo />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Player Stats & Actions */}
        <div className="w-80 flex-shrink-0 flex flex-col bg-gray-800 border-r border-gray-700 overflow-y-auto">
          {/* Player Stats */}
          <div className="flex-shrink-0 border-b border-gray-700">
            <PlayerStats playerId={currentPlayerId} />
          </div>

          {/* Action Panel */}
          <div className="flex-1 overflow-y-auto">
            <ActionPanel onAction={handleAction} />
          </div>
        </div>

        {/* Center - Network Visualization */}
        <div className="flex-1 relative">
          <NetworkVisualization graph={graph} />
        </div>

        {/* Right Sidebar - Meme List */}
        <div className="w-80 flex-shrink-0 bg-gray-800 border-l border-gray-700 overflow-y-auto">
          <MemeList />
        </div>
      </div>

      {/* Notifications Overlay */}
      <div className="fixed top-4 right-4 z-50">
        <NotificationList />
      </div>
    </div>
  );
}
