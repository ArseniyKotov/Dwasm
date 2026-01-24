# Deployment Guide - Dwasm Web Hosting Platform

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Build Process](#build-process)
4. [Deployment Targets](#deployment-targets)
5. [Environment Configuration](#environment-configuration)
6. [Security Considerations](#security-considerations)
7. [Monitoring and Analytics](#monitoring-and-analytics)
8. [Rollback Procedures](#rollback-procedures)

## Overview

This guide covers the deployment process for the Dwasm web hosting platform. The platform supports multiple deployment targets including Netlify, Vercel, Cloudflare Workers, and AWS S3/CloudFront.

## Prerequisites

### Required Tools

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **Emscripten SDK**: Latest version (for WebAssembly compilation)
- **CMake**: >= 3.15
- **Git**: Latest version

### Development Dependencies

```bash
# Install project dependencies
npm install

# Install web platform dependencies
cd web
npm install
```

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```bash
# Build Configuration
NODE_ENV=production
BUILD_TYPE=Release
ENABLE_GL4ES=ON

# Deployment
DEPLOY_TARGET=netlify  # or vercel, cloudflare, aws

# AWS Configuration (if using AWS)
AWS_REGION=us-east-1
AWS_PROFILE=default
S3_BUCKET=your-bucket-name
CLOUDFRONT_DISTRIBUTION_ID=your-distribution-id

# Monitoring (Optional)
VITE_SENTRY_DSN=your-sentry-dsn
VITE_LOGROCKET_APP_ID=your-logrocket-id
VITE_GA_TRACKING_ID=your-ga4-id

# Feature Flags
VITE_ENABLE_ERROR_TRACKING=true
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_PERFORMANCE_MONITORING=true
```

## Build Process

### Full Build (Native + Web)

This builds both the native WebAssembly module and the web platform:

```bash
# Run complete build process
npm run build

# This executes:
# 1. ./scripts/build-wasm.sh - Compiles C/C++ to WebAssembly
# 2. ./scripts/optimize-assets.sh - Optimizes and compresses assets
```

### Build Steps Breakdown

#### 1. WebAssembly Compilation

```bash
# Execute WebAssembly build
./scripts/build-wasm.sh

# This will:
# - Configure CMake with Emscripten toolchain
# - Compile C/C++ source code to WebAssembly
# - Generate .wasm, .js, and .data files
# - Output to dist/ directory
```

#### 2. Asset Optimization

```bash
# Optimize and compress assets
./scripts/optimize-assets.sh

# This will:
# - Minify JavaScript files
# - Minify HTML files
# - Compress files with gzip and brotli
# - Generate .gz and .br variants
```

#### 3. Web Platform Build

```bash
# Build React frontend
cd web
npm run build

# This will:
# - Compile TypeScript
# - Bundle with Vite
# - Optimize chunks
# - Generate source maps
# - Output to web/dist/
```

### Build Verification

```bash
# Run build tests
npm run test

# Test specific components
npm run test:files         # Verify build output
npm run test:compression   # Verify compression ratios
```

### Local Testing

```bash
# Serve built files locally
npm run serve

# Access at http://localhost:8080
```

## Deployment Targets

### 1. Netlify Deployment

#### Automatic Deployment (Recommended)

1. Connect your repository to Netlify
2. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Node version**: 20

3. Deploy automatically on git push

#### Manual Deployment

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy to production
netlify deploy --prod --dir=dist

# Deploy to preview
netlify deploy --dir=dist
```

#### Environment Variables in Netlify

Go to **Site settings → Build & deploy → Environment** and add:

```
NODE_VERSION=20
BUILD_TYPE=Release
ENABLE_GL4ES=ON
VITE_SENTRY_DSN=your-sentry-dsn
```

### 2. Vercel Deployment

#### Automatic Deployment (Recommended)

1. Connect your repository to Vercel
2. Vercel will automatically detect the configuration from `vercel.json`
3. Deploy automatically on git push

#### Manual Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod

# Deploy to preview
vercel
```

#### Environment Variables in Vercel

Add in **Project Settings → Environment Variables**:

```
VITE_SENTRY_DSN=your-sentry-dsn
VITE_ENABLE_ERROR_TRACKING=true
```

### 3. Cloudflare Workers Deployment

```bash
# Install Wrangler CLI
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Configure wrangler.toml
cd cloudflare
# Edit wrangler.toml with your account_id

# Publish to production
wrangler publish

# Publish to staging
wrangler publish --env staging
```

#### Cloudflare Configuration

1. Update `cloudflare/wrangler.toml` with your:
   - `account_id`
   - `zone_id`
   - `routes`

2. Set up KV namespace for caching (optional):
```bash
wrangler kv:namespace create "DWASM_CACHE"
```

### 4. AWS S3 + CloudFront Deployment

#### Prerequisites

1. Configure AWS CLI:
```bash
aws configure --profile dwasm
```

2. Create S3 bucket:
```bash
aws s3 mb s3://your-bucket-name --region us-east-1
```

3. Create CloudFront distribution (see `aws/cloudformation-template.json`)

#### Deploy to AWS

```bash
# Set environment variables
export S3_BUCKET=your-bucket-name
export CLOUDFRONT_DISTRIBUTION_ID=your-distribution-id
export AWS_REGION=us-east-1
export AWS_PROFILE=dwasm

# Run deployment script
./scripts/deploy-aws.sh
```

#### AWS CloudFormation Stack

Deploy the complete infrastructure:

```bash
aws cloudformation create-stack \
  --stack-name dwasm-production \
  --template-body file://aws/cloudformation-template.json \
  --parameters \
    ParameterKey=Environment,ParameterValue=production \
    ParameterKey=DomainName,ParameterValue=dwasm.example.com \
  --capabilities CAPABILITY_IAM \
  --region us-east-1 \
  --profile dwasm
```

## Environment Configuration

### Production Configuration

1. **Enable production mode**:
```bash
NODE_ENV=production
```

2. **Disable source maps** (optional):
```typescript
// web/vite.config.ts
build: {
  sourcemap: false,  // Change from true
}
```

3. **Enable error tracking**:
```bash
VITE_ENABLE_ERROR_TRACKING=true
VITE_SENTRY_DSN=your-production-dsn
```

### Staging Configuration

```bash
NODE_ENV=staging
VITE_SENTRY_DSN=your-staging-dsn
VITE_ENABLE_ERROR_TRACKING=true
```

### Development Configuration

```bash
NODE_ENV=development
VITE_ENABLE_ERROR_TRACKING=false
VITE_ENABLE_ANALYTICS=false
```

## Security Considerations

### Content Security Policy (CSP)

The platform implements strict CSP headers:

```
Content-Security-Policy: 
  default-src 'self'; 
  script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; 
  worker-src 'self' blob:; 
  style-src 'self' 'unsafe-inline'; 
  img-src 'self' data: blob:; 
  font-src 'self' data:; 
  connect-src 'self'; 
  media-src 'self' blob:; 
  object-src 'none'; 
  base-uri 'self'; 
  form-action 'self'; 
  frame-ancestors 'none'; 
  upgrade-insecure-requests
```

### Security Headers

All deployments include:

- `Strict-Transport-Security`: Enforce HTTPS
- `X-Content-Type-Options`: Prevent MIME sniffing
- `X-Frame-Options`: Prevent clickjacking
- `X-XSS-Protection`: Enable XSS filtering
- `Referrer-Policy`: Control referrer information
- `Permissions-Policy`: Restrict browser features

### HTTPS Enforcement

- All platforms automatically enforce HTTPS
- HTTP requests are redirected to HTTPS
- HSTS headers ensure browser-level HTTPS enforcement

### Secrets Management

**NEVER commit secrets to version control!**

1. Use environment variables for all secrets
2. Store secrets in platform-specific secret managers:
   - Netlify: Environment variables in dashboard
   - Vercel: Environment variables in project settings
   - AWS: Secrets Manager or Parameter Store
   - Cloudflare: Wrangler secrets

```bash
# Example: Set Cloudflare secret
wrangler secret put SENTRY_DSN
```

## Monitoring and Analytics

### Error Tracking (Sentry)

1. Create a Sentry project at https://sentry.io
2. Copy your DSN
3. Set environment variable:
```bash
VITE_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
```

### Performance Monitoring

Built-in performance monitoring tracks:
- Web Vitals (CLS, FID, FCP, LCP, TTFB, INP)
- Navigation timing
- Resource loading times
- Custom metrics

### Analytics Integration

Supports multiple analytics platforms:

#### Google Analytics 4

```bash
VITE_GA_TRACKING_ID=G-XXXXXXXXXX
```

#### Plausible Analytics

```bash
VITE_PLAUSIBLE_DOMAIN=dwasm.example.com
```

### Health Checks

Monitor these endpoints:
- `/`: Main application (should return 200)
- `/index.html`: Entry point (should return 200)

### Logging

Logs are available in:
- **Netlify**: Functions → Function logs
- **Vercel**: Deployments → Deployment logs
- **Cloudflare**: Workers → Logs
- **AWS**: CloudWatch Logs

## Rollback Procedures

### Netlify Rollback

```bash
# List recent deploys
netlify deploys

# Rollback to specific deploy
netlify deploy --restore <deploy-id>
```

### Vercel Rollback

```bash
# List deployments
vercel ls

# Promote a previous deployment
vercel promote <deployment-url>
```

### Cloudflare Workers Rollback

```bash
# List versions
wrangler versions list

# Rollback to previous version
wrangler versions rollback <version-id>
```

### AWS Rollback

```bash
# Upload previous version
aws s3 sync ./dist-backup/ s3://$S3_BUCKET/ --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
  --paths "/*"
```

## Deployment Checklist

Before deploying to production:

- [ ] Run full test suite: `npm test`
- [ ] Build locally and test: `npm run build && npm run serve`
- [ ] Verify all environment variables are set
- [ ] Check security headers configuration
- [ ] Review CSP policy
- [ ] Test error tracking integration
- [ ] Verify analytics integration
- [ ] Check asset compression ratios
- [ ] Review build size and performance
- [ ] Test on multiple browsers
- [ ] Test on mobile devices
- [ ] Verify WebAssembly loading
- [ ] Test WAD file upload and validation
- [ ] Backup current production deployment
- [ ] Prepare rollback plan
- [ ] Schedule deployment during low traffic
- [ ] Notify team of deployment

After deployment:

- [ ] Verify deployment was successful
- [ ] Check error tracking dashboard
- [ ] Monitor performance metrics
- [ ] Test core functionality
- [ ] Check analytics data flow
- [ ] Monitor CloudFront/CDN metrics
- [ ] Review server logs
- [ ] Test rollback procedure
- [ ] Document any issues
- [ ] Update deployment documentation

## Continuous Deployment

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Build
        run: npm run build
        env:
          NODE_ENV: production
          VITE_SENTRY_DSN: ${{ secrets.SENTRY_DSN }}
      
      - name: Deploy to Netlify
        uses: netlify/actions/cli@master
        with:
          args: deploy --prod --dir=dist
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

## Troubleshooting

See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for common deployment issues and solutions.

## Support

For deployment assistance:
- Check documentation in `/web/docs/`
- Review troubleshooting guide
- Check platform-specific documentation
- Contact DevOps team

## Version History

- **v5.0.0** - Phase 5: Deployment and Launch (Current)
- **v4.0.0** - Phase 4: Testing and Quality Assurance
- **v3.0.0** - Phase 3: WebAssembly Integration
- **v2.0.0** - Phase 2: Storage and State Management
- **v1.0.0** - Phase 1: Core Web Interface
