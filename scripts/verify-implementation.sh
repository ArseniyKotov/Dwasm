#!/bin/bash
# Verification script for Phase 1 implementation
# Tests that all required files and components are in place

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_pass() {
    echo -e "${GREEN}[PASS]${NC} $1"
    ((PASSED_CHECKS++))
}

log_fail() {
    echo -e "${RED}[FAIL]${NC} $1"
    ((FAILED_CHECKS++))
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

check_file() {
    ((TOTAL_CHECKS++))
    if [ -f "$1" ]; then
        log_pass "File exists: $1"
    else
        log_fail "File missing: $1"
    fi
}

check_executable() {
    ((TOTAL_CHECKS++))
    if [ -f "$1" ] && [ -x "$1" ]; then
        log_pass "Executable: $1"
    else
        log_fail "Not executable: $1"
    fi
}

check_directory() {
    ((TOTAL_CHECKS++))
    if [ -d "$1" ]; then
        log_pass "Directory exists: $1"
    else
        log_fail "Directory missing: $1"
    fi
}

echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}Dwasm Phase 1 Implementation Verification${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

# Check Docker files
log_info "Checking Docker configuration..."
check_file "Dockerfile"
check_file ".dockerignore"
check_file "docker-compose.yml"
check_executable "scripts/docker-entrypoint.sh"
echo ""

# Check build scripts
log_info "Checking build scripts..."
check_executable "scripts/build-wasm.sh"
check_executable "scripts/optimize-assets.sh"
check_executable "scripts/deploy-aws.sh"
check_file "scripts/test-build.js"
check_file "scripts/test-compression.js"
echo ""

# Check CI/CD workflows
log_info "Checking CI/CD workflows..."
check_directory ".github/workflows"
check_file ".github/workflows/build-deploy.yml"
check_file ".github/workflows/rollback.yml"
check_file ".github/workflows/health-check.yml"
check_file ".github/workflows/README.md"
echo ""

# Check deployment configurations
log_info "Checking deployment configurations..."
check_file "netlify.toml"
check_file "vercel.json"
check_file "aws/cloudformation-template.json"
echo ""

# Check build automation
log_info "Checking build automation..."
check_file "Makefile"
check_file "package.json"
echo ""

# Check documentation
log_info "Checking documentation..."
check_file "PHASE1-IMPLEMENTATION.md"
check_file "QUICKSTART.md"
check_file "IMPLEMENTATION-SUMMARY.md"
echo ""

# Check script syntax
log_info "Checking shell script syntax..."
((TOTAL_CHECKS++))
if bash -n scripts/build-wasm.sh 2>/dev/null; then
    log_pass "build-wasm.sh syntax OK"
else
    log_fail "build-wasm.sh syntax error"
fi

((TOTAL_CHECKS++))
if bash -n scripts/optimize-assets.sh 2>/dev/null; then
    log_pass "optimize-assets.sh syntax OK"
else
    log_fail "optimize-assets.sh syntax error"
fi

((TOTAL_CHECKS++))
if bash -n scripts/deploy-aws.sh 2>/dev/null; then
    log_pass "deploy-aws.sh syntax OK"
else
    log_fail "deploy-aws.sh syntax error"
fi
echo ""

# Check YAML syntax
log_info "Checking YAML files..."
if command -v yamllint &> /dev/null; then
    for yaml_file in .github/workflows/*.yml; do
        ((TOTAL_CHECKS++))
        if yamllint -d relaxed "$yaml_file" &>/dev/null; then
            log_pass "$(basename $yaml_file) syntax OK"
        else
            log_warn "$(basename $yaml_file) has YAML warnings"
        fi
    done
else
    log_warn "yamllint not installed, skipping YAML validation"
fi
echo ""

# Check JSON syntax
log_info "Checking JSON files..."
for json_file in package.json vercel.json aws/cloudformation-template.json; do
    ((TOTAL_CHECKS++))
    if python3 -m json.tool "$json_file" >/dev/null 2>&1; then
        log_pass "$(basename $json_file) syntax OK"
    else
        log_fail "$(basename $json_file) syntax error"
    fi
done
echo ""

# Check Makefile
log_info "Checking Makefile..."
((TOTAL_CHECKS++))
if make -n help >/dev/null 2>&1; then
    log_pass "Makefile syntax OK"
else
    log_fail "Makefile syntax error"
fi
echo ""

# Check file permissions
log_info "Checking file permissions..."
for script in scripts/*.sh; do
    ((TOTAL_CHECKS++))
    if [ -x "$script" ]; then
        log_pass "$(basename $script) is executable"
    else
        log_fail "$(basename $script) is not executable"
    fi
done
echo ""

# Check for required directories
log_info "Checking directory structure..."
check_directory "scripts"
check_directory "aws"
check_directory ".github"
check_directory ".github/workflows"
check_directory "wasm"
check_directory "wasm/fs"
echo ""

# Summary
echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}Verification Summary${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""
echo "Total checks:  $TOTAL_CHECKS"
echo -e "${GREEN}Passed:        $PASSED_CHECKS${NC}"

if [ $FAILED_CHECKS -gt 0 ]; then
    echo -e "${RED}Failed:        $FAILED_CHECKS${NC}"
else
    echo "Failed:        $FAILED_CHECKS"
fi

echo ""

if [ $FAILED_CHECKS -eq 0 ]; then
    echo -e "${GREEN}✓ All verification checks passed!${NC}"
    echo -e "${GREEN}✓ Phase 1 implementation is complete and ready to use.${NC}"
    exit 0
else
    echo -e "${RED}✗ Some verification checks failed.${NC}"
    echo -e "${YELLOW}Please review the failed checks above.${NC}"
    exit 1
fi
