# Dwasm Phase 1: Build Pipeline and Deployment Infrastructure

This document describes the Phase 1 implementation of the Dwasm web hosting platform, including the Docker build environment, CI/CD pipeline, asset optimization, and deployment configurations.

## Overview

Phase 1 establishes the foundation for building, optimizing, and deploying the Dwasm WebAssembly application with:

- **Docker build environment** with Emscripten SDK and GL4ES
- **Automated build pipeline** for compiling to WebAssembly
- **Asset optimization** (compression, minification, image optimization)
- **CI/CD integration** with GitHub Actions
- **Multi-platform deployment** configurations (Netlify, Vercel, AWS)
- **CDN configuration** with proper MIME types and caching

## Directory Structure

```
Dwasm/
├── .github/
│   └── workflows/
│       └── build-deploy.yml       # CI/CD pipeline
├── aws/
│   └── cloudformation-template.json  # AWS infrastructure
├── scripts/
│   ├── build-wasm.sh              # Main build script
│   ├── optimize-assets.sh         # Asset optimization
│   ├── deploy-aws.sh              # AWS deployment
│   ├── docker-entrypoint.sh       # Docker entrypoint
│   ├── test-build.js              # Build verification
│   └── test-compression.js        # Compression tests
├── Dockerfile                      # Multi-stage Docker build
├── .dockerignore                   # Docker context exclusions
├── netlify.toml                    # Netlify configuration
├── vercel.json                     # Vercel configuration
└── package.json                    # Node.js build tools
```

## Components

### 1. Docker Build Environment

**File:** `Dockerfile`

Multi-stage Docker build with:
- Emscripten SDK (latest version)
- GL4ES library for WebGL support
- Build tools and dependencies
- Node.js for asset optimization
- Compression tools (gzip, brotli)
- Image optimization tools (optipng, jpegoptim)

**Usage:**

```bash
# Build the Docker image
docker build -t dwasm-builder:latest .

# Run build in container
docker run --rm -v $(pwd):/workspace dwasm-builder:latest /workspace/scripts/build-wasm.sh
```

### 2. Build Scripts

#### Main Build Script (`scripts/build-wasm.sh`)

Orchestrates the complete build process:
1. Validates Emscripten installation
2. Builds native version to generate `prboomx.wad`
3. Prepares WASM filesystem with required assets
4. Compiles to WebAssembly with optional GL4ES support
5. Verifies build outputs
6. Prepares distribution directory

**Environment Variables:**
- `BUILD_TYPE`: `Release` (default), `Debug`, or `MinSizeRel`
- `ENABLE_GL4ES`: `ON` (default) or `OFF`
- `GL4ES_PATH`: Path to GL4ES build (default: `/opt/gl4es/build`)

**Usage:**

```bash
# Standard release build
./scripts/build-wasm.sh

# Debug build without GL4ES
BUILD_TYPE=Debug ENABLE_GL4ES=OFF ./scripts/build-wasm.sh

# Minimum size build
BUILD_TYPE=MinSizeRel ./scripts/build-wasm.sh
```

#### Asset Optimization Script (`scripts/optimize-assets.sh`)

Performs comprehensive asset optimization:

**JavaScript Minification:**
- Uses `terser` or `esbuild` for minification
- Applies compression and mangling
- Reduces bundle size by 30-60%

**HTML Minification:**
- Uses `html-minifier-terser`
- Removes whitespace and comments
- Minifies inline CSS/JS

**Image Optimization:**
- PNG: `optipng` with level 7 optimization
- JPEG: `jpegoptim` with strip-all

**Compression:**
- **Gzip**: Level 9 compression (typically 70-80% reduction)
- **Brotli**: Quality 11 compression (typically 75-85% reduction)

**Environment Variables:**
- `DIST_DIR`: Distribution directory (default: `./dist`)
- `GZIP_LEVEL`: 1-9 (default: 9)
- `BROTLI_QUALITY`: 0-11 (default: 11)

**Usage:**

```bash
# Standard optimization
./scripts/optimize-assets.sh

# Custom compression levels
GZIP_LEVEL=6 BROTLI_QUALITY=9 ./scripts/optimize-assets.sh
```

**Outputs:**
- Minified source files (in-place)
- `.gz` files for all compressible assets
- `.br` files for all compressible assets
- `manifest.json` with asset hashes and sizes

### 3. CI/CD Pipeline

**File:** `.github/workflows/build-deploy.yml`

