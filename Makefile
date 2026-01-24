# Makefile for Dwasm WebAssembly Build and Deployment

.PHONY: help build build-docker build-native optimize clean test deploy-staging deploy-production docker-build docker-up docker-down serve

# Default target
.DEFAULT_GOAL := help

# Variables
BUILD_TYPE ?= Release
ENABLE_GL4ES ?= ON
DIST_DIR ?= dist
PORT ?= 8080

# Colors for output
RED := \033[0;31m
GREEN := \033[0;32m
YELLOW := \033[1;33m
NC := \033[0m # No Color

help: ## Show this help message
	@echo "$(GREEN)Dwasm Build System$(NC)"
	@echo ""
	@echo "Available targets:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}'
	@echo ""
	@echo "Environment variables:"
	@echo "  BUILD_TYPE      Build type (Release, Debug, MinSizeRel) [default: Release]"
	@echo "  ENABLE_GL4ES    Enable GL4ES support (ON, OFF) [default: ON]"
	@echo "  DIST_DIR        Distribution directory [default: dist]"
	@echo "  PORT            Development server port [default: 8080]"

build: ## Build WebAssembly (requires Emscripten installed)
	@echo "$(GREEN)Building Dwasm WebAssembly...$(NC)"
	BUILD_TYPE=$(BUILD_TYPE) ENABLE_GL4ES=$(ENABLE_GL4ES) ./scripts/build-wasm.sh

build-docker: docker-build ## Build WebAssembly using Docker
	@echo "$(GREEN)Building with Docker...$(NC)"
	docker-compose run --rm builder /workspace/scripts/build-wasm.sh

build-native: ## Build native version to generate prboomx.wad
	@echo "$(GREEN)Building native version...$(NC)"
	mkdir -p build_native
	cd build_native && cmake .. -DCMAKE_BUILD_TYPE=Release && make -j$$(nproc)

optimize: ## Optimize built assets (compression, minification)
	@echo "$(GREEN)Optimizing assets...$(NC)"
	DIST_DIR=$(DIST_DIR) ./scripts/optimize-assets.sh

optimize-docker: ## Optimize assets using Docker
	@echo "$(GREEN)Optimizing with Docker...$(NC)"
	docker-compose run --rm optimizer

all: build optimize ## Build and optimize

all-docker: build-docker optimize-docker ## Build and optimize using Docker

clean: ## Clean build artifacts
	@echo "$(YELLOW)Cleaning build artifacts...$(NC)"
	rm -rf build build_native dist
	@echo "$(GREEN)Clean complete$(NC)"

clean-docker: ## Clean Docker volumes and images
	@echo "$(YELLOW)Cleaning Docker resources...$(NC)"
	docker-compose down -v
	docker rmi dwasm-builder:latest 2>/dev/null || true
	@echo "$(GREEN)Docker clean complete$(NC)"

test: ## Run tests
	@echo "$(GREEN)Running tests...$(NC)"
	npm test

test-build: ## Test build outputs
	@echo "$(GREEN)Testing build outputs...$(NC)"
	node scripts/test-build.js

test-compression: ## Test compression effectiveness
	@echo "$(GREEN)Testing compression...$(NC)"
	node scripts/test-compression.js

serve: ## Serve built files locally
	@echo "$(GREEN)Starting development server on port $(PORT)...$(NC)"
	@echo "Visit http://localhost:$(PORT)"
	npx serve $(DIST_DIR) -l $(PORT)

serve-docker: ## Serve using Docker
	@echo "$(GREEN)Starting Docker development server...$(NC)"
	docker-compose up dev-server

docker-build: ## Build Docker image
	@echo "$(GREEN)Building Docker image...$(NC)"
	docker-compose build builder

docker-up: ## Start Docker services
	@echo "$(GREEN)Starting Docker services...$(NC)"
	docker-compose up -d

docker-down: ## Stop Docker services
	@echo "$(YELLOW)Stopping Docker services...$(NC)"
	docker-compose down

docker-logs: ## View Docker logs
	docker-compose logs -f

deploy-aws: ## Deploy to AWS (requires AWS CLI configured)
	@echo "$(GREEN)Deploying to AWS...$(NC)"
	./scripts/deploy-aws.sh

deploy-netlify: ## Deploy to Netlify (requires Netlify CLI)
	@echo "$(GREEN)Deploying to Netlify...$(NC)"
	netlify deploy --prod --dir=$(DIST_DIR)

deploy-vercel: ## Deploy to Vercel (requires Vercel CLI)
	@echo "$(GREEN)Deploying to Vercel...$(NC)"
	vercel --prod

install: ## Install dependencies
	@echo "$(GREEN)Installing dependencies...$(NC)"
	npm install

install-tools: ## Install system tools (Ubuntu/Debian)
	@echo "$(GREEN)Installing build tools...$(NC)"
	sudo apt-get update
	sudo apt-get install -y \
		git cmake build-essential \
		nodejs npm \
		brotli gzip \
		optipng jpegoptim pngquant

setup-emsdk: ## Install and setup Emscripten SDK
	@echo "$(GREEN)Setting up Emscripten SDK...$(NC)"
	git clone https://github.com/emscripten-core/emsdk.git /tmp/emsdk
	cd /tmp/emsdk && ./emsdk install latest && ./emsdk activate latest
	@echo "$(YELLOW)Run: source /tmp/emsdk/emsdk_env.sh$(NC)"

setup-gl4es: ## Build GL4ES library
	@echo "$(GREEN)Building GL4ES...$(NC)"
	git clone https://github.com/ptitSeb/gl4es.git /tmp/gl4es
	cd /tmp/gl4es && mkdir -p build && cd build && \
		emcmake cmake .. -DCMAKE_BUILD_TYPE=Release -DNOX11=ON -DNOEGL=ON -DSTATICLIB=ON && \
		emmake make -j$$(nproc)
	@echo "$(GREEN)GL4ES built at /tmp/gl4es/build$(NC)"
	@echo "$(YELLOW)Set GL4ES_PATH=/tmp/gl4es/build before building$(NC)"

verify-env: ## Verify build environment
	@echo "$(GREEN)Verifying build environment...$(NC)"
	@command -v emcc >/dev/null 2>&1 || { echo "$(RED)✗ Emscripten not found$(NC)"; exit 1; }
	@command -v node >/dev/null 2>&1 || { echo "$(RED)✗ Node.js not found$(NC)"; exit 1; }
	@command -v npm >/dev/null 2>&1 || { echo "$(RED)✗ npm not found$(NC)"; exit 1; }
	@echo "$(GREEN)✓ Emscripten: $$(emcc --version | head -n1)$(NC)"
	@echo "$(GREEN)✓ Node.js: $$(node --version)$(NC)"
	@echo "$(GREEN)✓ npm: $$(npm --version)$(NC)"
	@echo "$(GREEN)Environment OK$(NC)"

status: ## Show build status
	@echo "$(GREEN)Build Status$(NC)"
	@echo ""
	@if [ -d "build" ]; then \
		echo "$(GREEN)✓ WebAssembly build directory exists$(NC)"; \
		if [ -f "build/index.wasm" ]; then \
			echo "  - index.wasm: $$(du -h build/index.wasm | cut -f1)"; \
		fi; \
	else \
		echo "$(YELLOW)✗ WebAssembly build directory not found$(NC)"; \
	fi
	@echo ""
	@if [ -d "$(DIST_DIR)" ]; then \
		echo "$(GREEN)✓ Distribution directory exists$(NC)"; \
		echo "  Total size: $$(du -sh $(DIST_DIR) | cut -f1)"; \
		echo "  Files: $$(find $(DIST_DIR) -type f | wc -l)"; \
	else \
		echo "$(YELLOW)✗ Distribution directory not found$(NC)"; \
	fi

watch: ## Watch for changes and rebuild (requires entr)
	@echo "$(GREEN)Watching for changes...$(NC)"
	find src -name "*.c" -o -name "*.h" | entr -r make build

ci: ## Run CI pipeline locally
	@echo "$(GREEN)Running CI pipeline...$(NC)"
	make clean
	make build
	make optimize
	make test
	@echo "$(GREEN)CI pipeline complete$(NC)"

info: ## Show project information
	@echo "$(GREEN)Dwasm WebAssembly Port$(NC)"
	@echo ""
	@echo "Version: $$(grep 'VERSION' CMakeLists.txt | head -1 | grep -oP '\d+\.\d+\.\d+')"
	@echo "Build Type: $(BUILD_TYPE)"
	@echo "GL4ES: $(ENABLE_GL4ES)"
	@echo ""
	@echo "Directories:"
	@echo "  Source: src/"
	@echo "  Build: build/"
	@echo "  Distribution: $(DIST_DIR)/"
	@echo ""
	@echo "Documentation:"
	@echo "  README.md"
	@echo "  PHASE1-IMPLEMENTATION.md"
