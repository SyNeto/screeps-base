# Screeps Base Setup Guide

This guide covers the setup and development workflow for the Screeps Bot project.

## ⚙️ Initial Setup

### Prerequisites
- Node.js (v14 or higher)
- Git
- Screeps account (Steam or official website)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone git@github.com:SyNeto/screeps-base.git
   cd screeps-base
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure build targets**
   
   Copy the configuration template and customize your paths:
   ```bash
   cp screeps.config.example.json screeps.config.json
   ```
   
   Edit `screeps.config.json` to set your Screeps client paths:
   ```json
   {
     "servers": [
       {
         "name": "local-dist",
         "path": "dist/main.js",
         "enabled": true
       },
       {
         "name": "official-server",
         "path": "/path/to/your/screeps/client/official/default/main.js",
         "enabled": true
       }
     ]
   }
   ```

   **Finding your Screeps client path:**
   - Open Screeps client
   - Look for "Open local folder" button in lower left corner
   - Copy the path shown and update it in `screeps.config.json`

   ![Setup Button](../img/setup_0001.png)
   
   **Multiple server support:**
   - Enable/disable servers by setting `"enabled": true/false`
   - Add as many servers as needed
   - Build deploys to all enabled servers simultaneously

4. **Start development**
   ```bash
   npm run build
   ```

## 🔧 Development Workflow

### Build Process
- **Development build**: `npm run build`
- **Watch mode**: `npm run build --watch` (if configured)
- **Output**: Deploys to all enabled servers in `screeps.config.json`
- **Configuration**: Managed via `screeps.config.json` (not tracked in git)

### Project Structure
```
screeps_base/
├── src/
│   ├── main.js              # Main game loop
│   ├── prototypes/          # Creep extensions
│   └── roles/               # Role implementations
├── docs/                    # Documentation
├── dist/                    # Build output
└── rollup.config.js         # Build configuration
```

### Code Organization
- **BaseRole Pattern**: All roles extend `BaseRole` class
- **State Machine**: Each role uses state-based behavior
- **Memory Management**: Automatic cleanup of dead creeps
- **Target System**: Unified targeting for creeps

## 🚀 Getting Started

1. **Build the project**: `npm run build`
2. **Open Screeps**: Launch your Screeps client
3. **Create a spawn**: Place your first spawn in-game
4. **Watch it work**: The bot will automatically start spawning and managing creeps

## 📚 Next Steps

- Read the [Architecture Documentation](../architecture/ARCHITECTURE_ANALYSIS.md)
- Check the [TODO list](../development/TODO.md) for planned improvements
- Review the [Target System](../architecture/TARGET_SYSTEM_REVIEW.md) for advanced features

## 🐛 Troubleshooting

### Common Issues

**Build fails with module errors:**
- Check that all dependencies are installed: `npm install`
- Verify Node.js version: `node --version`

**Configuration file missing:**
- Copy the template: `cp screeps.config.example.json screeps.config.json`
- Update paths in the new config file

**Code doesn't update in Screeps:**
- Verify paths in `screeps.config.json` are correct
- Check that target servers are `"enabled": true`
- Ensure the Screeps client is running and connected
- Try refreshing the Screeps client

**Bot doesn't spawn creeps:**
- Check console for error messages
- Verify spawn name in `src/main.js` (default: 'Spawn1')
- Ensure adequate energy is available