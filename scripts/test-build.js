// Test script to verify build outputs
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');

const requiredFiles = [
  'index.html',
  'index.js',
  'index.wasm',
  'index.data'
];

console.log('Testing build outputs...\n');

let allPassed = true;

// Check required files exist
console.log('Checking required files:');
requiredFiles.forEach(file => {
  const filePath = path.join(distDir, file);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    console.log(`✓ ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
  } else {
    console.log(`✗ ${file} (missing)`);
    allPassed = false;
  }
});

// Check compressed versions
console.log('\nChecking compressed versions:');
['index.wasm', 'index.js'].forEach(file => {
  const gzPath = path.join(distDir, `${file}.gz`);
  const brPath = path.join(distDir, `${file}.br`);
  
  if (fs.existsSync(gzPath)) {
    const stats = fs.statSync(gzPath);
    console.log(`✓ ${file}.gz (${(stats.size / 1024).toFixed(2)} KB)`);
  } else {
    console.log(`✗ ${file}.gz (missing)`);
    allPassed = false;
  }
  
  if (fs.existsSync(brPath)) {
    const stats = fs.statSync(brPath);
    console.log(`✓ ${file}.br (${(stats.size / 1024).toFixed(2)} KB)`);
  } else {
    console.log(`✗ ${file}.br (missing)`);
    allPassed = false;
  }
});

if (allPassed) {
  console.log('\n✓ All tests passed!');
  process.exit(0);
} else {
  console.log('\n✗ Some tests failed!');
  process.exit(1);
}
