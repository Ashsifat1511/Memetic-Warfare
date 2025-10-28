/**
 * Network Renderer using D3.js
 * Handles visualization of the network graph
 */

import * as d3 from 'd3';
import { Graph, Node, Edge } from './graphStructure';

export interface RenderConfig {
  width: number;
  height: number;
  nodeRadiusScale: [number, number]; // [min, max]
  edgeWidthScale: [number, number]; // [min, max]
  colorScheme: 'belief' | 'alignment' | 'credibility' | 'custom';
  showLabels: boolean;
  enableZoom: boolean;
  enableDrag: boolean;
  forceStrength: {
    charge: number;
    link: number;
    collision: number;
  };
}

export interface VisualEncoding {
  nodeColor: (node: Node) => string;
  nodeSize: (node: Node) => number;
  nodeOpacity: (node: Node) => number;
  edgeColor: (edge: Edge) => string;
  edgeWidth: (edge: Edge) => number;
  edgeOpacity: (edge: Edge) => number;
}

export class NetworkRenderer {
  private svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private g: d3.Selection<SVGGElement, unknown, null, undefined>;
  private config: RenderConfig;
  private visualEncoding: VisualEncoding;
  private simulation: d3.Simulation<any, any> | null;
  private graph: Graph;
  private selectedNode: Node | null;
  private hoveredNode: Node | null;
  
  // D3 selections
  private linkSelection: d3.Selection<SVGLineElement, Edge, SVGGElement, unknown> | null;
  private nodeSelection: d3.Selection<SVGCircleElement, Node, SVGGElement, unknown> | null;
  private labelSelection: d3.Selection<SVGTextElement, Node, SVGGElement, unknown> | null;

  constructor(
    container: HTMLElement,
    config: Partial<RenderConfig> = {}
  ) {
    this.config = {
      width: config.width || 800,
      height: config.height || 600,
      nodeRadiusScale: config.nodeRadiusScale || [5, 15],
      edgeWidthScale: config.edgeWidthScale || [1, 5],
      colorScheme: config.colorScheme || 'belief',
      showLabels: config.showLabels ?? false,
      enableZoom: config.enableZoom ?? true,
      enableDrag: config.enableDrag ?? true,
      forceStrength: config.forceStrength || {
        charge: -300,
        link: 1,
        collision: 1.5,
      },
    };

    this.graph = new Graph();
    this.simulation = null;
    this.selectedNode = null;
    this.hoveredNode = null;
    this.linkSelection = null;
    this.nodeSelection = null;
    this.labelSelection = null;

    // Initialize SVG
    this.svg = d3.select(container)
      .append('svg')
      .attr('width', this.config.width)
      .attr('height', this.config.height);

    this.g = this.svg.append('g');

    // Initialize visual encoding
    this.visualEncoding = this.createDefaultVisualEncoding();

    // Setup zoom if enabled
    if (this.config.enableZoom) {
      this.setupZoom();
    }
  }

  /**
   * Create default visual encoding
   */
  private createDefaultVisualEncoding(): VisualEncoding {
    return {
      nodeColor: (node: Node) => {
        switch (this.config.colorScheme) {
          case 'belief':
            // Color based on primary belief strength
            const beliefStrength = Array.from(node.beliefState.beliefs.values())[0] || 0.5;
            return d3.interpolateBlues(beliefStrength);
          case 'alignment':
            // Color based on political alignment
            return node.beliefState.alignment > 0
              ? d3.interpolateReds((node.beliefState.alignment + 1) / 2)
              : d3.interpolateBlues((1 - node.beliefState.alignment) / 2);
          case 'credibility':
            return d3.interpolateGreens(node.beliefState.credibility);
          default:
            return node.color || '#3b82f6';
        }
      },
      nodeSize: (node: Node) => {
        const influence = node.getInfluenceLevel();
        const [min, max] = this.config.nodeRadiusScale;
        return min + influence * (max - min);
      },
      nodeOpacity: (node: Node) => {
        return node.beliefState.credibility * 0.5 + 0.5; // 0.5 - 1.0
      },
      edgeColor: (edge: Edge) => {
        return `rgba(150, 150, 150, ${edge.strength})`;
      },
      edgeWidth: (edge: Edge) => {
        const [min, max] = this.config.edgeWidthScale;
        return min + edge.strength * (max - min);
      },
      edgeOpacity: (edge: Edge) => {
        return edge.strength * 0.6;
      },
    };
  }

