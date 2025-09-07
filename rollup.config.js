const commonjs = require('@rollup/plugin-commonjs');
const patchExportsLoop = require('./plugins/rollup-plugin-patch-exports-loop');
const { nodeResolve } = require('@rollup/plugin-node-resolve');
const fs = require('fs');
const path = require('path');

// Load Screeps configuration
function loadScreensConfig() {
  const configPath = path.join(__dirname, 'screeps.config.json');
  
  if (!fs.existsSync(configPath)) {
    console.warn('⚠️  screeps.config.json not found. Copy from screeps.config.example.json and configure your paths.');
    console.warn('   Using default dist/ output only.');
    return { servers: [{ name: 'local-dist', path: 'dist/main.js', enabled: true }], buildOptions: {} };
  }
  
  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (error) {
    console.error('❌ Error reading screeps.config.json:', error.message);
    process.exit(1);
  }
}

const config = loadScreensConfig();

// Generate output configurations from enabled servers
const outputs = config.servers
  .filter(server => server.enabled)
  .map(server => ({
    file: server.path,
    format: config.buildOptions.format || 'cjs',
    sourcemap: config.buildOptions.sourcemap !== false,
    exports: config.buildOptions.exports || 'named'
  }));

if (outputs.length === 0) {
  console.warn('⚠️  No servers enabled in screeps.config.json. Enable at least one server.');
  outputs.push({ file: 'dist/main.js', format: 'cjs', sourcemap: true, exports: 'named' });
}

console.log(`📦 Building for ${outputs.length} target(s):`);
outputs.forEach(output => console.log(`   → ${output.file}`));

module.exports = {
  input: 'src/main.js',
  output: outputs,
  plugins: [
    nodeResolve(),
    commonjs(),
    patchExportsLoop(),
  ],
};
