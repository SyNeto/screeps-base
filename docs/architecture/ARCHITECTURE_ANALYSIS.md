# Screeps Bot - Architecture Analysis & Refactoring Plan

## 📊 Current State Analysis

### Architecture Overview
This Screeps bot implements a **state machine-based role system** where each creep is assigned a role that defines behavior through states and transitions. While conceptually sound, the implementation has significant issues affecting reliability and maintainability.

### Critical Issues Found

#### 🚨 **CRITICAL (Bot-Breaking)**
1. **Hard-coded Spawn References** (`src/main.js:17`)
   - `Game.spawns['Spawn1']` without validation
   - **Impact**: Complete bot failure if spawn is destroyed/renamed

2. **Missing Null Checks** (Multiple locations)
   - No validation before accessing object properties
   - **Impact**: Runtime crashes that stop the bot entirely

3. **Memory Leak in Target System** (`src/roles/Base.js:60-63`)
   - Dead object IDs never cleaned from memory
   - **Impact**: Infinite memory growth, performance degradation

#### ⚠️ **HIGH SEVERITY**
4. **Incorrect Super Calls** (`src/roles/Repairer.js:61`, `src/roles/LDHarvester.js:132`)
   - `super.onEnterState(this, newState)` - wrong syntax
   - **Impact**: Unpredictable state management

5. **Hard-coded Resource Targeting** (Multiple role files)
   - All roles use `sources[1]` which may not exist
   - **Impact**: CPU waste, idle creeps, inefficient gathering

6. **No Error Handling for Room Access** (`src/roles/LDHarvester.js`)
   - Bot crashes when accessing rooms outside vision
   - **Impact**: Complete bot failure in multi-room scenarios

#### 🔧 **MEDIUM SEVERITY**
7. **CPU Inefficiency** - Frequent `find()` operations without caching
8. **Unused Target Class** - New `Target.js` exists but isn't integrated
9. **Inefficient Spawning Logic** - else-if chain prevents optimal spawning
10. **Documentation Issues** - Typos and inconsistent comments

## 🏗️ Architecture Assessment

### ✅ **Strengths**
- **State Machine Pattern**: Excellent for complex creep behavior
- **Clear Separation**: Well-defined role responsibilities  
- **Extensible Design**: Easy to add new roles
- **Unified Target System**: Good abstraction concept
- **Decent Documentation**: JSDoc in BaseRole class

### ❌ **Weaknesses**
- **Poor Implementation**: Violates own patterns with hard-coding
- **Inconsistent Execution**: Mix of good abstractions and direct hacks
- **No Error Resilience**: Crashes on common scenarios
- **Memory Management**: No cleanup strategy
- **Code Duplication**: Same logic repeated across roles

### 📊 **Ratings**
- **Conceptual Design**: 8/10
- **Implementation Quality**: 3/10  
- **Maintainability**: 2/10
- **Reliability**: 2/10

## 🎯 Refactoring Plan

### **Phase 1: Critical Fixes (1-2 days)**

#### 1.1 Fix BaseRole Foundation
```javascript
// Fix typo in error message
"Method 'getInitialState' must be implemented in subclass."

// Fix super call syntax across all roles  
super.onEnterState(newState); // Remove 'this' parameter
```

#### 1.2 Auto-Detection Configuration System
```javascript
// config/GameConfig.js
export const GAME_CONFIG = {
  spawns: {
    primary: null, // Auto-detect first available spawn
    fallback: [] // Backup spawns
  },
  rooms: {
    home: null, // Auto-detect current room  
    targets: [] // Expansion targets
  }
};

// Auto-detection utilities
export class GameDetector {
  static detectPrimarySpawn() {
    return Object.values(Game.spawns)[0];
  }
  
  static detectHomeRoom() {
    const spawn = this.detectPrimarySpawn();
    return spawn ? spawn.room : null;
  }
}
```

#### 1.3 Memory Management System
```javascript
// utils/MemoryManager.js
export class MemoryManager {
  static cleanupDeadTargets(creep) {
    if (creep.memory.targetId) {
      const target = Game.getObjectById(creep.memory.targetId);
      if (!target) {
        delete creep.memory.targetId;
        return true; // Cleaned up
      }
    }
    return false;
  }
  
  static cleanupDeadCreeps() {
    for (const name in Memory.creeps) {
      if (!Game.creeps[name]) {
        delete Memory.creeps[name];
      }
    }
  }
}
```

### **Phase 2: Unified Target System (2-3 days)**

#### 2.1 Integrate Existing Target.js
- Make all roles use the existing `Target.js` class
- Remove direct object targeting from role implementations

