# How to Run Memetic Warfare

## 🚀 Quick Start (3 steps)

### 1. Install Dependencies
```powershell
cd "C:\Users\HH\Desktop\MEMETIC WARFARE\memetic-warfare"
npm install
```

### 2. Run Development Server
```powershell
npm run dev
```

### 3. Open Browser
Navigate to: **http://localhost:3000**

---

## 📋 Available Commands

### Development
```powershell
# Start development server (hot reload enabled)
npm run dev

# Start on different port
$env:PORT=3001; npm run dev
```

### Production Build
```powershell
# Build for production
npm run build

# Start production server
npm start

# Build and start
npm run build; npm start
```

### Testing
```powershell
# Run all tests
npm test

# Run tests without coverage
npm test -- --no-coverage

# Run specific test file
npm test -- --testPathPattern=networkGenerator

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Code Quality
```powershell
# Run linter
npm run lint

# Fix linting issues
npm run lint -- --fix

# Type check
npx tsc --noEmit
```

---

## 🎮 Using the Application

### After Starting the Dev Server:

1. **Main Menu** will appear
   - Select network type (Scale-Free, Small-World, Random)
   - Choose number of nodes (50-500)
   - Select game mode (Single Player, vs AI)

2. **Gameplay Screen**
   - View network visualization
   - Deploy memes from selected nodes
   - Monitor spread and influence
   - Use player actions (Deploy, Evolve, Fact-Check, Research)

3. **AI Opponent** (if enabled)
   - Choose difficulty: Easy, Medium, Hard, Expert
   - Select personality: Aggressive, Defensive, Deceptive, Truthful, Adaptive
   - Watch AI make strategic moves

### Keyboard Shortcuts
- **Space**: Pause/Resume simulation
- **R**: Reset network
- **N**: Generate new network
- **Esc**: Return to main menu

---

## 🐳 Docker Deployment

### Using Docker Compose (Recommended)
```powershell
# Build and start container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop container
docker-compose down

# Rebuild container
docker-compose up -d --build
```

Access at: **http://localhost:3000**

### Using Docker Directly
```powershell
# Build image
docker build -t memetic-warfare .

# Run container
docker run -d -p 3000:3000 --name memetic-warfare memetic-warfare

# View logs
docker logs -f memetic-warfare

# Stop container
docker stop memetic-warfare

# Remove container
docker rm memetic-warfare
```

### Health Check
```powershell
# Check application health
curl http://localhost:3000/api/health

# Or in PowerShell
Invoke-WebRequest -Uri http://localhost:3000/api/health
```

---

## ☁️ Cloud Deployment

### Vercel (Recommended for Next.js)

#### Option 1: Vercel CLI
```powershell
# Install Vercel CLI
npm install -g vercel

# Deploy to production
vercel --prod

# Deploy to preview
vercel
```

#### Option 2: GitHub Integration
1. Push code to GitHub
2. Visit https://vercel.com
3. Import your repository
4. Vercel will auto-deploy on every push to `main`

### Netlify

#### Option 1: Netlify CLI
```powershell
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy to production
netlify deploy --prod

# Deploy to preview
netlify deploy
```

#### Option 2: Drag & Drop
1. Build the project: `npm run build`
2. Visit https://app.netlify.com
3. Drag `.next` folder to deploy

---

## 🔧 Troubleshooting

### Port Already in Use
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or use different port
$env:PORT=3001; npm run dev
```

### Dependencies Issues
```powershell
# Clear cache and reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### Build Errors
```powershell
# Clear Next.js cache
Remove-Item -Recurse -Force .next

# Rebuild
npm run build
```

### TypeScript Errors
```powershell
# Check for type errors
npx tsc --noEmit

# If errors persist, check tsconfig.json settings
```

### Test Failures
```powershell
# Update snapshots
npm test -- -u

# Run tests in debug mode
node --inspect-brk node_modules/.bin/jest --runInBand