GitHub Actions workflow with multiple jobs:

#### Build Job
1. Checks out repository
2. Sets up Docker with layer caching
3. Builds Docker image
4. Runs WebAssembly build in container
5. Installs Node.js and optimization tools
6. Optimizes assets
7. Uploads build artifacts
8. Generates build report

#### Test Job
1. Downloads build artifacts
2. Verifies required files exist
3. Checks compressed versions present
4. Validates compression effectiveness

#### Deploy Staging Job
- Triggers on `develop` branch or PRs
- Deploys to staging environment
- Comments deployment URL on PR

#### Deploy Production Job
- Triggers on `main` branch
- Deploys to production environment
- Creates deployment tag
- Creates GitHub release

#### Notify Failure Job
- Runs if any job fails
- Sends failure notifications
- (Configure with Slack, Discord, email, etc.)

**Configuration:**

Set these as GitHub repository secrets:
- `NETLIFY_AUTH_TOKEN` (for Netlify deployment)
- `VERCEL_TOKEN` (for Vercel deployment)
- `AWS_ACCESS_KEY_ID` (for AWS deployment)
- `AWS_SECRET_ACCESS_KEY` (for AWS deployment)

### 4. Deployment Configurations

#### Netlify (`netlify.toml`)

Features:
- Automatic builds from `scripts/build-wasm.sh`
- Proper MIME types for `.wasm` files
- Content-Encoding headers for `.gz` and `.br` files
- Long-term caching for immutable assets
- Security headers (CSP, X-Frame-Options, etc.)
- Lighthouse performance monitoring
- Build cache for faster builds

**Deploy:**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

#### Vercel (`vercel.json`)

Features:
- Static build configuration
- Custom routes for proper MIME types
- Compression support (gzip/brotli)
- CORS headers for WebAssembly
- Cache-Control headers
- SPA routing fallback

**Deploy:**

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

#### AWS CloudFront + S3 (`aws/cloudformation-template.json`)

CloudFormation template creating:
- S3 bucket with versioning
- CloudFront distribution with OAC
- Custom cache policies for immutable assets
- Response header policies for security and CORS
- Proper MIME types for `.wasm` files
- Custom domain support with ACM certificate

**Deploy:**

```bash
# Create stack
aws cloudformation create-stack \
  --stack-name dwasm-hosting \
  --template-body file://aws/cloudformation-template.json \
  --parameters \
    ParameterKey=DomainName,ParameterValue=dwasm.example.com \
    ParameterKey=ACMCertificateArn,ParameterValue=arn:aws:acm:...

# Or use deployment script
export S3_BUCKET=dwasm-bucket
export CLOUDFRONT_DISTRIBUTION_ID=E1234567890ABC
./scripts/deploy-aws.sh
```

## Build Outputs

After a successful build, the `dist/` directory contains:

```
dist/
├── index.html              # Main HTML file
├── index.js                # Emscripten JS glue code
├── index.js.gz             # Gzipped JavaScript
├── index.js.br             # Brotli JavaScript
├── index.wasm              # WebAssembly binary
├── index.wasm.gz           # Gzipped WebAssembly
├── index.wasm.br           # Brotli WebAssembly
├── index.data              # Emscripten file system data
├── index.data.gz           # Gzipped data
├── index.data.br           # Brotli data
└── manifest.json           # Asset manifest with hashes
```

**Typical Sizes:**

| File | Original | Gzipped | Brotli |
|------|----------|---------|--------|
| index.wasm | 2-3 MB | 600-900 KB | 500-800 KB |
| index.js | 200-300 KB | 50-80 KB | 40-70 KB |
| index.data | 400-600 KB | 100-150 KB | 80-120 KB |

## Testing

### Verify Build

```bash
# Run build verification
npm test

# Or manually
node scripts/test-build.js
node scripts/test-compression.js
```

### Local Testing

```bash
# Serve built files locally
npm run serve

# Visit http://localhost:8080
```

### Docker Build Test

```bash
# Build Docker image
docker build -t dwasm-builder:latest .

# Test build in container
docker run --rm -v $(pwd):/workspace dwasm-builder:latest \
  bash -c "cd /workspace && ./scripts/build-wasm.sh"
```

## Performance Optimizations

### WebAssembly Compilation

- **Build Type**: `Release` for production (optimizations enabled)
- **Emscripten Flags**: Fast math, function pointer casts for debugging
- **Memory**: 64MB initial, growth allowed
- **Stack**: 2MB

