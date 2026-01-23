#!/bin/bash
# Deployment script for AWS S3 + CloudFront
# Uploads build artifacts and invalidates CloudFront cache

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DIST_DIR="${DIST_DIR:-${PROJECT_ROOT}/dist}"

# AWS Configuration (override with environment variables)
S3_BUCKET="${S3_BUCKET:-}"
CLOUDFRONT_DISTRIBUTION_ID="${CLOUDFRONT_DISTRIBUTION_ID:-}"
AWS_REGION="${AWS_REGION:-us-east-1}"
AWS_PROFILE="${AWS_PROFILE:-default}"

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI not found. Please install it first."
        exit 1
    fi
    
    if [ -z "$S3_BUCKET" ]; then
        log_error "S3_BUCKET environment variable not set"
        exit 1
    fi
    
    if [ -z "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
        log_warn "CLOUDFRONT_DISTRIBUTION_ID not set, skipping CloudFront invalidation"
    fi
    
    if [ ! -d "$DIST_DIR" ]; then
        log_error "Distribution directory not found: $DIST_DIR"
        exit 1
    fi
    
    log_info "Prerequisites check passed"
}

# Upload files to S3 with proper MIME types and caching headers
upload_to_s3() {
    log_info "Uploading files to S3 bucket: $S3_BUCKET"
    
    # Upload WebAssembly files
    log_info "Uploading .wasm files..."
    find "$DIST_DIR" -name "*.wasm" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --content-type "application/wasm" \
            --cache-control "public, max-age=31536000, immutable" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    # Upload gzipped WebAssembly files
    log_info "Uploading .wasm.gz files..."
    find "$DIST_DIR" -name "*.wasm.gz" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --content-type "application/wasm" \
            --content-encoding "gzip" \
            --cache-control "public, max-age=31536000, immutable" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    # Upload brotli WebAssembly files
    log_info "Uploading .wasm.br files..."
    find "$DIST_DIR" -name "*.wasm.br" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --content-type "application/wasm" \
            --content-encoding "br" \
            --cache-control "public, max-age=31536000, immutable" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    # Upload JavaScript files
    log_info "Uploading .js files..."
    find "$DIST_DIR" -name "*.js" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --content-type "application/javascript" \
            --cache-control "public, max-age=31536000, immutable" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    # Upload compressed JavaScript files
    find "$DIST_DIR" -name "*.js.gz" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --content-type "application/javascript" \
            --content-encoding "gzip" \
            --cache-control "public, max-age=31536000, immutable" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    find "$DIST_DIR" -name "*.js.br" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --content-type "application/javascript" \
            --content-encoding "br" \
            --cache-control "public, max-age=31536000, immutable" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    # Upload data files
    log_info "Uploading .data files..."
    find "$DIST_DIR" -name "*.data" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --cache-control "public, max-age=31536000, immutable" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    # Upload compressed data files
    find "$DIST_DIR" -name "*.data.gz" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --content-encoding "gzip" \
            --cache-control "public, max-age=31536000, immutable" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    find "$DIST_DIR" -name "*.data.br" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --content-encoding "br" \
            --cache-control "public, max-age=31536000, immutable" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    # Upload HTML files (no long-term caching)
    log_info "Uploading HTML files..."
    find "$DIST_DIR" -name "*.html" -type f | while read file; do
        aws s3 cp "$file" \
            "s3://${S3_BUCKET}/${file#$DIST_DIR/}" \
            --content-type "text/html" \
            --cache-control "public, max-age=0, must-revalidate" \
            --region "$AWS_REGION" \
            --profile "$AWS_PROFILE"
    done
    
    # Upload other files (images, etc.)
    log_info "Uploading remaining files..."
    aws s3 sync "$DIST_DIR" "s3://${S3_BUCKET}/" \
        --exclude "*.wasm*" \
        --exclude "*.js*" \
        --exclude "*.data*" \
        --exclude "*.html" \
        --cache-control "public, max-age=31536000, immutable" \
        --region "$AWS_REGION" \
        --profile "$AWS_PROFILE" \
        --delete
    
    log_info "Upload completed successfully"
}

# Invalidate CloudFront cache
invalidate_cloudfront() {
    if [ -z "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
        log_warn "Skipping CloudFront invalidation (CLOUDFRONT_DISTRIBUTION_ID not set)"
        return
    fi
    
    log_info "Invalidating CloudFront distribution: $CLOUDFRONT_DISTRIBUTION_ID"
    
    aws cloudfront create-invalidation \
        --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
        --paths "/*" \
        --region "$AWS_REGION" \
        --profile "$AWS_PROFILE"
    
    log_info "CloudFront invalidation initiated"
}

# Deployment summary
deployment_summary() {
    log_info "=========================================="
    log_info "Deployment Summary"
    log_info "=========================================="
    log_info "S3 Bucket: $S3_BUCKET"
    log_info "AWS Region: $AWS_REGION"
    
    if [ -n "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
        log_info "CloudFront Distribution: $CLOUDFRONT_DISTRIBUTION_ID"
    fi
    
    log_info ""
    log_info "Deployed files:"
    find "$DIST_DIR" -type f | wc -l | xargs echo "  Total files:"
    
    log_info "=========================================="
}

# Main deployment process
main() {
    log_info "Starting AWS deployment..."
    
    check_prerequisites
    upload_to_s3
    invalidate_cloudfront
    deployment_summary
    
    log_info "Deployment completed successfully!"
}

# Run main function
main "$@"
