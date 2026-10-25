const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const manifestPath = path.join(rootDir, 'manifest.json');
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(manifestPath)) {
  console.error('Error: manifest.json not found');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const version = manifest.version || '1.0.0';

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

const zipName = `trendyol-auto-translator-v${version}.zip`;
const zipPath = path.join(distDir, zipName);

// Remove existing zip if exists
if (fs.existsSync(zipPath)) {
  fs.unlinkSync(zipPath);
}

// Package extension files using system zip
const filesToInclude = ['manifest.json', 'background.js', 'content.js', 'USER_MANUAL.md'];

try {
  const fileArgs = filesToInclude.filter(f => fs.existsSync(path.join(rootDir, f))).join(' ');
  execSync(`zip -r "${zipPath}" ${fileArgs}`, { cwd: rootDir, stdio: 'inherit' });
  console.log(`\nExtension packaged successfully: dist/${zipName}`);
} catch (error) {
  console.error('Failed to package extension:', error);
  process.exit(1);
}
