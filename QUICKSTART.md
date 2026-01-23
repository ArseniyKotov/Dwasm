# Dwasm Build Pipeline - Quick Start Guide

Get up and running with the Dwasm build pipeline in minutes!

## Prerequisites

Choose one of the following setup methods:

### Option 1: Docker (Recommended)
- Docker 20.10+
- Docker Compose 2.0+

### Option 2: Native Build
- Emscripten SDK (latest)
- CMake 3.0+
- Node.js 18+
- Build tools (gcc, make, etc.)

## Quick Start

### Using Docker (Easiest)

```bash
# 1. Clone the repository
git clone https://github.com/ArseniyKotov/Dwasm.git
cd Dwasm

# 2. Build using Docker
make build-docker

# 3. Optimize assets
make optimize-docker

# 4. Serve locally
make serve-docker
```

Visit http://localhost:8080

### Using Native Build

```bash
# 1. Install Emscripten SDK
git clone https://github.com/emscripten-core/emsdk.git
cd emsdk
./emsdk install latest
./emsdk activate latest
source ./emsdk_env.sh
cd ..

# 2. Clone Dwasm
git clone https://github.com/ArseniyKotov/Dwasm.git
cd Dwasm

# 3. Install Node.js dependencies
npm install

# 4. Build
make build

# 5. Optimize
make optimize

# 6. Serve
make serve
```

Visit http://localhost:8080

## Common Tasks

### Build Commands

```bash
# Full build with optimization
make all

# Build only
make build

# Clean and rebuild
make clean && make build

# Debug build
BUILD_TYPE=Debug make build
```

### Testing

```bash
# Run all tests
make test

# Test build outputs
make test-build

# Test compression
make test-compression

# Verify environment
make verify-env
```

### Deployment

```bash
# Deploy to Netlify
make deploy-netlify

# Deploy to Vercel
make deploy-vercel

# Deploy to AWS
make deploy-aws
```

### Docker Commands

```bash
# Build Docker image
make docker-build

# Start services
make docker-up

# Stop services
make docker-down

# View logs
make docker-logs

# Clean Docker resources
make clean-docker
```

## Project Structure

```
Dwasm/
├── src/                    # C/C++ source code
├── wasm/                   # WebAssembly-specific files
│   ├── shell.html         # Emscripten shell template
│   └── fs/                # Virtual filesystem (add WAD files here)
├── scripts/               # Build and deployment scripts
├── build/                 # Build output (generated)
├── dist/                  # Distribution files (generated)
└── .github/workflows/     # CI/CD pipelines
```

## Adding IWAD Files

Dwasm requires a DOOM IWAD file to run. Place it in `wasm/fs/`:

```bash
# Download a free IWAD (Freedoom)
cd wasm/fs
wget https://github.com/freedoom/freedoom/releases/download/v0.12.1/freedoom-0.12.1.zip
unzip freedoom-0.12.1.zip
mv freedoom-0.12.1/freedoom1.wad .
```

Then rebuild:
```bash
make build
```

## Configuration

### Build Options

Edit environment variables or use command line:

```bash
# Release build with GL4ES
BUILD_TYPE=Release ENABLE_GL4ES=ON make build

# Minimal size build without GL4ES
BUILD_TYPE=MinSizeRel ENABLE_GL4ES=OFF make build

# Debug build
BUILD_TYPE=Debug make build
```

### Optimization Options

```bash
# Maximum compression
GZIP_LEVEL=9 BROTLI_QUALITY=11 make optimize

# Faster compression
GZIP_LEVEL=6 BROTLI_QUALITY=8 make optimize
```

## CI/CD Setup