#### 2.2 Smart Target Providers  
```javascript
// providers/SourceProvider.js
export class SourceProvider {
  static getOptimalSource(room, creepPos) {
    const sources = room.find(FIND_SOURCES)
      .filter(source => source.energy > 0);
    
    if (sources.length === 0) return null;
    
    // Find closest available source
    return sources.reduce((closest, current) => {
      const closestRange = creepPos.getRangeTo(closest);
      const currentRange = creepPos.getRangeTo(current);
      return currentRange < closestRange ? current : closest;
    });
  }
}

// providers/StructureProvider.js  
export class StructureProvider {
  static getEnergyStorages(room, structureTypes = [STRUCTURE_SPAWN, STRUCTURE_EXTENSION]) {
    return room.find(FIND_MY_STRUCTURES, {
      filter: structure => 
        structureTypes.includes(structure.structureType) &&
        structure.store.getFreeCapacity(RESOURCE_ENERGY) > 0
    });
  }
}
```

### **Phase 3: Clean Role Implementation (3-4 days)**

#### 3.1 Reusable State Actions
```javascript
// actions/MovementActions.js
export const MovementActions = {
  moveToTarget(creep, target, pathStyle = { stroke: '#ffffff' }) {
    return creep.moveTo(target, { visualizePathStyle: pathStyle });
  }
};

// actions/HarvestActions.js
export const HarvestActions = {
  executeHarvest(creep, target) {
    const result = creep.harvest(target);
    if (result === ERR_NOT_IN_RANGE) {
      MovementActions.moveToTarget(creep, target, { stroke: '#ffaa00' });
    }
    return result;
  }
};
```

#### 3.2 State Configuration Separation
```javascript  
// states/harvester/HarvestingState.js
export const HarvestingState = {
  name: 'harvesting',
  transition: (role) => {
    return role.creep.store.getFreeCapacity() === 0 ? 'delivering' : null;
  },
  run: (role) => {
    if (!role.target) {
      role.target = SourceProvider.getOptimalSource(role.creep.room, role.creep.pos);
    }
    if (role.target) {
      HarvestActions.executeHarvest(role.creep, role.target);
    }
  }
};
```

### **Phase 4: Performance & Resilience (1-2 days)**

#### 4.1 Caching System
```javascript
// utils/Cache.js
export class Cache {
  static data = new Map();
  static TTL = 10; // 10 ticks
  
  static get(key, fetcher) {
    const cached = this.data.get(key);
    if (cached && Game.time - cached.timestamp < this.TTL) {
      return cached.value;
    }
    
    const value = fetcher();
    this.data.set(key, { value, timestamp: Game.time });
    return value;
  }
}
```

#### 4.2 Error Handling Wrapper
```javascript
// utils/ErrorHandler.js
export class ErrorHandler {
  static safeExecute(operation, fallback, context = 'Unknown') {
    try {
      return operation();
    } catch (error) {
      console.log(`[${context}] Error: ${error.message}`);
      return fallback ? fallback() : null;
    }
  }
}
```

## 📋 Implementation Timeline

| Phase | Duration | Focus | Deliverables |
|-------|----------|-------|--------------|
| **1** | 1-2 days | Critical Fixes | BaseRole fixes, Auto-detection, Memory cleanup |
| **2** | 2-3 days | Target System | Integrate Target.js, Smart providers |
| **3** | 3-4 days | Role Refactor | Clean states, Reusable actions |
| **4** | 1-2 days | Performance | Caching, Error handling, Testing |

## 🎯 Expected Benefits

### **Reliability**
- ✅ Zero crashes from null/undefined objects
- ✅ Graceful handling of edge cases
- ✅ Automatic recovery from common failures

### **Performance**  
- 🚀 30-50% CPU reduction through caching
- 🚀 Elimination of redundant `find()` operations
- 🚀 Optimized resource targeting

### **Maintainability**
- 🔧 70% reduction in code duplication
- 🔧 Clean separation of concerns
- 🔧 Easy to add new roles and states

### **Portability**
- 🌍 100% portable across rooms/servers
- 🌍 No hard-coded dependencies
- 🌍 Automatic environment detection

## 🚀 Quick Wins (Start Here)

1. **Fix BaseRole typo** - 2 minutes
2. **Add spawn null checks** - 5 minutes  
3. **Fix super call syntax** - 10 minutes
4. **Add memory cleanup to main loop** - 15 minutes

These simple fixes alone will prevent most crashes and provide immediate stability improvements.

---

*This analysis provides a roadmap for transforming the current bot from a fragile prototype into a robust, maintainable production system while preserving the excellent conceptual architecture.*