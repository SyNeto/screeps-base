import './prototypes'; // Extends Creep with runRole() method

export const loop = () => {
  // Clear memory of dead creeps - prevents memory leaks
  for (const name in Memory.creeps) {
    if (!Game.creeps[name]) {
      delete Memory.creeps[name];
    }
  }

  // Count creeps by role for spawning decisions
  const creeps = _(Game.creeps)
    .groupBy('memory.role')
    .mapValues((creeps) => creeps.length)
    .value();
    
  // Basic creep configuration
  const PARTS = [WORK, WORK, CARRY, MOVE, MOVE, MOVE];
  const cost = 400;
  const spawn = Game.spawns['Spawn1'];
  const energyAvailable = spawn.room.energyAvailable;

  // === BaseRole Framework Usage Examples ===
  
  // Example: Basic role with state machine
  // Role 'harvester' extends BaseRole and implements:
  // - States: harvesting <-> delivering
  // - Target system: automatically finds sources and spawn/extensions
  // - Memory persistence: state stored in creep.memory.currentState
  if (energyAvailable >= cost && (creeps.harvester < 2 || creeps.harvester === undefined)) {
    spawn.spawnCreep(PARTS, `Harvester${Game.time}`, {
      memory: { role: 'harvester' } // Maps to Harvester class via roles/index.js
    });
  }
  
  // Example: Role with custom memory properties
  // LDHarvester needs additional room configuration
  else if (energyAvailable >= cost && (creeps.LDHarvester < 1 || creeps.LDHarvester === undefined)) {
    spawn.spawnCreep(PARTS, `LDHarvester${Game.time}`, {
      memory: {
        role: 'LDHarvester',        // Role identifier for class mapping
        homeRoom: 'W7N21',          // Custom properties for this role
        targetRoom: 'W6N21',
      },
    });
  }
  
  // Example: Simple role implementations
  // These roles demonstrate minimal BaseRole usage:
  // - Extend BaseRole class
  // - Define states configuration object
  // - Implement getInitialState() method
  // - State machine handles transitions automatically
  else if (energyAvailable >= cost && (creeps.repairer < 1 || creeps.repairer === undefined)) {
    spawn.spawnCreep(PARTS, `Repairer${Game.time}`, {
      memory: { role: 'repairer' }  // Uses target system for repair targets
    });
  }
  else if (energyAvailable >= cost && (creeps.builder < 1 || creeps.builder === undefined)) {
    spawn.spawnCreep(PARTS, `Builder${Game.time}`, {
      memory: { role: 'builder' }   // Automatically finds construction sites
    });
  }
  else if (energyAvailable >= cost && (creeps.upgrader < 2 || creeps.upgrader === undefined)) {
    spawn.spawnCreep(PARTS, `Upgrader${Game.time}`, {
      memory: { role: 'upgrader' }  // Focuses on controller upgrading
    });
  }

  // === Role Execution ===
  // Each creep runs its assigned role's state machine
  for (const name in Game.creeps) {
    const creep = Game.creeps[name];
    
    // This line does the magic:
    // 1. Looks up role class by creep.memory.role
    // 2. Instantiates role with creep reference
    // 3. Calls role.run() which executes state machine
    // 4. Handles state transitions and memory persistence
    creep.runRole(); // Added via prototypes/index.js
  }

  // Development debug output
  if (Game.time % 15 === 0) {
    console.log(`Creeps: ${JSON.stringify(creeps)}`);
  }

};