### Asset Compression

- **JavaScript**: Terser with compression + mangling (~50% reduction)
- **HTML**: Minification with inline asset processing (~20% reduction)
- **WebAssembly**: Gzip/Brotli compression (~70-75% reduction)
- **Data files**: Gzip/Brotli compression (~75-80% reduction)

### CDN Configuration

- **Immutable Assets**: 1-year cache (`.wasm`, `.js`, `.data`)
- **HTML**: No cache, must-revalidate
- **Compression**: Automatic content negotiation (gzip/brotli)
- **CORS**: Enabled for WebAssembly cross-origin loading

## Rollback Mechanism

### Git-based Rollback

```bash
# Find previous deployment tag
git tag -l "deploy-*"

# Checkout previous version
git checkout deploy-YYYYMMDD-HHMMSS

# Redeploy
./scripts/build-wasm.sh
./scripts/optimize-assets.sh
./scripts/deploy-aws.sh  # or other deployment method
```

### AWS Rollback

```bash
# List bucket versions
aws s3api list-object-versions --bucket dwasm-bucket

# Restore previous version
aws s3api copy-object \
  --copy-source dwasm-bucket/index.wasm?versionId=VERSION_ID \
  --bucket dwasm-bucket \
  --key index.wasm

# Invalidate CloudFront
aws cloudfront create-invalidation \
  --distribution-id E1234567890ABC \
  --paths "/*"
```

### Netlify Rollback

```bash
# List deployments
netlify deploy:list

# Restore previous deployment
netlify deploy:restore DEPLOY_ID
```

## Monitoring and Notifications

### Build Failure Notifications

Configure the `notify-failure` job in `.github/workflows/build-deploy.yml`:

**Slack Example:**
```yaml
- name: Notify Slack
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

**Discord Example:**
```yaml
- name: Notify Discord
  uses: sarisia/actions-status-discord@v1
  with:
    webhook: ${{ secrets.DISCORD_WEBHOOK }}
```

### CloudWatch Monitoring (AWS)

Monitor CloudFront metrics:
- Request count
- Error rates (4xx, 5xx)
- Cache hit ratio
- Bytes downloaded

### Performance Monitoring

Use Lighthouse CI in the pipeline:
- Performance score > 80
- Accessibility score > 90
- Best practices score > 90
- SEO score > 90

## Troubleshooting

### Build Failures

**Problem:** Emscripten not found
```bash
# Solution: Source Emscripten environment
source /opt/emsdk/emsdk_env.sh
```

**Problem:** GL4ES build fails
```bash
# Solution: Disable GL4ES
ENABLE_GL4ES=OFF ./scripts/build-wasm.sh
```

**Problem:** Missing prboomx.wad
```bash
# Solution: Build native version first
mkdir build_native && cd build_native
cmake .. -DCMAKE_BUILD_TYPE=Release
make
```

### Deployment Issues

**Problem:** MIME type incorrect for .wasm files
```bash
# Solution: Check deployment configuration
# Ensure Content-Type: application/wasm is set
```

**Problem:** Compression not working
```bash
# Solution: Verify compressed files exist
ls -lh dist/*.gz dist/*.br

# Re-run optimization
./scripts/optimize-assets.sh
```

### Performance Issues

**Problem:** Large download sizes
```bash
# Solution: Verify compression is enabled
curl -I https://your-domain.com/index.wasm
# Should have Content-Encoding: gzip or br
```

**Problem:** Slow CloudFront cache
```bash
# Solution: Check cache hit ratio
aws cloudwatch get-metric-statistics \
  --namespace AWS/CloudFront \
  --metric-name CacheHitRate \
  --dimensions Name=DistributionId,Value=E1234567890ABC \
  --start-time 2024-01-01T00:00:00Z \
  --end-time 2024-01-02T00:00:00Z \
  --period 3600 \
  --statistics Average
```

## Next Steps

Phase 1 is complete! Future phases may include:

- **Phase 2**: WebSocket support for multiplayer
- **Phase 3**: User accounts and save game synchronization
- **Phase 4**: Mod management and content delivery
- **Phase 5**: Analytics and telemetry
- **Phase 6**: Progressive Web App (PWA) features

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review GitHub Actions logs
3. Check CDN/hosting provider logs
4. Open an issue on GitHub

## License

This implementation follows the same license as the Dwasm project.