  /**
   * Setup zoom behavior
   */
  private setupZoom(): void {
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 10])
      .on('zoom', (event) => {
        this.g.attr('transform', event.transform);
      });

    this.svg.call(zoom);
  }

  /**
   * Render the graph
   */
  render(graph: Graph): void {
    this.graph = graph;

    // Clear previous render
    this.g.selectAll('*').remove();

    const nodes = graph.getNodes();
    const edges = graph.getEdges();

    // Create force simulation
    this.simulation = d3.forceSimulation(nodes)
      .force('charge', d3.forceManyBody().strength(this.config.forceStrength.charge))
      .force('center', d3.forceCenter(this.config.width / 2, this.config.height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => 
        this.visualEncoding.nodeSize(d) * this.config.forceStrength.collision
      ))
      .force('link', d3.forceLink<Node, Edge>(edges)
        .id((d) => d.id)
        .strength(this.config.forceStrength.link)
      );

    // Render edges
    this.linkSelection = this.g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(edges)
      .enter()
      .append('line')
      .attr('stroke', (d) => this.visualEncoding.edgeColor(d))
      .attr('stroke-width', (d) => this.visualEncoding.edgeWidth(d))
      .attr('stroke-opacity', (d) => this.visualEncoding.edgeOpacity(d));

    // Render nodes
    this.nodeSelection = this.g.append('g')
      .attr('class', 'nodes')
      .selectAll('circle')
      .data(nodes)
      .enter()
      .append('circle')
      .attr('r', (d) => this.visualEncoding.nodeSize(d))
      .attr('fill', (d) => this.visualEncoding.nodeColor(d))
      .attr('opacity', (d) => this.visualEncoding.nodeOpacity(d))
      .attr('stroke', '#fff')
      .attr('stroke-width', 1.5)
      .on('click', (event, d) => this.onNodeClick(event, d))
      .on('mouseenter', (event, d) => this.onNodeHover(event, d))
      .on('mouseleave', (event, d) => this.onNodeUnhover(event, d));

    // Enable drag if configured
    if (this.config.enableDrag) {
      const drag = d3.drag<SVGCircleElement, Node>()
        .on('start', (event, d) => this.onDragStart(event, d))
        .on('drag', (event, d) => this.onDrag(event, d))
        .on('end', (event, d) => this.onDragEnd(event, d));

      this.nodeSelection.call(drag);
    }

    // Render labels if enabled
    if (this.config.showLabels) {
      this.labelSelection = this.g.append('g')
        .attr('class', 'labels')
        .selectAll('text')
        .data(nodes)
        .enter()
        .append('text')
        .text((d) => d.label)
        .attr('font-size', 10)
        .attr('dx', 12)
        .attr('dy', 4)
        .attr('fill', '#333');
    }

    // Update positions on tick
    if (this.simulation) {
      this.simulation.on('tick', () => this.updatePositions());
    }
  }

  /**
   * Update positions during simulation
   */
  private updatePositions(): void {
    if (this.linkSelection) {
      this.linkSelection
        .attr('x1', (d) => {
          const source = this.graph.nodes.get(d.source as any as string) || d.source as any;
          return source.position?.x || source.x;
        })
        .attr('y1', (d) => {
          const source = this.graph.nodes.get(d.source as any as string) || d.source as any;
          return source.position?.y || source.y;
        })
        .attr('x2', (d) => {
          const target = this.graph.nodes.get(d.target as any as string) || d.target as any;
          return target.position?.x || target.x;
        })
        .attr('y2', (d) => {
          const target = this.graph.nodes.get(d.target as any as string) || d.target as any;
          return target.position?.y || target.y;
        });
    }

    if (this.nodeSelection) {
      this.nodeSelection
        .attr('cx', (d) => d.position.x)
        .attr('cy', (d) => d.position.y);
    }

    if (this.labelSelection) {
      this.labelSelection
        .attr('x', (d) => d.position.x)
        .attr('y', (d) => d.position.y);
    }
  }

  /**
   * Handle node click
   */
  private onNodeClick(event: MouseEvent, node: Node): void {
    this.selectedNode = node;
    this.highlightNode(node);
    
    // Emit custom event
    const customEvent = new CustomEvent('nodeSelected', { detail: node });
    event.target?.dispatchEvent(customEvent);
  }

  /**
   * Handle node hover
   */
  private onNodeHover(event: MouseEvent, node: Node): void {
    this.hoveredNode = node;
    
    // Show tooltip
    this.showTooltip(event, node);
  }

  /**
   * Handle node unhover
   */
  private onNodeUnhover(event: MouseEvent, node: Node): void {
    this.hoveredNode = null;
    this.hideTooltip();
  }

  /**
   * Highlight a node and its connections
   */
  private highlightNode(node: Node): void {
    const neighbors = this.graph.getNeighbors(node.id).map((n) => n.id);
    
    if (this.nodeSelection) {
      this.nodeSelection
        .attr('opacity', (d) => {
          if (d.id === node.id || neighbors.includes(d.id)) {
            return 1;
          }
          return 0.2;
        })
        .attr('stroke-width', (d) => d.id === node.id ? 3 : 1.5);
    }

    if (this.linkSelection) {
      this.linkSelection
        .attr('stroke-opacity', (d) => {
          if (d.source === node.id || d.target === node.id) {
            return 1;
          }
          return 0.1;
        });
    }
  }

  /**
   * Reset highlighting
   */
  resetHighlight(): void {
    if (this.nodeSelection) {
      this.nodeSelection
        .attr('opacity', (d) => this.visualEncoding.nodeOpacity(d))
        .attr('stroke-width', 1.5);
    }

    if (this.linkSelection) {
      this.linkSelection
        .attr('stroke-opacity', (d) => this.visualEncoding.edgeOpacity(d));
    }

    this.selectedNode = null;
  }

  /**
   * Show tooltip
   */
  private showTooltip(event: MouseEvent, node: Node): void {
    // Simplified - would use actual tooltip component
    console.log('Tooltip:', {
      id: node.id,
      credibility: node.beliefState.credibility.toFixed(2),
      resistance: node.beliefState.resistance.toFixed(2),
      degree: node.degree,
    });
  }

  /**
   * Hide tooltip
   */
  private hideTooltip(): void {
    // Simplified
  }

  /**
   * Drag handlers
   */
  private onDragStart(event: d3.D3DragEvent<SVGCircleElement, Node, Node>, node: Node): void {
    if (!event.active && this.simulation) {
      this.simulation.alphaTarget(0.3).restart();
    }
    node.force = { x: 0, y: 0 };
  }

  private onDrag(event: d3.D3DragEvent<SVGCircleElement, Node, Node>, node: Node): void {
    node.position.x = event.x;
    node.position.y = event.y;
  }

  private onDragEnd(event: d3.D3DragEvent<SVGCircleElement, Node, Node>, node: Node): void {
    if (!event.active && this.simulation) {
      this.simulation.alphaTarget(0);
    }
  }

  /**
   * Animate meme propagation
   */
  animatePropagation(memeId: string, infectedNodes: Set<string>): void {
    if (!this.nodeSelection) return;

    this.nodeSelection
      .transition()
      .duration(500)
      .attr('fill', (d) => {
        if (infectedNodes.has(d.id)) {
          return '#ef4444'; // Red for infected
        }
        return this.visualEncoding.nodeColor(d);
      })
      .attr('r', (d) => {
        if (infectedNodes.has(d.id)) {
          return this.visualEncoding.nodeSize(d) * 1.2;
        }
        return this.visualEncoding.nodeSize(d);
      });
  }

  /**
   * Update visual encoding
   */
  updateVisualEncoding(encoding: Partial<VisualEncoding>): void {
    this.visualEncoding = { ...this.visualEncoding, ...encoding };
    this.refresh();
  }

  /**
   * Refresh visualization without recreating simulation
   */
  refresh(): void {
    if (this.nodeSelection) {
      this.nodeSelection
        .attr('fill', (d) => this.visualEncoding.nodeColor(d))
        .attr('r', (d) => this.visualEncoding.nodeSize(d))
        .attr('opacity', (d) => this.visualEncoding.nodeOpacity(d));
    }

    if (this.linkSelection) {
      this.linkSelection
        .attr('stroke', (d) => this.visualEncoding.edgeColor(d))
        .attr('stroke-width', (d) => this.visualEncoding.edgeWidth(d))
        .attr('stroke-opacity', (d) => this.visualEncoding.edgeOpacity(d));
    }
  }

  /**
   * Stop simulation
   */
  stop(): void {
    if (this.simulation) {
      this.simulation.stop();
    }
  }

  /**
   * Restart simulation
   */
  restart(): void {
    if (this.simulation) {
      this.simulation.alpha(1).restart();
    }
  }

  /**
   * Destroy renderer
   */
  destroy(): void {
    this.stop();
    this.svg.remove();
  }

  /**
   * Get selected node
   */
  getSelectedNode(): Node | null {
    return this.selectedNode;
  }

  /**
   * Set color scheme
   */
  setColorScheme(scheme: 'belief' | 'alignment' | 'credibility' | 'custom'): void {
    this.config.colorScheme = scheme;
    this.visualEncoding = this.createDefaultVisualEncoding();
    this.refresh();
  }

  /**
   * Toggle labels
   */
  toggleLabels(show: boolean): void {
    this.config.showLabels = show;
    if (show && !this.labelSelection) {
      // Add labels
      this.render(this.graph);
    } else if (!show && this.labelSelection) {
      // Remove labels
      this.labelSelection.remove();
      this.labelSelection = null;
    }
  }

  /**
   * Resize renderer
   */
  resize(width: number, height: number): void {
    this.config.width = width;
    this.config.height = height;
    
    this.svg
      .attr('width', width)
      .attr('height', height);

    if (this.simulation) {
      this.simulation
        .force('center', d3.forceCenter(width / 2, height / 2))
        .alpha(1)
        .restart();
    }
  }
}
