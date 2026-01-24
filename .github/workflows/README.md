# Dwasm CI/CD Pipeline

This directory contains GitHub Actions workflows for building, testing, and deploying Dwasm.

## Workflows

### 1. Build and Deploy (`build-deploy.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main`
- Manual workflow dispatch

**Jobs:**
1. **Build**: Compiles WebAssembly, optimizes assets
2. **Test**: Validates build outputs and compression
3. **Deploy Staging**: Deploys to staging environment (on `develop` or PRs)
4. **Deploy Production**: Deploys to production (on `main`)
5. **Notify Failure**: Sends notifications on build/deploy failures

**Artifacts:**
- Build outputs stored for 30 days
- Build reports generated for PRs

### 2. Rollback (`rollback.yml`)

**Triggers:**
- Manual workflow dispatch only

**Purpose:**
Allows rolling back deployments to previous versions when issues are detected.

**Usage:**
1. Go to Actions → Rollback Deployment
2. Click "Run workflow"
3. Select environment (staging/production)
4. Optionally specify deployment ID/tag
5. Run workflow

### 3. Health Check (`health-check.yml`)

**Triggers:**
- Schedule (every 15 minutes)
- Manual workflow dispatch

**Checks:**
- HTTP response codes
- WebAssembly file accessibility
- MIME types correctness
- Compression headers
- Cache headers
- Response time performance

**Notifications:**
- Alerts on failure (configure notification channels)
- Creates health report artifacts

## Setup

### Required Secrets

Configure these in repository Settings → Secrets and variables → Actions:

#### For Netlify Deployment
```
NETLIFY_AUTH_TOKEN    # Netlify personal access token
NETLIFY_SITE_ID       # Your Netlify site ID
```

#### For Vercel Deployment
```
VERCEL_TOKEN          # Vercel authentication token
VERCEL_ORG_ID         # Vercel organization ID
VERCEL_PROJECT_ID     # Vercel project ID
```

#### For AWS Deployment
```
AWS_ACCESS_KEY_ID     # AWS access key
AWS_SECRET_ACCESS_KEY # AWS secret key
AWS_REGION            # AWS region (e.g., us-east-1)
S3_BUCKET             # S3 bucket name
CLOUDFRONT_DISTRIBUTION_ID  # CloudFront distribution ID
```

#### For Notifications
```
SLACK_WEBHOOK         # Slack webhook URL
DISCORD_WEBHOOK       # Discord webhook URL
```

### Environment Configuration

Configure environments in repository Settings → Environments:

#### Staging Environment
- Protection rules: None (auto-deploy)
- Deployment URL: https://staging.dwasm.example.com

#### Production Environment
- Protection rules: Required reviewers (recommended)
- Deployment URL: https://dwasm.example.com

## Environment Variables

Workflows use these environment variables:

```yaml
NODE_VERSION: '20'           # Node.js version
BUILD_TYPE: 'Release'        # CMake build type
ENABLE_GL4ES: 'ON'          # Enable GL4ES support
```

Override in workflow file if needed.

## Workflow Customization

### Adding Notification Channels

Edit `build-deploy.yml`, `notify-failure` job:

**Slack:**
```yaml
- name: Notify Slack
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
    text: 'Build failed for ${{ github.ref }}'
```

**Discord:**
```yaml
- name: Notify Discord
  uses: sarisia/actions-status-discord@v1
  with:
    webhook: ${{ secrets.DISCORD_WEBHOOK }}
    title: 'Dwasm Build Failed'
    description: 'Build failed on ${{ github.ref }}'
```

**Email (using SendGrid):**
```yaml
- name: Send Email
  uses: dawidd6/action-send-mail@v3
  with:
    server_address: smtp.sendgrid.net
    server_port: 587
    username: apikey
    password: ${{ secrets.SENDGRID_API_KEY }}
    subject: 'Dwasm Build Failed'
    to: ops@example.com
    from: builds@example.com
    body: Build failed for ${{ github.ref }}
```

### Changing Deployment Provider

#### Using Netlify

