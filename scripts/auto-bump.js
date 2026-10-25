const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const manifestPath = path.join(rootDir, 'manifest.json');
const packagePath = path.join(rootDir, 'package.json');

if (!fs.existsSync(manifestPath)) {
  process.exit(0);
}

// Check staged files
let staged = [];
try {
  const output = execSync('git diff --cached --name-only', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
  staged = output.split('\n').map(s => s.trim()).filter(Boolean);
} catch (e) {
  // Not a git repo or error
  process.exit(0);
}

if (staged.length === 0) {
  process.exit(0);
}

// Check if HEAD exists
let hasHead = false;
try {
  execSync('git rev-parse --verify HEAD', { stdio: 'ignore' });
  hasHead = true;
} catch (e) {
  hasHead = false;
}

// If this is the initial commit, do not bump version automatically
if (!hasHead) {
  console.log('[auto-bump] Initial commit detected. Retaining initial version.');
  process.exit(0);
}

// Check if manifest.json version was already manually changed in this commit
let manifestDiff = '';
try {
  manifestDiff = execSync('git diff --cached manifest.json', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
} catch (e) {
  manifestDiff = '';
}

const hasManualVersionChange = /^[+-]\s*"version":\s*"[^"]+"/m.test(manifestDiff);

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const currentVersion = manifest.version || '1.0.0';

if (hasManualVersionChange) {
  console.log(`[auto-bump] Manual version change detected in manifest.json (${currentVersion}). Keeping manual version.`);
  if (fs.existsSync(packagePath)) {
    const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    if (pkg.version !== currentVersion) {
      pkg.version = currentVersion;
      fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
      execSync('git add package.json');
    }
  }
  process.exit(0);
}

// Increment patch version
const parts = currentVersion.split('.').map(n => parseInt(n, 10) || 0);
while (parts.length < 3) parts.push(0);
parts[2] += 1;
const newVersion = parts.join('.');

manifest.version = newVersion;
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
execSync('git add manifest.json');

if (fs.existsSync(packagePath)) {
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  pkg.version = newVersion;
  fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
  execSync('git add package.json');
}

console.log(`[auto-bump] Changes detected. Automatically bumped extension version: ${currentVersion} -> ${newVersion}`);
