/**
 * MemeList Component - Displays active memes
 */

'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export default function MemeList() {
  const activeMemes = useSelector((state: RootState) => state.meme.activeMemes);
  const memeArray = Object.values(activeMemes);

  if (memeArray.length === 0) {
    return (
      <div className="bg-gray-800 text-white rounded-lg p-6 text-center text-gray-400">
        No active memes
      </div>
    );
  }

  return (
    <div className="bg-gray-800 text-white rounded-lg p-6">
      <h2 className="text-xl font-bold mb-4">Active Memes</h2>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {memeArray.map((meme) => (
          <div key={meme.id} className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="font-bold text-sm">Meme #{meme.id.slice(-6)}</div>
              <div className="text-xs text-gray-400">
                Gen {meme.generation}
              </div>
            </div>

            {/* Genome stats */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-400">Virality:</span>
                <span className="ml-1 text-blue-400">
                  {(meme.genome.virality * 100).toFixed(0)}%
                </span>
              </div>
              <div>
                <span className="text-gray-400">Credibility:</span>
                <span className="ml-1 text-green-400">
                  {(meme.genome.credibility * 100).toFixed(0)}%
                </span>
              </div>
              <div>
                <span className="text-gray-400">Emotional:</span>
                <span className="ml-1 text-purple-400">
                  {(meme.genome.emotionalAppeal * 100).toFixed(0)}%
                </span>
              </div>
              <div>
                <span className="text-gray-400">Controversy:</span>
                <span className="ml-1 text-red-400">
                  {(meme.genome.controversy * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            {/* Infection stats */}
            <div className="mt-3 pt-3 border-t border-gray-600">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Infected:</span>
                <span className="font-bold">{meme.infectedNodes.length} nodes</span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-gray-400">Effectiveness:</span>
                <span className="font-bold">
                  {(meme.effectiveness * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
