# TODO List - Screeps Bot

## 🚨 **HIGH PRIORITY** - Architecture & Refactoring

### Harvester Role Refactoring
**Location**: `src/roles/Harvester.js:4-13`  
**Status**: Critical - Affects all harvesting operations  

**Issues to fix:**
- Move states to separate module for better organization
- Refactor transition states to reusable functions/classes  
- Update BaseRole to handle room coordinates as valid targets
- Implement Long Range Harvester to use unified target mechanism for room transfers

**Impact**: Core harvesting functionality, affects bot efficiency and maintainability

---

## 🔧 **MEDIUM PRIORITY** - Resource Management

### Source Selection Optimization  
**Locations**: 
- `src/roles/Upgrader.js:15`
- `src/roles/Builder.js:14`

**Issue**: Hard-coded `sources[1]` usage  
**Goal**: Refactor to use closest/optimal source selection

**Current Problem:**
```javascript
const source = sources[1]; // Hard-coded index
```

**Required Solution:**
- Implement distance-based source selection
- Consider source availability and energy levels
- Prevent multiple creeps from targeting same source unnecessarily

**Impact**: CPU efficiency, prevents idle creeps, better resource distribution

---

## 🏗️ **MEDIUM PRIORITY** - Room Management

### LDHarvester Room System Redesign
**Location**: `src/roles/LDHarvester.js:16-22`  
**Status**: Architectural improvement needed

**Current Issues:**
- Complex room management logic in state implementation
- Multiple room references scattered throughout code
- No consistent room property management

**Proposed Solutions (from comment):**
1. **Three-property approach**: `homeRoom`, `resourcesRoom`, `targetRoom`
   - Use getters to instantiate rooms dynamically
   - Better separation of concerns

2. **Single target property approach**: 
   - Store only resource room and home room as strings in memory
   - Use room names for identification
   - Cleaner memory management

**Impact**: Multi-room operations, code clarity, memory efficiency

---

## 📊 **Summary by Category**

### **Architecture (Critical)**
- [ ] Harvester role complete refactoring
- [ ] State management system redesign  
- [ ] Target mechanism unification

### **Resource Management (Important)**  
- [ ] Replace hard-coded source selection in Upgrader
- [ ] Replace hard-coded source selection in Builder
- [ ] Implement optimal source selection algorithm

### **Room Management (Important)**
- [ ] Redesign LDHarvester room management system
- [ ] Standardize room property handling
- [ ] Implement room getter/setter patterns

### **Code Organization (Moderate)**
- [ ] Extract states to separate modules
- [ ] Create reusable transition functions
- [ ] Improve memory management patterns

---

## 🎯 **Implementation Priority**

1. **Week 1**: Fix hard-coded source selections (quick wins)
2. **Week 2**: Redesign LDHarvester room management  
3. **Week 3-4**: Complete Harvester role refactoring
4. **Week 4**: Implement unified target system

---

## 📝 **Notes**

- All TODOs relate to the architectural issues identified in `ARCHITECTURE_ANALYSIS.md`
- These align with the refactoring plan phases outlined in the analysis document
- Addressing these TODOs will significantly improve code maintainability and bot performance
- Consider implementing tests before major refactoring to ensure functionality preservation

---

*Last Updated: $(date)  
Total TODOs: 4 major areas with multiple sub-tasks  
Status: Documented and prioritized*