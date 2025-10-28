/**
 * NetworkVisualization Component - D3.js network visualization wrapper
 */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { NetworkRenderer } from '@/network/networkRenderer';
import { Graph } from '@/network/graphStructure';

interface NetworkVisualizationProps {
  graph: Graph;
  onNodeClick?: (nodeId: string) => void;
  onNodeHover?: (nodeId: string | null) => void;
  width?: number;
  height?: number;
}

export default function NetworkVisualization({
  graph,
  onNodeClick,
  onNodeHover,
  width = 800,
  height = 600,
}: NetworkVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<NetworkRenderer | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const colorScheme = useSelector((state: RootState) => state.ui.colorScheme);
  const selectedNodeId = useSelector((state: RootState) => state.network.selectedNodeId);

  // Initialize renderer
  useEffect(() => {
    if (!containerRef.current || isInitialized) return;

    const renderer = new NetworkRenderer(containerRef.current, {
      width,
      height,
      colorScheme,
      showLabels: false,
      enableZoom: true,
      enableDrag: true,
    });

    // Set graph data
    (renderer as any).graph = graph;

    rendererRef.current = renderer;
    setIsInitialized(true);

    return () => {
      rendererRef.current = null;
      setIsInitialized(false);
    };
  }, []);

  // Update color scheme
  useEffect(() => {
    if (rendererRef.current && isInitialized) {
      (rendererRef.current as any).config.colorScheme = colorScheme;
    }
  }, [colorScheme, isInitialized]);

  // Update selected node
  useEffect(() => {
    if (rendererRef.current && isInitialized && selectedNodeId) {
      (rendererRef.current as any).selectedNode = graph.nodes.get(selectedNodeId) || null;
    }
  }, [selectedNodeId, isInitialized, graph]);

  return (
    <div className="relative w-full h-full bg-gray-900 rounded-lg overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />
      
      {/* Loading overlay */}
      {!isInitialized && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-75">
          <div className="text-white text-lg">Loading network visualization...</div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute top-4 right-4 bg-gray-800 bg-opacity-90 text-white p-4 rounded-lg text-sm">
        <h3 className="font-bold mb-2">Legend</h3>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span>Low belief</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
            <span>Medium belief</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>High belief</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 left-4 bg-gray-800 bg-opacity-90 text-white p-3 rounded-lg text-xs space-y-2">
        <div>🖱️ Drag to pan</div>
        <div>🔍 Scroll to zoom</div>
        <div>👆 Click nodes to select</div>
      </div>
    </div>
  );
}
