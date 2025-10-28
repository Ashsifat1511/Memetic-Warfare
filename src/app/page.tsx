/**
 * Memetic Warfare - Main Application Page
 * Orchestrates game flow between menu, gameplay, and victory screens
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import MainMenu from '@/components/MainMenu';
import GameplayScreen from '@/components/GameplayScreen';
import VictoryScreen from '@/components/VictoryScreen';
import { GameManager } from '@/game/gameManager';
import { NetworkGenerator } from '@/network/networkGenerator';
import { setNetwork } from '@/store/networkSlice';
import { initializeGame } from '@/store/gameSlice';
import type { Player } from '@/store/gameSlice';

type GameState = 'menu' | 'playing' | 'victory';

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [gameManager, setGameManager] = useState<GameManager | null>(null);
  const dispatch = useDispatch();
  const winner = useSelector((state: RootState) => state.game.winner);

  // Watch for victory condition
  useEffect(() => {
    if (winner && gameState === 'playing') {
      setGameState('victory');
    }
  }, [winner, gameState]);

  const handleStartGame = (config: {
    playerCount: number;
    networkSize: number;
    networkType: 'scale-free' | 'small-world' | 'random';
  }) => {
    // Generate network
    const graph =
      config.networkType === 'scale-free'
        ? NetworkGenerator.generateScaleFreeNetwork(config.networkSize, 3)
        : config.networkType === 'small-world'
        ? NetworkGenerator.generateSmallWorldNetwork(config.networkSize, 4, 0.1)
        : NetworkGenerator.generateRandomNetwork(config.networkSize, 0.05);

    // Convert Map to Array for Redux
    const nodes = Array.from(graph.nodes.values());
    const edges = Array.from(graph.edges.values());

    dispatch(
      setNetwork({
        nodes,
        edges,
        topology: config.networkType,
      })
    );

    // Initialize players
    const players: Player[] = [];
    const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B']; // Blue, Red, Green, Orange

    for (let i = 0; i < config.playerCount; i++) {
      players.push({
        id: `player-${i}`,
        name: `Player ${i + 1}`,
        type: 'human',
        color: colors[i],
        resources: {
          influence: 100,
          credibility: 100,
          research: 50,
        },
        stats: {
          memesDeployed: 0,
          nodesControlled: 0,
          factChecksSuccessful: 0,
          conversionsAchieved: 0,
        },
        isActive: true,
      });
    }

    dispatch(
      initializeGame({
        players,
        settings: {
          difficulty: 'medium',
          maxTurns: 100,
          startingResources: 100,
          networkSize: config.networkSize,
          networkType: config.networkType,
        },
      })
    );

    // Initialize game manager
    const manager = new GameManager({
      playerCount: config.playerCount,
      networkSize: config.networkSize,
      networkType: config.networkType,
      turnLimit: 100,
      aiDifficulty: 'medium',
    });
    setGameManager(manager);

    setGameState('playing');
  };

  const handleReturnToMenu = () => {
    setGameState('menu');
    setGameManager(null);
  };

  const handlePlayAgain = () => {
    setGameState('menu');
    setGameManager(null);
  };

  return (
    <>
      {gameState === 'menu' && <MainMenu onStartGame={handleStartGame} />}
      {gameState === 'playing' && <GameplayScreen />}
      {gameState === 'victory' && (
        <VictoryScreen onReturnToMenu={handleReturnToMenu} onPlayAgain={handlePlayAgain} />
      )}
    </>
  );
}
