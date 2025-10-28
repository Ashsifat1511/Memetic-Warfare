/**
 * MainMenu Screen - Game entry point
 */

'use client';

import React, { useState } from 'react';

interface MainMenuProps {
  onStartGame: (config: {
    playerCount: number;
    networkSize: number;
    networkType: 'scale-free' | 'small-world' | 'random';
  }) => void;
}

export default function MainMenu({ onStartGame }: MainMenuProps) {
  const [playerCount, setPlayerCount] = useState(2);
  const [networkSize, setNetworkSize] = useState(100);
  const [networkType, setNetworkType] = useState<'scale-free' | 'small-world' | 'random'>(
    'scale-free'
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4">
            Memetic Warfare
          </h1>
          <p className="text-xl text-gray-300">
            Influence Protocol - Social Network Strategy Game
          </p>
        </div>

        {/* Game Configuration */}
        <div className="bg-gray-800 bg-opacity-90 rounded-lg p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">New Game</h2>

          {/* Player Count */}
          <div className="mb-6">
            <label className="block text-white font-semibold mb-2">
              Number of Players
            </label>
            <select
              value={playerCount}
              onChange={(e) => setPlayerCount(Number(e.target.value))}
              className="w-full bg-gray-700 text-white rounded-lg p-3 border border-gray-600 focus:border-blue-500 focus:outline-none"
            >
              <option value={2}>2 Players</option>
              <option value={3}>3 Players</option>
              <option value={4}>4 Players</option>
            </select>
          </div>

          {/* Network Size */}
          <div className="mb-6">
            <label className="block text-white font-semibold mb-2">
              Network Size: {networkSize} nodes
            </label>
            <input
              type="range"
              min="50"
              max="500"
              step="50"
              value={networkSize}
              onChange={(e) => setNetworkSize(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>50 (Small)</span>
              <span>500 (Large)</span>
            </div>
          </div>

          {/* Network Type */}
          <div className="mb-8">
            <label className="block text-white font-semibold mb-3">
              Network Topology
            </label>
            <div className="space-y-2">
              <button
                onClick={() => setNetworkType('scale-free')}
                className={`w-full text-left p-4 rounded-lg transition-all ${
                  networkType === 'scale-free'
                    ? 'bg-blue-600 border-2 border-blue-400'
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                <div className="text-white font-bold">Scale-Free Network</div>
                <div className="text-sm text-gray-300">
                  Hub-based, resembles real social networks
                </div>
              </button>

              <button
                onClick={() => setNetworkType('small-world')}
                className={`w-full text-left p-4 rounded-lg transition-all ${
                  networkType === 'small-world'
                    ? 'bg-blue-600 border-2 border-blue-400'
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                <div className="text-white font-bold">Small-World Network</div>
                <div className="text-sm text-gray-300">
                  High clustering, short path lengths
                </div>
              </button>

              <button
                onClick={() => setNetworkType('random')}
                className={`w-full text-left p-4 rounded-lg transition-all ${
                  networkType === 'random'
                    ? 'bg-blue-600 border-2 border-blue-400'
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                <div className="text-white font-bold">Random Network</div>
                <div className="text-sm text-gray-300">
                  Uniform connections, unpredictable spread
                </div>
              </button>
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={() => onStartGame({ playerCount, networkSize, networkType })}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold text-xl py-4 px-6 rounded-lg transition-colors shadow-lg"
          >
            Start Game
          </button>

          {/* Info */}
          <div className="mt-6 p-4 bg-gray-700 rounded-lg">
            <h3 className="text-white font-semibold mb-2">Game Info</h3>
            <ul className="text-sm text-gray-300 space-y-1">
              <li>• Deploy memes to influence the network</li>
              <li>• Evolve strategies with genetic algorithms</li>
              <li>• Fact-check to counter misinformation</li>
              <li>• Win by achieving one of 4 victory conditions</li>
            </ul>
          </div>
        </div>

        {/* Credits */}
        <div className="text-center mt-8 text-gray-400 text-sm">
          <p>AI Laboratory Project - CSE 4110</p>
          <p>Faysal Mahmud (2007068) & Ashrarul Haque Sifat (2007082)</p>
        </div>
      </div>
    </div>
  );
}
