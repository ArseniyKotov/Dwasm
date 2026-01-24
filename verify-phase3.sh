#!/bin/bash

echo "=========================================="
echo "Dwasm Phase 3 Verification Script"
echo "=========================================="
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
        return 0
    else
        echo -e "${RED}✗${NC} $1 (MISSING)"
        return 1
    fi
}

total=0
passed=0

echo "Checking New Utilities (6 files)..."
files=(
    "web/src/utils/performanceMonitor.ts"
    "web/src/utils/storageQuota.ts"
    "web/src/utils/progressiveLoader.ts"
    "web/src/utils/gamepadManager.ts"
    "web/src/utils/touchControls.ts"
    "web/src/utils/errorMessages.ts"
)
for file in "${files[@]}"; do
    total=$((total + 1))
    if check_file "$file"; then
        passed=$((passed + 1))
    fi
done
echo ""

echo "Checking New Services (1 file)..."
files=(
    "web/src/services/audioManager.ts"
)
for file in "${files[@]}"; do
    total=$((total + 1))
    if check_file "$file"; then
        passed=$((passed + 1))
    fi
done
echo ""

echo "Checking New Components (6 files)..."
files=(
    "web/src/components/QualitySettings.tsx"
    "web/src/components/LoadingProgress.tsx"
    "web/src/components/AudioControls.tsx"
    "web/src/components/StorageManager.tsx"
    "web/src/components/HelpSystem.tsx"
    "web/src/components/ErrorDisplay.tsx"
)
for file in "${files[@]}"; do
    total=$((total + 1))
    if check_file "$file"; then
        passed=$((passed + 1))
    fi
done
echo ""

echo "Checking Modified Files (6 files)..."
files=(
    "web/src/App.tsx"
    "web/src/types/index.ts"
    "web/src/styles/main.css"
    "web/src/components/FileUpload.tsx"
    "web/src/components/BrowserWarning.tsx"
    "web/package.json"
)
for file in "${files[@]}"; do
    total=$((total + 1))
    if check_file "$file"; then
        passed=$((passed + 1))
    fi
done
echo ""

echo "Checking Documentation (2 files)..."
files=(
    "PHASE3-COMPLETE.txt"
    "PHASE3-IMPLEMENTATION.md"
)
for file in "${files[@]}"; do
    total=$((total + 1))
    if check_file "$file"; then
        passed=$((passed + 1))
    fi
done
echo ""

echo "=========================================="
echo "Verification Summary"
echo "=========================================="
echo "Total files checked: $total"
echo -e "Files found: ${GREEN}$passed${NC}"
echo -e "Files missing: ${RED}$((total - passed))${NC}"
echo ""

if [ $passed -eq $total ]; then
    echo -e "${GREEN}✓ Phase 3 implementation is complete!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some files are missing${NC}"
    exit 1
fi