# Clear Jest cache
npm test -- --clearCache
```

---

## 📊 Performance Tips

### Development
- Use `npm run dev` for hot module replacement
- Disable React DevTools in production builds
- Use Chrome DevTools Performance tab to profile

### Production
- Always run `npm run build` before deploying
- Enable gzip compression on your server
- Use CDN for static assets
- Monitor with `/api/health` endpoint

### Large Networks (500+ nodes)
- Reduce update frequency in settings
- Disable animations if experiencing lag
- Use Web Workers (already enabled)
- Consider reducing visual effects

---

## 🧪 Testing Features

### Test AI Personalities
```powershell
# Run AI tests
npm test -- --testPathPattern=aiPlayer

# Test different difficulties in browser:
# 1. npm run dev
# 2. Navigate to game setup
# 3. Select AI opponent
# 4. Try each difficulty/personality combination
```

### Test Network Generation
```powershell
# Run network tests
npm test -- --testPathPattern=networkGenerator

# Test in browser:
# 1. Main menu → Select network type
# 2. Try different sizes (50, 100, 200, 500 nodes)
# 3. Observe generation speed and visualization
```

### Test Meme Evolution
```powershell
# Run genetic algorithm tests
npm test -- --testPathPattern=geneticAlgorithm

# Test in gameplay:
# 1. Deploy a meme
# 2. Use "Evolve" action multiple times
# 3. Observe fitness improvements in stats panel
```

---

## 📁 Project Structure Quick Reference

```
memetic-warfare/
├── src/
│   ├── app/           # Next.js app router pages
│   ├── algorithms/    # 5 AI algorithms
│   ├── components/    # React UI components
│   ├── game/          # Game logic + AI player
│   ├── network/       # Network generation & propagation
│   ├── store/         # Redux state management
│   ├── utils/         # Utilities & helpers
│   └── workers/       # Web workers for background processing
├── tests/             # Test suites
├── docs/              # Documentation
├── public/            # Static assets
└── package.json       # Dependencies & scripts
```

---

## 🌐 Environment Variables

Create `.env.local` file (optional):

```bash
# Application
NODE_ENV=development
PORT=3000

# Features
ENABLE_MULTIPLAYER=false
ENABLE_ANALYTICS=false
ENABLE_SOUND=true

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Performance
MAX_NETWORK_SIZE=500
MAX_CONCURRENT_MEMES=50

# Monitoring (optional)
SENTRY_DSN=your_sentry_dsn_here
GA_TRACKING_ID=your_ga_id_here

# Security
ALLOWED_ORIGINS=http://localhost:3000
```

---

## 📚 Additional Resources

### Documentation
- **User Guide**: `docs/USER-GUIDE.md`
- **API Docs**: `docs/API-DOCUMENTATION.md`
- **Architecture**: `docs/ARCHITECTURE-DIAGRAMS.md`
- **Deployment**: `docs/DEPLOYMENT-GUIDE.md`

### Getting Help
1. Check documentation in `docs/` folder
2. Run `npm test` to verify setup
3. Check browser console for errors
4. Review `package.json` scripts

### Demo Scenarios
See `docs/phase-10-presentation.md` for:
- AI vs AI battles
- Meme evolution experiments
- Network propagation demos

---

## ✅ Verification Checklist

After installation, verify everything works:

```powershell
# 1. Dependencies installed
npm list --depth=0

# 2. Build succeeds
npm run build

# 3. Tests run
npm test -- --no-coverage

# 4. Dev server starts
npm run dev
# → Check http://localhost:3000

# 5. Health check responds
curl http://localhost:3000/api/health
```

---

## 🎯 Quick Commands Reference

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm test` | Run all tests |
| `npm run lint` | Check code style |
| `docker-compose up -d` | Run in Docker |
| `vercel --prod` | Deploy to Vercel |

---

**Ready to start!** Run `npm run dev` and open http://localhost:3000 🚀
