# Memetic Warfare - System Architecture Overview

## Project Structure
```
memetic-warfare/
├── src/
│   ├── algorithms/          # AI algorithms (Phase 2)
│   │   ├── bayesian/        # Belief propagation
│   │   ├── genetic/         # Meme evolution
│   │   ├── alphabeta/       # AI strategy
│   │   ├── fuzzy/           # Resistance modeling
│   │   └── fol/             # Fact checking
│   │
│   ├── network/             # Network dynamics (Phase 3)
│   │   ├── graphStructure   # Graph data structures
│   │   ├── networkGenerator # Topology generators
│   │   ├── propagationEngine # Meme spreading
│   │   └── networkRenderer  # D3.js visualization
│   │
│   ├── game/                # Game logic (Phase 4)
│   │   ├── gameLoop         # Turn execution
│   │   ├── playerActions    # 5 player actions
│   │   ├── victoryConditions # 4 victory types
│   │   └── gameManager      # System coordinator
│   │
│   ├── store/               # State management (Phase 4)
│   │   ├── gameSlice        # Game state
│   │   ├── networkSlice     # Network state
│   │   ├── memeSlice        # Meme state
│   │   ├── aiSlice          # AI state
│   │   ├── uiSlice          # UI state
│   │   └── index            # Redux store
│   │
│   ├── workers/             # Web Workers (Phase 5)
│   │   ├── aiWorker         # AI computation
│   │   ├── evolutionWorker  # Genetic algorithm
│   │   ├── propagationWorker # Network simulation
│   │   └── workerManager    # Worker coordination
│   │
│   ├── utils/               # Performance (Phase 5)
│   │   ├── performanceMonitor # Metrics tracking
│   │   ├── cacheManager     # Caching system
│   │   ├── batchProcessor   # Batch processing
│   │   └── optimizationUtils # Optimization tools
│   │
│   ├── components/          # React UI (Phase 6 - TODO)
│   └── app/                 # Next.js pages
```

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                       │
│  (React Components + D3.js Visualization - Phase 6)         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                      REDUX STORE (Phase 4)                   │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐  │
│  │  Game    │ Network  │   Meme   │    AI    │    UI    │  │
│  │  Slice   │  Slice   │  Slice   │  Slice   │  Slice   │  │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                    GAME MANAGER (Phase 4)                    │
│  ┌─────────────────┬──────────────────┬─────────────────┐  │
│  │   Game Loop     │ Player Actions   │ Victory Check   │  │
│  └─────────────────┴──────────────────┴─────────────────┘  │
└──────┬──────────────────────────────────────────────┬───────┘
       │                                               │
       ↓                                               ↓
┌──────────────────────┐                    ┌──────────────────┐
│  WORKER MANAGER      │                    │  CACHE MANAGER   │
│  (Phase 5)           │                    │  (Phase 5)       │
│  ┌────────────────┐  │                    │  ┌────────────┐  │
│  │ AI Worker      │  │                    │  │ LRU Cache  │  │
│  │ Evolution Wrk  │  │                    │  │ Memoization│  │
│  │ Propagation Wrk│  │                    │  └────────────┘  │
│  └────────────────┘  │                    └──────────────────┘
└──────┬───────────────┘
       │
       ↓
┌─────────────────────────────────────────────────────────────┐
│                    AI ALGORITHMS (Phase 2)                   │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐  │
│  │ Bayesian │ Genetic  │ Alpha-   │  Fuzzy   │   FOL    │  │
│  │ Network  │Algorithm │  Beta    │  Logic   │  Engine  │  │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘  │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ↓
┌─────────────────────────────────────────────────────────────┐
│                  NETWORK DYNAMICS (Phase 3)                  │
│  ┌──────────────────┬───────────────────┬────────────────┐  │
│  │ Graph Structure  │ Propagation Eng.  │  D3 Renderer   │  │
│  │ (Nodes + Edges)  │ (Meme Spreading)  │ (Visualization)│  │
│  └──────────────────┴───────────────────┴────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Component Interactions

### Player Turn Flow
```
1. User performs action (deploy meme, evolve, build, factcheck, research)
2. Action validated by PlayerActions system
3. Redux store updated (resources, stats, history)
4. GameLoop processes turn:
   - Update meme propagation (via Worker or direct)
   - Check victory conditions
   - Advance to next player
5. Network visualization updates (D3.js)
6. UI reflects new state
```

### AI Turn Flow
```
1. GameLoop detects AI player turn
2. Submit AI computation task to WorkerManager
3. AI Worker processes:
   - Evaluate game state
   - Run Alpha-Beta pruning
   - Select best action
4. Worker returns result to main thread
5. Execute AI action via PlayerActions
6. Continue turn flow as normal
```

### Meme Evolution Flow
```
1. Player triggers evolve action
2. Submit evolution task to WorkerManager
3. Evolution Worker:
   - Initialize/load population
   - Run genetic algorithm for N generations
   - Report progress every 10 generations
4. Return best evolved meme
5. Update MemeSlice with new genome
6. Notify player of results
```

### Network Propagation Flow
```
1. Turn ends, propagation step triggered
2. Option A: Direct execution
   - PropagationEngine.step() called
   - SIR model updates node states
3. Option B: Worker execution
   - Submit propagation task
   - Worker processes steps
   - Returns updated state
4. NetworkSlice updated with new states
5. Visualization reflects changes
6. Cascade detection runs
7. Echo chambers identified
```

## Performance Optimization Flow

### Caching Strategy
```
1. Expensive computation requested
2. Check CacheManager for cached result
3. If cache hit: return immediately
4. If cache miss:
   - Compute result
   - Store in cache with TTL
   - Return result
5. LRU eviction when cache full
```

### Batch Processing
```
1. Multiple small operations queued
2. BatchProcessor collects operations
3. Wait for batch size or timeout
4. Process batch together
5. Return individual results
6. Reduces per-operation overhead
```

### Adaptive Quality
```
1. FPS Counter monitors frame rate
2. If FPS < target: reduce quality
3. If FPS > target: increase quality
4. Quality affects:
   - Particle count
   - Shadow rendering
   - Antialiasing
   - Detail level
```

## Technology Stack Summary

**Framework:** Next.js 16.0 with App Router
**Language:** TypeScript (strict mode)
**State Management:** Redux Toolkit
**Visualization:** D3.js v7
**Styling:** Tailwind CSS
**Testing:** Jest + React Testing Library (planned)
**Performance:** Web Workers + Custom optimizations

## Completed Phases
- ✅ Phase 1: Project Setup
- ✅ Phase 2: AI Algorithms (5 algorithms)
- ✅ Phase 3: Network Dynamics
- ✅ Phase 4: Game Logic & State Management
- ✅ Phase 5: Web Workers & Performance

## Remaining Phases
- ⏳ Phase 6: UI Implementation (2 weeks)
- ⏳ Phase 7: Testing & Polish (1 week)
- ⏳ Phase 8: Documentation (1 week)

Total: ~7,610 lines of production code across 35+ files