### 1. Fork/Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/Dwasm.git
cd Dwasm
```

### 2. Configure Secrets

Go to repository Settings → Secrets and variables → Actions

Add required secrets for your deployment platform:

**For Netlify:**
- `NETLIFY_AUTH_TOKEN`
- `NETLIFY_SITE_ID`

**For Vercel:**
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

**For AWS:**
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `S3_BUCKET`
- `CLOUDFRONT_DISTRIBUTION_ID`

### 3. Configure Environments

Go to Settings → Environments

Create two environments:
- `staging` (no protection rules)
- `production` (add reviewers)

### 4. Push to Trigger Build

```bash
git checkout -b develop
git push origin develop
```

The CI/CD pipeline will automatically:
1. Build WebAssembly
2. Optimize assets
3. Run tests
4. Deploy to staging

## Deployment Platforms

### Netlify

```bash
# One-time setup
npm install -g netlify-cli
netlify login

# Initialize site
netlify init

# Deploy
make deploy-netlify
```

### Vercel

```bash
# One-time setup
npm install -g vercel
vercel login

# Initialize project
vercel link

# Deploy
make deploy-vercel
```

### AWS

```bash
# One-time setup
aws configure

# Create infrastructure
aws cloudformation create-stack \
  --stack-name dwasm-hosting \
  --template-body file://aws/cloudformation-template.json

# Get outputs
aws cloudformation describe-stacks --stack-name dwasm-hosting

# Set environment variables
export S3_BUCKET=your-bucket-name
export CLOUDFRONT_DISTRIBUTION_ID=your-distribution-id

# Deploy
make deploy-aws
```

## Troubleshooting

### Build fails with "emcc not found"

```bash
# Install Emscripten SDK
make setup-emsdk

# Then source environment
source /tmp/emsdk/emsdk_env.sh
```

### Build fails with GL4ES errors

```bash
# Disable GL4ES
ENABLE_GL4ES=OFF make build

# Or build GL4ES
make setup-gl4es
export GL4ES_PATH=/tmp/gl4es/build
make build
```

### Docker build fails

```bash
# Clean Docker cache
make clean-docker

# Rebuild from scratch
docker-compose build --no-cache builder
```

### Assets not optimized

```bash
# Install optimization tools
make install-tools

# Re-run optimization
make optimize
```

### Deployment fails

```bash
# Verify credentials
aws sts get-caller-identity  # For AWS
netlify status               # For Netlify
vercel whoami               # For Vercel

# Check build outputs
make status
ls -lh dist/
```

## Next Steps

1. **Read Full Documentation**
   - [PHASE1-IMPLEMENTATION.md](PHASE1-IMPLEMENTATION.md) - Complete Phase 1 details
   - [.github/workflows/README.md](.github/workflows/README.md) - CI/CD documentation

2. **Customize Build**
   - Modify `CMakeLists.txt` for build options
   - Edit `wasm/shell.html` for UI customization
   - Configure `netlify.toml` or `vercel.json` for hosting

3. **Set Up Monitoring**
   - Configure health checks
   - Add notification channels
   - Set up logging

4. **Optimize Performance**
   - Test compression ratios
   - Analyze bundle sizes
   - Configure CDN caching

## Getting Help

- **Documentation**: See `PHASE1-IMPLEMENTATION.md`
- **Issues**: Open issue on GitHub
- **Discussions**: Use GitHub Discussions
- **Original Project**: Check [PrBoomX](https://github.com/JadingTsunami/prboomX)

## Useful Commands Reference

```bash
# Build
make help                 # Show all commands
make build               # Build WebAssembly
make optimize            # Optimize assets
make all                 # Build + optimize

# Test
make test                # Run all tests
make verify-env          # Check environment
make status              # Show build status

# Deploy
make deploy-netlify      # Deploy to Netlify
make deploy-vercel       # Deploy to Vercel
make deploy-aws          # Deploy to AWS

# Docker
make docker-build        # Build image
make docker-up           # Start services
make docker-down         # Stop services

# Development
make serve               # Start dev server
make watch               # Watch and rebuild
make clean               # Clean build files

# Info
make info                # Show project info
make status              # Show build status
```

## License

This implementation follows the same license as the Dwasm project.

---

**Happy Building! 🚀**
