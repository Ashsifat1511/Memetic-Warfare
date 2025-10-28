/**
 * PlayerStats Component - Displays player resources and statistics
 */

'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface PlayerStatsProps {
  playerId: string;
}

export default function PlayerStats({ playerId }: PlayerStatsProps) {
  const player = useSelector((state: RootState) =>
    state.game.players.find((p) => p.id === playerId)
  );

  const victoryProgress = useSelector(
    (state: RootState) => state.game.victoryProgress[playerId]
  );

  if (!player) {
    return <div className="text-red-500">Player not found</div>;
  }

  const { resources, stats } = player;

  return (
    <div className="bg-gray-800 text-white rounded-lg p-6 space-y-6">
      {/* Player Header */}
      <div className="border-b border-gray-700 pb-4">
        <h2 className="text-2xl font-bold">{player.name}</h2>
        <p className="text-gray-400 text-sm">
          👤 Player
        </p>
      </div>

      {/* Resources */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Resources</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-700 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-1">Influence</div>
            <div className="text-2xl font-bold text-blue-400">
              {resources.influence.toLocaleString()}
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-1">Credibility</div>
            <div className="text-2xl font-bold text-green-400">
              {resources.credibility.toLocaleString()}
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-1">Research</div>
            <div className="text-2xl font-bold text-purple-400">
              {resources.research.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Statistics</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Memes Deployed:</span>
            <span className="font-bold">{stats.memesDeployed}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Nodes Controlled:</span>
            <span className="font-bold">{stats.nodesControlled}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Fact Checks:</span>
            <span className="font-bold">{stats.factChecksSuccessful}</span>
          </div>
        </div>
      </div>

      {/* Victory Progress */}
      {victoryProgress && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Victory Progress</h3>
          <div className="space-y-3">
            {/* Influence Victory */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Influence Victory</span>
                <span>
                  {victoryProgress.influence.current} / {victoryProgress.influence.target}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      (victoryProgress.influence.current / victoryProgress.influence.target) *
                        100
                    )}%`,
                  } as React.CSSProperties}
                />
              </div>
            </div>

            {/* Domination Victory */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Domination Victory</span>
                <span>
                  {victoryProgress.domination.current} / {victoryProgress.domination.target}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      (victoryProgress.domination.current / victoryProgress.domination.target) *
                        100
                    )}%`,
                  } as React.CSSProperties}
                />
              </div>
            </div>

            {/* Truth Victory */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Truth Victory</span>
                <span>
                  {victoryProgress.truth.current} / {victoryProgress.truth.target}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      (victoryProgress.truth.current / victoryProgress.truth.target) * 100
                    )}%`,
                  } as React.CSSProperties}
                />
              </div>
            </div>

            {/* Conversion Victory */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Conversion Victory</span>
                <span>
                  {victoryProgress.conversion.current} / {victoryProgress.conversion.target}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      (victoryProgress.conversion.current / victoryProgress.conversion.target) *
                        100
                    )}%`,
                  } as React.CSSProperties}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
