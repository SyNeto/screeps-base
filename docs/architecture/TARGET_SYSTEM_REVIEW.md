# Target System Review - Screeps Bot

## Current Implementation Analysis

### Target.js Class Overview
The current `Target` class attempts to unify targeting by wrapping three types of objects:
- `Structure` - Buildings (spawns, towers, containers, etc.)
- `Resource` - Dropped resources on the ground
- `RoomPosition` - Specific room coordinates

### Design Strengths ✅

1. **Type Safety**: Clear type checking with `instanceof` validation
2. **Serialization Support**: JSON serialize/deserialize for memory persistence
3. **Position Abstraction**: Unified `.position` accessor regardless of target type
4. **Clear API**: Simple constructor and getter pattern

### Critical Issues Found 🚨

#### 1. **Incomplete Screeps Object Coverage**
**Problem**: Missing major Screeps object types that creeps commonly target:

```javascript
// Current limited support:
- Structure ✅
- Resource ✅  
- RoomPosition ✅

// Missing important objects:
- Source ❌ (extends RoomObject, not Resource!)
- Mineral ❌
- Tombstone ❌ 
- Ruin ❌
- ConstructionSite ❌
- Creep ❌ (for following/healing)
- Flag ❌
```

#### 2. **Incorrect Type Classification**
**Major Bug**: `Source` objects are **not** `Resource` objects in Screeps!

```javascript
// Current code assumes:
const isResource = target instanceof Resource; // FALSE for Sources!

// Reality from Screeps API:
Source extends RoomObject (has .id, .pos, .energy)
Resource extends RoomObject (dropped resources only)
```

#### 3. **Serialization Fragility**
**Problem**: Deserialization can fail silently or create invalid targets

```javascript
// Current deserialize issues:
static deserialize(data) {
  const obj = parsed.id ? Game.getObjectById(parsed.id) : pos;
  return new Target(obj); // What if getObjectById returns null?
}
```

#### 4. **Memory Leak Potential**
**Problem**: No cleanup mechanism for dead objects in serialized form

## Recommended Improvements

### Approach 1: Comprehensive RoomObject Support

```javascript
export default class Target {
  constructor(target) {
    // Support all RoomObject derivatives
    const isRoomObject = target instanceof RoomObject;
    const isRoomPosition = target instanceof RoomPosition;
    
    if (!isRoomObject && !isRoomPosition) {
      throw new Error('Target must be a RoomObject or RoomPosition');
    }
    
    this._target = target;
    
    if (isRoomObject) {
      this._targetId = target.id;
      this._pos = target.pos;
      this._type = this._classifyRoomObject(target);
    } else {
      this._targetId = null;
      this._pos = target;
      this._type = 'position';
    }
  }
  
  _classifyRoomObject(obj) {
    if (obj instanceof Structure) return 'structure';
    if (obj instanceof Source) return 'source';
    if (obj instanceof Mineral) return 'mineral';
    if (obj instanceof Resource) return 'resource';
    if (obj instanceof Tombstone) return 'tombstone';
    if (obj instanceof Ruin) return 'ruin';
    if (obj instanceof ConstructionSite) return 'construction';
    if (obj instanceof Creep) return 'creep';
    if (obj instanceof Flag) return 'flag';
    return 'unknown';
  }
}
```

### Approach 2: Factory Pattern with Specialized Handlers

```javascript
// targets/TargetFactory.js
export class TargetFactory {
  static create(object) {
    if (object instanceof Source) return new SourceTarget(object);
    if (object instanceof Structure) return new StructureTarget(object);
    if (object instanceof Resource) return new ResourceTarget(object);
    if (object instanceof RoomPosition) return new PositionTarget(object);
    throw new Error(`Unsupported target type: ${object.constructor.name}`);
  }
}

// targets/SourceTarget.js
export class SourceTarget extends BaseTarget {
  get availableEnergy() { return this._target.energy; }
  get maxEnergy() { return this._target.energyCapacity; }
  get ticksToRegen() { return this._target.ticksToRegeneration; }
  
  isViable() {
    return this._target && this._target.energy > 0;
  }
}
```

### Approach 3: Simplified ID-Based System

```javascript
export class TargetManager {
  constructor() {
    this._cache = new Map();
  }
  
  // Simple approach - just store IDs and types
  createTarget(objectOrPosition) {
    if (objectOrPosition instanceof RoomPosition) {
      return {
        type: 'position',
        pos: objectOrPosition,
        id: null
      };
    }
    
    if (objectOrPosition.id) {
      return {
        type: this._getObjectType(objectOrPosition),
        pos: objectOrPosition.pos,
        id: objectOrPosition.id
      };
    }
    
    throw new Error('Invalid target object');
  }
  
  // Resolve target from memory
  resolveTarget(targetData) {
    if (targetData.id) {
      const obj = Game.getObjectById(targetData.id);
      if (!obj) return null; // Dead object cleanup
      return obj;
    }
    return targetData.pos; // RoomPosition
  }
}
```

## Performance Considerations

### Current Issues:
1. **Object Wrapping Overhead**: Every target creates a wrapper object
2. **Serialization Cost**: JSON stringify/parse on every save/load
3. **Memory Bloat**: Storing full position data instead of just IDs

### Recommendations:
1. **Direct ID Storage**: Store only `{id: string, type: string}` in memory
2. **Lazy Resolution**: Resolve objects only when needed via `Game.getObjectById()`
3. **Caching**: Cache resolved objects within tick to avoid repeated lookups
4. **Cleanup**: Regular cleanup of dead object references

## Alternative Approaches

### Option 1: No Target Class (Simplest)
```javascript
// Just use objects directly and handle in role logic
role.target = source; // Store direct reference
role.targetId = source.id; // Store ID in memory
```

### Option 2: Target Registry Pattern
```javascript
class TargetRegistry {
  static register(object, metadata = {}) {
    return {
      id: object.id || null,
      pos: object.pos,
      type: object.constructor.name.toLowerCase(),
      ...metadata
    };
  }
  
  static resolve(targetData) {
    return targetData.id ? Game.getObjectById(targetData.id) : targetData.pos;
  }
}
```

### Option 3: Interface-Based Approach
```javascript
// Define what a target should be able to do
class ITarget {
  getPosition() { throw new Error('Must implement'); }
  isValid() { throw new Error('Must implement'); }
  getDistance(pos) { return this.getPosition().getRangeTo(pos); }
}

class SourceTarget extends ITarget {
  constructor(source) { this.source = source; }
  getPosition() { return this.source.pos; }
  isValid() { return this.source && this.source.energy > 0; }
}
```

## Recommendations Summary

### Immediate Fixes (High Priority):
1. **Fix Source Classification**: Sources are not Resources
2. **Add Null Checks**: Handle dead objects in deserialization
3. **Expand Object Support**: Add Source, Mineral, ConstructionSite, etc.

### Medium Term Improvements:
1. **Performance Optimization**: Consider ID-only storage approach
2. **Memory Cleanup**: Implement dead object removal
3. **Caching System**: Reduce repeated API calls

### Long Term Considerations:
1. **Specialized Target Types**: Different behavior for different object types
2. **Target Selection Strategies**: Smart targeting algorithms
3. **Multi-Room Support**: Handle targets across room boundaries

The current Target class is a good start but needs significant expansion to handle the full Screeps object model effectively.