/**
 * VictoryScreen Component - Displays victory/defeat screen
 */

'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface VictoryScreenProps {
  onReturnToMenu: () => void;
  onPlayAgain: () => void;
}

export default function VictoryScreen({ onReturnToMenu, onPlayAgain }: VictoryScreenProps) {
  const winner = useSelector((state: RootState) => state.game.winner);
  const players = useSelector((state: RootState) => state.game.players);
  const turn = useSelector((state: RootState) => state.game.turn);

  const winnerPlayer = players.find((p) => p.id === winner);

  if (!winnerPlayer) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-8">
        <div className="text-white text-2xl">Game ended - No winner</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 flex items-center justify-center p-8">
      <div className="max-w-3xl w-full">
        {/* Victory Banner */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-7xl font-bold text-yellow-400 mb-4">
            🏆 VICTORY! 🏆
          </h1>
          <p className="text-3xl text-white font-semibold">
            {winnerPlayer.name} Wins!
          </p>
        </div>

        {/* Game Stats */}
        <div className="bg-gray-800 bg-opacity-90 rounded-lg p-8 shadow-2xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Game Summary</h2>

          {/* Winner Stats */}
          <div className="mb-6 p-6 bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-lg">
            <h3 className="text-xl font-bold text-white mb-4">
              Winner: {winnerPlayer.name}
            </h3>
            <div className="grid grid-cols-2 gap-4 text-white">
              <div>
                <div className="text-sm opacity-80">Influence</div>
                <div className="text-2xl font-bold">
                  {winnerPlayer.resources.influence.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm opacity-80">Credibility</div>
                <div className="text-2xl font-bold">
                  {winnerPlayer.resources.credibility.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm opacity-80">Memes Deployed</div>
                <div className="text-2xl font-bold">
                  {winnerPlayer.stats.memesDeployed}
                </div>
              </div>
              <div>
                <div className="text-sm opacity-80">Nodes Controlled</div>
                <div className="text-2xl font-bold">
                  {winnerPlayer.stats.nodesControlled}
                </div>
              </div>
            </div>
          </div>

          {/* All Players */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Final Standings</h3>
            <div className="space-y-2">
              {players
                .sort((a, b) => b.resources.influence - a.resources.influence)
                .map((player, index) => (
                  <div
                    key={player.id}
                    className={`p-4 rounded-lg ${
                      player.id === winner
                        ? 'bg-yellow-600'
                        : 'bg-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-white">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold">#{index + 1}</span>
                        <div>
                          <div className="font-bold">{player.name}</div>
                          <div className="text-sm opacity-80">
                            {player.resources.influence.toLocaleString()} influence
                          </div>
                        </div>
                      </div>
                      {player.id === winner && (
                        <span className="text-2xl">👑</span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Game Info */}
          <div className="mt-6 p-4 bg-gray-700 rounded-lg text-white">
            <div className="flex justify-between">
              <span>Total Turns:</span>
              <span className="font-bold">{turn}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={onPlayAgain}
            className="bg-green-600 hover:bg-green-500 text-white font-bold text-xl py-4 px-6 rounded-lg transition-colors shadow-lg"
          >
            Play Again
          </button>
          <button
            onClick={onReturnToMenu}
            className="bg-gray-600 hover:bg-gray-500 text-white font-bold text-xl py-4 px-6 rounded-lg transition-colors shadow-lg"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
