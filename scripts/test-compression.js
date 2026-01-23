// Test script to verify compression ratios
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');

const testFiles = [
  'index.wasm',
  'index.js',
  'index.data'
];

console.log('Testing compression effectiveness...\n');

let allPassed = true;

testFiles.forEach(file => {
  const filePath = path.join(distDir, file);
  const gzPath = path.join(distDir, `${file}.gz`);
  const brPath = path.join(distDir, `${file}.br`);
  
  if (!fs.existsSync(filePath)) {
    console.log(`⊘ ${file} - Original file not found`);
    return;
  }
  
  const originalSize = fs.statSync(filePath).size;
  console.log(`\n${file}:`);
  console.log(`  Original: ${(originalSize / 1024).toFixed(2)} KB`);
  
  if (fs.existsSync(gzPath)) {
    const gzSize = fs.statSync(gzPath).size;
    const gzRatio = ((1 - gzSize / originalSize) * 100).toFixed(1);
    console.log(`  Gzip: ${(gzSize / 1024).toFixed(2)} KB (-${gzRatio}%)`);
    
    if (gzSize >= originalSize) {
      console.log(`  ⚠ Warning: Gzip not effective`);
      allPassed = false;
    }
  } else {
    console.log(`  ✗ Gzip version missing`);
    allPassed = false;
  }
  
  if (fs.existsSync(brPath)) {
    const brSize = fs.statSync(brPath).size;
    const brRatio = ((1 - brSize / originalSize) * 100).toFixed(1);
    console.log(`  Brotli: ${(brSize / 1024).toFixed(2)} KB (-${brRatio}%)`);
    
    if (brSize >= originalSize) {
      console.log(`  ⚠ Warning: Brotli not effective`);
      allPassed = false;
    }
  } else {
    console.log(`  ✗ Brotli version missing`);
    allPassed = false;
  }
});

if (allPassed) {
  console.log('\n✓ All compression tests passed!');
  process.exit(0);
} else {
  console.log('\n⚠ Some compression tests had warnings or failures!');
  process.exit(1);
}
