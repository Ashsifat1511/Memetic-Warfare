# Memetic Warfare - Influence Protocol

## 🎮 Game Overview

**Memetic Warfare: Influence Protocol** is a strategic social network simulation game where players compete to control information flow, deploy memes, and achieve dominance through influence, credibility, or research breakthroughs.

### Key Features
- **5 Advanced AI Algorithms:** Genetic Evolution, Bayesian Networks, Alpha-Beta Search, Fuzzy Logic, First-Order Logic
- **Dynamic Network Simulation:** Scale-Free, Small-World, and Random network topologies
- **4 Victory Conditions:** Dominance, Credibility, Memetic, Research
- **Real-time Visualization:** D3.js powered network rendering
- **Performance Optimized:** Web Workers for complex computations
- **Strategic Gameplay:** Deploy, evolve, fact-check, and research

## 🚀 Quick Start

### Prerequisites
- **Node.js:** 20.x or higher
- **npm:** 10.x or higher
- **Browser:** Modern browser with ES6+ support

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd memetic-warfare

# Install dependencies
npm install

# Run development server
npm run dev

# Open browser to http://localhost:3000
```

### First Game

1. **Launch the game:** Open http://localhost:3000
2. **Configure game:**
   - Choose number of players (2-4)
   - Select network size (50-500 nodes)
   - Pick network type (Scale-Free/Small-World/Random)
3. **Play:**
   - Deploy memes to spread influence
   - Evolve strategies with genetic algorithms
   - Build credibility or fact-check opponents
   - Research new techniques
4. **Win:** Achieve one of 4 victory conditions first!

## 📖 How to Play

### Game Setup

#### Network Types
- **Scale-Free:** Hub-based networks with influential nodes (realistic social networks)
- **Small-World:** High clustering with short paths (community-based)
- **Random:** Uniform connections (unpredictable spread)

#### Resources
- **Influence (🔵):** Deploy memes, build credibility (starts at 100)
- **Credibility (💚):** Fact-check, resist misinformation (starts at 100)
- **Research (🔬):** Unlock new strategies (starts at 50)

### Player Actions

#### 1. Deploy Meme (Cost: 10 Influence)
Deploy a meme to a network node to start spreading influence.
- Select target node
- Meme spreads based on genome properties
- Infection rate depends on network structure

#### 2. Evolve Strategy (Cost: 20 Research)
Use genetic algorithms to optimize your meme genomes.
- Increases virality, resilience, adaptability
- Creates new generation of memes
- Adapts to network conditions

#### 3. Build Credibility (Cost: 15 Influence)
Increase your credibility score to resist fact-checks.
- Improves defensive capabilities
- Required for Credibility Victory
- Protects against opponent attacks

#### 4. Fact Check (Cost: 10 Credibility)
Counter opponent memes with fact-checking.
- Reduces opponent influence
- Requires high credibility
- Strategic timing is key

#### 5. Research (Cost: 5 Influence)
Conduct research to unlock advanced techniques.
- Increases research points
- Required for Research Victory
- Enables better strategies

#### 6. End Turn
Pass to next player and trigger network propagation.

### Victory Conditions

#### 1. Dominance Victory (60% network control)
Control 60% or more of network nodes.
- **Strategy:** Aggressive meme deployment
- **Focus:** High virality genomes
- **Counter:** Opponent fact-checking

#### 2. Credibility Victory (80% credibility score)
Achieve 80% or higher credibility rating.
- **Strategy:** Build credibility consistently
- **Focus:** Defensive play
- **Counter:** Opponent meme deployment

#### 3. Memetic Victory (5 successful evolutions)
Successfully evolve memes 5 times.
- **Strategy:** Constant research and evolution
- **Focus:** Resource management
- **Counter:** Disrupt opponent research

#### 4. Research Victory (500 research points)
Accumulate 500 research points.
- **Strategy:** Research-focused gameplay
- **Focus:** Long-term planning
- **Counter:** Aggressive expansion

### Game Interface

#### Main Screen Layout
```
┌─────────────────────────────────────────────────────────┐
│ Turn: 005 | Current: Player 1 | Phase: Playing          │
├──────────┬─────────────────────────────────┬────────────┤
│ Player   │   Network Visualization         │   Active   │
│ Stats    │   (D3.js Interactive Graph)     │   Memes    │
│          │                                  │            │
│ Resources│   • Zoom/Pan Controls            │ • Genome   │
│ Victory  │   • Node Selection               │ • Stats    │
│ Progress │   • Color Coding                 │ • Tracking │
│          │                                  │            │
│ Actions  │   Legend & Statistics            │ Scrollable │
│ Panel    │                                  │ List       │
└──────────┴─────────────────────────────────┴────────────┘
```

#### Color Coding
- **Blue Nodes:** Player 1 controlled
- **Red Nodes:** Player 2 controlled
- **Green Nodes:** Player 3 controlled
- **Orange Nodes:** Player 4 controlled
- **Gray Nodes:** Neutral (not controlled)

## 🎯 Strategy Guide

### Early Game (Turns 1-10)
- **Deploy memes** to key hub nodes in Scale-Free networks
- **Build credibility** if planning defensive strategy
- **Research** to unlock evolution options
- Identify network bottlenecks and influential nodes

### Mid Game (Turns 11-30)
- **Evolve memes** for better spread characteristics
- **Fact-check** opponent memes before they dominate
- **Expand control** to secondary hub nodes
- Monitor victory progress of all players

### Late Game (Turns 31+)
- **Focus on victory condition** you're closest to
- **Block opponents** from achieving their victories
- **Deploy aggressively** if behind
- **Defend territory** if leading

### Advanced Tactics

#### Network Analysis
- Identify hub nodes (high degree) in Scale-Free networks
- Target bridge nodes connecting communities
- Control bottleneck nodes to prevent opponent spread

#### Resource Management
- Balance spending across all three resources
- Don't over-invest in single strategy
- Save resources for critical moments
- Research early for mid-game advantage

#### Counter-Strategies
- **vs. Dominance:** Fact-check aggressively
- **vs. Credibility:** Deploy memes to force spending
- **vs. Memetic:** Disrupt research actions
- **vs. Research:** Apply pressure with memes

## 🔧 Configuration

### Game Settings

#### Player Count (2-4)
- **2 Players:** Head-to-head strategic depth
- **3 Players:** Balanced alliances and competition
- **4 Players:** Complex multi-player dynamics

#### Network Size (50-500 nodes)
- **Small (50-100):** Fast games, high competition
- **Medium (100-300):** Balanced gameplay
- **Large (300-500):** Epic battles, long games

#### Difficulty (AI Players)
- **Easy:** AI makes basic decisions
- **Medium:** AI uses strategic planning
- **Hard:** AI optimizes with all algorithms

### Advanced Options (Future)
- Turn limit configuration
- Starting resource amounts
- Victory condition thresholds
- Custom network topologies

## 🎲 Gameplay Tips

### For Beginners
1. Start with **2 players** and **Small network**
2. Try **Dominance victory** (most straightforward)
3. Deploy memes to **high-degree nodes** (hubs)
4. Watch the **tutorial overlay** (future feature)
5. Experiment with different strategies

### For Advanced Players
1. Master all **4 victory paths**
2. Learn **network topology differences**
3. Time your **fact-checks** strategically
4. **Evolve memes** for specific network types
5. **Read opponent strategy** and counter

### Common Mistakes to Avoid
- ❌ Spending all resources on one action type
- ❌ Ignoring opponent victory progress
- ❌ Deploying to low-influence nodes
- ❌ Not evolving memes mid-game
- ❌ Fact-checking too early or too late

## 🏆 Scoring & Progression

### Statistics Tracked
- **Memes Deployed:** Total memes sent to network
- **Nodes Controlled:** Current network influence
- **Fact Checks Successful:** Opponent memes countered
- **Conversions Achieved:** Nodes flipped to your control

### Victory Progress Bars
Each victory type shows real-time progress:
- Dominance: Nodes controlled / Total nodes
- Credibility: Current credibility / 80%
- Memetic: Evolution cycles / 5
- Research: Research points / 500

## 📊 Game Mechanics

### Meme Genome Properties
Each meme has 8 genetic properties (0.0 - 1.0):
- **Virality:** How fast the meme spreads
- **Resilience:** Resistance to fact-checking
- **Mutation Rate:** Adaptability during spread
- **Adaptability:** Response to network conditions
- **Engagement:** Node conversion effectiveness
- **Controversy:** Double-edged spread modifier
- **Credibility:** Trust factor
- **Longevity:** Persistence in network

### Network Propagation
Memes spread automatically each turn:
1. **Infection Check:** Each infected node tries to spread
2. **Neighbor Selection:** Based on edge strength
3. **Transmission Probability:** Calculated from genome + edge
4. **Belief Update:** Bayesian network updates node states
5. **Control Change:** Nodes flip when belief threshold met

### AI Behavior
AI players use multiple algorithms:
- **Genetic Algorithm:** Optimize meme genomes
- **Alpha-Beta Search:** Plan multi-turn strategies
- **Bayesian Networks:** Predict information spread
- **Fuzzy Logic:** Evaluate uncertain situations
- **FOL Engine:** Verify strategic conditions

## 🎨 Customization (Future)

### Meme Customization
- Upload custom icons
- Name your memes
- Create meme lineages
- Track evolution history

### Network Customization
- Import custom graphs
- Create community structures
- Set custom edge weights
- Design challenge scenarios

## 🐛 Troubleshooting

### Common Issues

**Game won't load:**
- Check browser console for errors
- Verify Node.js version (20+)
- Clear browser cache
- Restart development server

**Network visualization slow:**
- Reduce network size
- Close other browser tabs
- Enable hardware acceleration
- Use Chrome or Firefox

**Actions not working:**
- Check if you have enough resources
- Verify it's your turn
- Ensure a node is selected (if required)
- Check victory condition hasn't been met

**Turn not advancing:**
- Click "End Turn" button
- Wait for AI player processing
- Check for network propagation completion

## 📱 Keyboard Shortcuts (Future Feature)

```
Space       - End Turn
1-5         - Select Action (Deploy, Evolve, Build, Fact-Check, Research)
ESC         - Cancel Action
+/-         - Zoom Network
Arrow Keys  - Pan Network
R           - Reset Zoom
H           - Show Help
```

## 🌐 Browser Compatibility

### Fully Supported
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+

### Minimum Requirements
- ES6+ support
- WebGL for D3.js visualization
- Web Workers
- LocalStorage

## 📈 Performance Optimization

### For Best Performance
- Use **Chrome or Firefox** (best D3.js performance)
- Enable **hardware acceleration**
- Close **unnecessary tabs**
- Use **smaller networks** on slower devices
- Disable **browser extensions** if lagging

### System Requirements
- **Minimum:** 4GB RAM, Dual-Core CPU
- **Recommended:** 8GB RAM, Quad-Core CPU
- **Optimal:** 16GB RAM, Modern CPU/GPU

## 🔮 Future Features

### Planned Additions
- [ ] Multiplayer online mode
- [ ] Replay system
- [ ] Tournament mode
- [ ] Custom meme editor
- [ ] Achievement system
- [ ] Leaderboards
- [ ] AI difficulty slider
- [ ] Sound effects & music
- [ ] Mobile version
- [ ] Mod support

## 📞 Support

### Getting Help
- Check this User Guide
- Read API Documentation
- Review Architecture Overview
- Check GitHub Issues
- Join Discord community (future)

### Reporting Bugs
1. Check existing issues
2. Provide reproduction steps
3. Include browser/system info
4. Attach error messages
5. Submit with logs

## 🎓 Learning Resources

### Understanding the Game
- **Architecture Overview:** System design and components
- **API Documentation:** Technical reference
- **Developer Guide:** Extending the game
- **Test Suite:** Example usage

### Related Concepts
- **Network Science:** Graph theory, social networks
- **Information Diffusion:** Epidemic models, cascades
- **Game Theory:** Strategic decision-making
- **Artificial Intelligence:** Search algorithms, learning

---

**Version:** 1.0.0  
**Authors:** Faysal Mahmud (2007068) & Ashrarul Haque Sifat (2007082)  
**Course:** CSE 4110 - Artificial Intelligence Laboratory  
**Institution:** CUET, Bangladesh  
**Date:** October 2025
