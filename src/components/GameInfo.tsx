/**
 * GameInfo Component - Displays current turn and game status
 */

'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export default function GameInfo() {
  const turn = useSelector((state: RootState) => state.game.turn);
  const phase = useSelector((state: RootState) => state.game.phase);
  const currentPlayerId = useSelector((state: RootState) => state.game.currentPlayerId);
  const players = useSelector((state: RootState) => state.game.players);
  
  const currentPlayer = players.find((p) => p.id === currentPlayerId);

  const phaseColors = {
    setup: 'bg-gray-600',
    playing: 'bg-green-600',
    paused: 'bg-yellow-600',
    ended: 'bg-red-600',
  };

  const phaseLabels = {
    setup: 'Setup',
    playing: 'Playing',
    paused: 'Paused',
    ended: 'Ended',
  };

  return (
    <div className="bg-gray-800 text-white rounded-lg p-4 shadow-lg">
      <div className="flex items-center justify-between">
        {/* Turn Counter */}
        <div>
          <div className="text-sm text-gray-400">Turn</div>
          <div className="text-3xl font-bold">{turn}</div>
        </div>

        {/* Current Player */}
        {currentPlayer && (
          <div className="text-center">
            <div className="text-sm text-gray-400">Current Player</div>
            <div className="text-xl font-bold">{currentPlayer.name}</div>
          </div>
        )}

        {/* Game Phase */}
        <div className="text-right">
          <div className="text-sm text-gray-400 mb-1">Status</div>
          <span
            className={`${
              phaseColors[phase]
            } px-3 py-1 rounded-full text-sm font-semibold`}
          >
            {phaseLabels[phase]}
          </span>
        </div>
      </div>

      {/* Player List */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {players.map((player) => (
            <div
              key={player.id}
              className={`p-2 rounded ${
                player.id === currentPlayerId
                  ? 'bg-blue-600'
                  : 'bg-gray-700'
              }`}
            >
              <div className="text-xs font-semibold">{player.name}</div>
              <div className="text-xs text-gray-300">
                {player.resources.influence.toLocaleString()} influence
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
