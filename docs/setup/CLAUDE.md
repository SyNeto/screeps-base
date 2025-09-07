# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Build**: `npm run build` - Uses Rollup to bundle code to `dist/main.js` and Screeps client directory
- **No testing framework configured** - test script currently exits with error
- **No linting tools** - ESLint, Prettier not configured

## Architecture Overview

This is a **Screeps bot codebase** using a sophisticated **state machine-based role system**. Each creep is assigned a role that defines its behavior through states and transitions.

### Core Components

**Main Loop** (`src/main.js`):
- Exports the `loop` function required by Screeps
- Handles memory cleanup for dead creeps  
- Implements spawning logic with population caps per role
- Runs all creeps using their assigned roles via `creep.runRole()`

**Role System** (`src/roles/`):
- **BaseRole** (`Base.js`): Abstract base class implementing state machine pattern
- Roles extend BaseRole and define state configurations with `transition` and `run` methods
- Each role implements `getInitialState()` and state management
- Target management system using game object IDs

**Prototype Extensions** (`src/prototypes/index.js`):
- Adds `runRole()` method to Creep prototype
- Handles role instantiation and execution

### Key Patterns

**State Machine Pattern**:
```javascript
const ROLE_STATES = {
  stateName: {
    transition: (role) => { /* return new state or null */ },
    run: (role) => { /* execute state logic */ }
  }
};
```

**Role Architecture**:
- Extend `BaseRole` class
- Define state configuration object  
- Use memory-based state persistence
- Implement target tracking with getter/setter methods
- Visual debugging with `creep.say()` and path indicators

### Build Configuration

**Rollup Setup** (`rollup.config.js`):
- Input: `src/main.js` 
- Dual output: `dist/` directory and Screeps client directory
- Uses custom `rollup-plugin-patch-exports-loop` for Screeps compatibility
- Converts `exports.loop` to `module.exports.loop` format

### Current Role Types

- **Harvester**: Energy collection and delivery
- **LDHarvester**: Long-distance harvesting between rooms  
- **Builder**: Construction site management
- **Upgrader**: Controller upgrading
- **Repairer**: Structure repair (recently updated to use target system)
- **Target**: Advanced target management class (work in progress)

### Code Conventions

- ES6 modules with import/export
- Class-based inheritance 
- Lodash integration for data manipulation
- TypeScript definitions included but no compilation
- Memory cleanup patterns for dead creeps
- Target tracking using game object IDs stored in memory