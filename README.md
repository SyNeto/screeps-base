# Screeps Base 👾

A **state machine-based role framework** for Screeps bots with clean architecture and extensible design.

## 🚀 Quick Start

```bash
git clone git@github.com:SyNeto/screeps-base.git
cd screeps-base
npm install
npm run build
```

**Detailed setup guide:** [docs/setup/SETUP.md](docs/setup/SETUP.md)

## 🏗️ Architecture

This bot implements a **BaseRole framework** where:
- ✅ **State Machine Pattern**: Each role has states with automatic transitions
- ✅ **Memory Persistence**: States and targets saved automatically  
- ✅ **Target System**: Unified targeting for all game objects
- ✅ **Extensible Roles**: Easy to add new behaviors

### Role Examples
```javascript
// Harvester: harvesting <-> delivering
// Builder: harvesting -> building  
// Upgrader: harvesting -> upgrading
// Repairer: harvesting -> repairing
```

## 📁 Project Structure

```
screeps_base/
├── src/
│   ├── main.js              # Framework usage examples
│   ├── roles/
│   │   ├── Base.js          # BaseRole state machine
│   │   ├── Harvester.js     # Basic harvesting role
│   │   └── ...              # Other role implementations
│   └── prototypes/          # Creep.runRole() extension
├── docs/
│   ├── setup/               # Setup and development guides
│   ├── architecture/        # Technical architecture docs
│   └── development/         # TODOs and development notes
└── dist/                    # Build output
```

## 📚 Documentation

- 🔧 **[Setup Guide](docs/setup/SETUP.md)** - Installation and configuration
- 🏛️ **[Architecture Analysis](docs/architecture/ARCHITECTURE_ANALYSIS.md)** - Technical deep dive
- 🎯 **[Target System Review](docs/architecture/TARGET_SYSTEM_REVIEW.md)** - Targeting system details  
- 📋 **[TODO List](docs/development/TODO.md)** - Planned improvements
- 🤖 **[Claude Code Guide](docs/setup/CLAUDE.md)** - AI assistant integration

## 🎯 Current Status

**Stable Features:**
- ✅ BaseRole state machine framework
- ✅ Memory management and cleanup
- ✅ Basic roles (Harvester, Builder, Upgrader, Repairer)
- ✅ Multi-room harvesting (LDHarvester)

**In Development:**
- 🔧 Enhanced target system
- 🔧 Performance optimizations
- 🔧 Error handling improvements

## 🤝 Contributing

This is a personal base template, but feel free to fork and adapt for your own Screeps adventures! 

Check the [TODO list](docs/development/TODO.md) for improvement ideas.