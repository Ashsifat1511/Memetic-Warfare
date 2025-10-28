/**
 * ActionPanel Component - Player action controls
 */

'use client';

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface ActionPanelProps {
  onAction: (action: string, params: any) => void;
  disabled?: boolean;
}

export default function ActionPanel({ onAction, disabled = false }: ActionPanelProps) {
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [targetNodes, setTargetNodes] = useState<string[]>([]);

  const currentPlayer = useSelector((state: RootState) => {
    const currentId = state.game.currentPlayerId;
    return state.game.players.find((p) => p.id === currentId);
  });

  const selectedNodeId = useSelector((state: RootState) => state.network.selectedNodeId);

  if (!currentPlayer) return null;

  const canAfford = (action: string) => {
    const costs = {
      deploy: { influence: 100 },
      evolve: { research: 200 },
      build: { influence: 50 },
      factcheck: { credibility: 150 },
      research: { influence: 50 },
    };

    const cost = costs[action as keyof typeof costs];
    if (!cost) return false;

    for (const [resource, amount] of Object.entries(cost)) {
      if (currentPlayer.resources[resource as keyof typeof currentPlayer.resources] < amount) {
        return false;
      }
    }

    return true;
  };

  const handleDeploy = () => {
    if (!selectedNodeId) {
      alert('Please select a target node first');
      return;
    }
    onAction('deploy', { targetNodes: [selectedNodeId] });
    setSelectedAction(null);
  };

  const handleEvolve = () => {
    onAction('evolve', {});
    setSelectedAction(null);
  };

  const handleBuild = () => {
    if (!selectedNodeId) {
      alert('Please select a source and target node');
      return;
    }
    // In a real implementation, you'd select two nodes
    onAction('build', { sourceNode: selectedNodeId, targetNode: selectedNodeId });
    setSelectedAction(null);
  };

  const handleFactCheck = () => {
    // In a real implementation, you'd select a meme to fact-check
    onAction('factcheck', { targetMemeId: 'meme_1' });
    setSelectedAction(null);
  };

  const handleResearch = () => {
    onAction('research', {});
    setSelectedAction(null);
  };

  const actions = [
    {
      id: 'deploy',
      name: 'Deploy Meme',
      icon: '🚀',
      description: 'Deploy a meme to target nodes',
      cost: 'Influence: 100',
      handler: handleDeploy,
    },
    {
      id: 'evolve',
      name: 'Evolve Strategy',
      icon: '🧬',
      description: 'Evolve better meme variants',
      cost: 'Research: 200',
      handler: handleEvolve,
    },
    {
      id: 'build',
      name: 'Build Network',
      icon: '🔗',
      description: 'Strengthen connections',
      cost: 'Influence: 50',
      handler: handleBuild,
    },
    {
      id: 'factcheck',
      name: 'Fact Check',
      icon: '✓',
      description: 'Counter misinformation',
      cost: 'Credibility: 150',
      handler: handleFactCheck,
    },
    {
      id: 'research',
      name: 'Research',
      icon: '📚',
      description: 'Gain research points',
      cost: 'Influence: 50',
      handler: handleResearch,
    },
  ];

  return (
    <div className="bg-gray-800 text-white rounded-lg p-6">
      <h2 className="text-xl font-bold mb-4">Actions</h2>

      <div className="space-y-3">
        {actions.map((action) => {
          const affordable = canAfford(action.id);
          const isSelected = selectedAction === action.id;

          return (
            <div key={action.id}>
              <button
                onClick={() => setSelectedAction(action.id)}
                disabled={disabled || !affordable}
                className={`w-full text-left p-4 rounded-lg transition-all ${
                  isSelected
                    ? 'bg-blue-600 border-2 border-blue-400'
                    : affordable
                    ? 'bg-gray-700 hover:bg-gray-600'
                    : 'bg-gray-900 opacity-50 cursor-not-allowed'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{action.icon}</span>
                  <div className="flex-1">
                    <div className="font-bold">{action.name}</div>
                    <div className="text-xs text-gray-400">{action.description}</div>
                    <div className="text-xs text-yellow-400 mt-1">{action.cost}</div>
                  </div>
                </div>
              </button>

              {/* Execute button */}
              {isSelected && (
                <button
                  onClick={action.handler}
                  disabled={disabled}
                  className="w-full mt-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Execute {action.name}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* End Turn Button */}
      <button
        onClick={() => onAction('endTurn', {})}
        disabled={disabled}
        className="w-full mt-6 bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        End Turn
      </button>
    </div>
  );
}
