#!/bin/bash

echo "========================================"
echo "DWASM PHASE 2 VERIFICATION"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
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

check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
        return 0
    else
        echo -e "${RED}✗${NC} $1/ (MISSING)"
        return 1
    fi
}

missing=0

echo "Checking Project Structure..."
echo "-----------------------------------"
check_dir "web" || ((missing++))
check_dir "web/src" || ((missing++))
check_dir "web/src/components" || ((missing++))
check_dir "web/src/services" || ((missing++))
check_dir "web/src/utils" || ((missing++))
check_dir "web/src/types" || ((missing++))
check_dir "web/src/styles" || ((missing++))
echo ""

echo "Checking Configuration Files..."
echo "-----------------------------------"
check_file "web/package.json" || ((missing++))
check_file "web/tsconfig.json" || ((missing++))
check_file "web/tsconfig.node.json" || ((missing++))
check_file "web/vite.config.ts" || ((missing++))
check_file "web/.eslintrc.json" || ((missing++))
check_file "web/.gitignore" || ((missing++))
check_file "web/index.html" || ((missing++))
echo ""

echo "Checking React Components..."
echo "-----------------------------------"
check_file "web/src/App.tsx" || ((missing++))
check_file "web/src/main.tsx" || ((missing++))
check_file "web/src/components/BrowserWarning.tsx" || ((missing++))
check_file "web/src/components/FileUpload.tsx" || ((missing++))
check_file "web/src/components/GameCanvas.tsx" || ((missing++))
check_file "web/src/components/GameConfig.tsx" || ((missing++))
check_file "web/src/components/SaveManager.tsx" || ((missing++))
check_file "web/src/components/WADList.tsx" || ((missing++))
echo ""

echo "Checking Services..."
echo "-----------------------------------"
check_file "web/src/services/database.ts" || ((missing++))
check_file "web/src/services/engineLoader.ts" || ((missing++))
check_file "web/src/services/saveFileManager.ts" || ((missing++))
echo ""

echo "Checking Utilities..."
echo "-----------------------------------"
check_file "web/src/utils/browserDetection.ts" || ((missing++))
check_file "web/src/utils/gameConfig.ts" || ((missing++))
check_file "web/src/utils/helpers.ts" || ((missing++))
check_file "web/src/utils/permissions.ts" || ((missing++))
check_file "web/src/utils/wadValidator.ts" || ((missing++))
echo ""

echo "Checking Types and Styles..."
echo "-----------------------------------"
check_file "web/src/types/index.ts" || ((missing++))
check_file "web/src/styles/main.css" || ((missing++))
echo ""

echo "Checking Documentation..."
echo "-----------------------------------"
check_file "web/README.md" || ((missing++))
check_file "web/QUICKSTART.md" || ((missing++))
check_file "PHASE2-IMPLEMENTATION.md" || ((missing++))
check_file "PHASE2-COMPLETE.txt" || ((missing++))
echo ""

echo "========================================"
echo "VERIFICATION SUMMARY"
echo "========================================"
if [ $missing -eq 0 ]; then
    echo -e "${GREEN}✓ All Phase 2 files present!${NC}"
    echo ""
    echo "File count:"
    echo "  - React components: $(ls -1 web/src/components/*.tsx 2>/dev/null | wc -l)"
    echo "  - Services: $(ls -1 web/src/services/*.ts 2>/dev/null | wc -l)"
    echo "  - Utilities: $(ls -1 web/src/utils/*.ts 2>/dev/null | wc -l)"
    echo "  - Total TypeScript files: $(find web/src -name '*.ts' -o -name '*.tsx' | wc -l)"
    echo ""
    echo "Next steps:"
    echo "  1. cd web"
    echo "  2. npm install"
    echo "  3. npm run dev"
    exit 0
else
    echo -e "${RED}✗ Missing $missing files!${NC}"
    exit 1
fi