1. Install Netlify CLI action:
```yaml
- name: Deploy to Netlify
  uses: nwtgck/actions-netlify@v2
  with:
    publish-dir: './dist'
    production-branch: main
    github-token: ${{ secrets.GITHUB_TOKEN }}
    deploy-message: "Deploy from GitHub Actions"
  env:
    NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
    NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

#### Using Vercel

1. Install Vercel CLI action:
```yaml
- name: Deploy to Vercel
  uses: amondnet/vercel-action@v25
  with:
    vercel-token: ${{ secrets.VERCEL_TOKEN }}
    vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
    vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
    working-directory: ./dist
    vercel-args: '--prod'
```

#### Using AWS S3 + CloudFront

```yaml
- name: Deploy to AWS
  run: |
    export S3_BUCKET=${{ secrets.S3_BUCKET }}
    export CLOUDFRONT_DISTRIBUTION_ID=${{ secrets.CLOUDFRONT_DISTRIBUTION_ID }}
    ./scripts/deploy-aws.sh
  env:
    AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
    AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
    AWS_DEFAULT_REGION: ${{ secrets.AWS_REGION }}
```

### Adjusting Health Check Frequency

Edit `health-check.yml`:

```yaml
on:
  schedule:
    - cron: '*/5 * * * *'   # Every 5 minutes
    - cron: '0 * * * *'     # Every hour
    - cron: '0 0 * * *'     # Daily at midnight
```

## Monitoring and Debugging

### View Workflow Runs

1. Go to repository → Actions
2. Select workflow from left sidebar
3. Click on specific run to view details

### Download Artifacts

1. Open workflow run
2. Scroll to "Artifacts" section
3. Click artifact name to download

### View Logs

1. Open workflow run
2. Click on job name
3. Expand step to view logs
4. Use search to find specific messages

### Debug Mode

Enable debug logging:

1. Go to Settings → Secrets
2. Add: `ACTIONS_RUNNER_DEBUG` = `true`
3. Add: `ACTIONS_STEP_DEBUG` = `true`

### Re-run Failed Jobs

1. Open failed workflow run
2. Click "Re-run jobs" → "Re-run failed jobs"

## Best Practices

### Branch Protection

Configure branch protection for `main`:
1. Require pull request reviews
2. Require status checks to pass
3. Require branches to be up to date

### Deployment Gates

For production deployments:
1. Enable environment protection rules
2. Add required reviewers
3. Add deployment delay (optional)

### Artifact Management

- Build artifacts retained for 30 days
- Tag production deployments for easy rollback
- Store critical artifacts in S3 for long-term retention

### Security

- Never commit secrets to repository
- Use GitHub Secrets for sensitive data
- Rotate credentials regularly
- Use OIDC for AWS authentication (recommended)

## Troubleshooting

### Build Failures

**Problem:** Docker build fails
```
Solution: Check Docker image availability
- Verify base image exists
- Check network connectivity
- Review Dockerfile syntax
```

**Problem:** Emscripten compilation fails
```
Solution: 
- Check Emscripten version compatibility
- Verify GL4ES path if enabled
- Review compilation errors in logs
```

### Deployment Failures

**Problem:** S3 upload fails
```
Solution:
- Verify AWS credentials
- Check S3 bucket permissions
- Verify bucket exists in correct region
```

**Problem:** CloudFront invalidation fails
```
Solution:
- Verify distribution ID
- Check CloudFront permissions
- Ensure distribution is deployed
```

### Health Check Failures

**Problem:** Site unreachable
```
Solution:
- Check DNS configuration
- Verify deployment completed
- Check CDN status
```

**Problem:** Incorrect MIME type
```
Solution:
- Review hosting provider configuration
- Check headers in deployment config
- Verify .wasm files deployed correctly
```

## Performance Optimization

### Cache Strategy

Workflow uses build caching:
- Docker layer caching
- NPM package caching
- Build output caching

### Parallel Jobs

Jobs run in parallel when possible:
- Build and test run sequentially
- Staging and production deploy independently

### Artifact Size

Reduce artifact size:
- Exclude source maps from production
- Use compressed assets only
- Clean build directories

## Support

For issues or questions:
1. Check workflow logs first
2. Review troubleshooting section
3. Open issue with logs attached
4. Tag with `ci/cd` label

## References

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Emscripten Documentation](https://emscripten.org/docs/)
- [AWS CloudFormation](https://docs.aws.amazon.com/cloudformation/)
