# Production Deployment Checklist

## Pre-Deployment

### Code Quality
- [ ] All tests passing (`npm test`)
- [ ] No TypeScript errors (`npm run type-check`)
- [ ] No linting errors (`npm run lint`)
- [ ] Code reviewed and approved
- [ ] All PR comments addressed
- [ ] Branch up to date with main

### Build Verification
- [ ] Clean build successful (`npm run build`)
- [ ] Build output size within limits (<50 MB total)
- [ ] Source maps generated (if enabled)
- [ ] Asset compression working (check .gz and .br files)
- [ ] All required files present in dist/

### Testing
- [ ] Unit tests passing (137+ tests)
- [ ] Integration tests passing
- [ ] Browser compatibility tested:
  - [ ] Chrome (latest)
  - [ ] Firefox (latest)
  - [ ] Safari (latest)
  - [ ] Edge (latest)
- [ ] Mobile testing completed:
  - [ ] iOS Safari
  - [ ] Android Chrome
  - [ ] Touch controls working
- [ ] WebAssembly module loading verified
- [ ] WAD file upload/validation working
- [ ] Save game functionality verified
- [ ] Performance benchmarks acceptable (>50 FPS)

### Security
- [ ] Environment variables configured
- [ ] No secrets in code or config files
- [ ] Security headers configured:
  - [ ] Content-Security-Policy
  - [ ] Strict-Transport-Security
  - [ ] X-Content-Type-Options
  - [ ] X-Frame-Options
  - [ ] X-XSS-Protection
  - [ ] Referrer-Policy
  - [ ] Permissions-Policy
- [ ] HTTPS enforced
- [ ] CORS configured properly
- [ ] CSP violations checked in dev tools
- [ ] `npm audit` shows no critical vulnerabilities
- [ ] Dependencies up to date

### Configuration
- [ ] `.env.production` configured
- [ ] Deployment target selected (Netlify/Vercel/AWS/Cloudflare)
- [ ] CDN configuration verified
- [ ] Caching policies configured
- [ ] Error tracking configured (Sentry)
- [ ] Analytics configured (GA4/Plausible)
- [ ] Performance monitoring enabled
- [ ] Domain/DNS configured (if custom domain)
- [ ] SSL certificate configured

### Documentation
- [ ] README updated
- [ ] CHANGELOG updated with new version
- [ ] API documentation current
- [ ] User guide updated
- [ ] Troubleshooting guide updated
- [ ] Deployment notes documented
- [ ] Known issues documented

### Backup
- [ ] Current production backed up
- [ ] Database backup completed (if applicable)
- [ ] Configuration exported
- [ ] Rollback plan documented
- [ ] Previous build artifacts saved

## Deployment

### Platform-Specific Steps

#### Netlify
- [ ] Build command configured: `npm run build`
- [ ] Publish directory: `dist`
- [ ] Node version: 20
- [ ] Environment variables set in dashboard
- [ ] Build plugins enabled
- [ ] Domain configured
- [ ] Deploy preview reviewed
- [ ] Production deploy initiated

#### Vercel
- [ ] Project connected to repository
- [ ] Build settings configured
- [ ] Environment variables set
- [ ] Preview deployment successful
- [ ] Custom domain configured (if applicable)
- [ ] Production deployment initiated

#### Cloudflare Workers
- [ ] Wrangler configured with account_id
- [ ] KV namespaces created
- [ ] Routes configured
- [ ] Secrets set with `wrangler secret put`
- [ ] Staging deployment successful
- [ ] Production publish initiated

#### AWS
- [ ] S3 bucket created and configured
- [ ] CloudFront distribution created
- [ ] IAM permissions configured
- [ ] ACM certificate configured (for HTTPS)
- [ ] Route 53 DNS configured (if applicable)
- [ ] Deployment script tested
- [ ] Upload to S3 completed
- [ ] CloudFront invalidation created

### Monitoring Setup
- [ ] Error tracking verified (Sentry)
- [ ] Analytics verified (GA4/Plausible)
- [ ] Performance monitoring active
- [ ] Uptime monitoring configured
- [ ] Alert notifications configured
- [ ] Logs accessible
- [ ] Dashboard accessible

## Post-Deployment

### Immediate Verification (0-5 minutes)
- [ ] Site loads successfully
- [ ] HTTPS working
- [ ] No console errors
- [ ] WebAssembly module loads
- [ ] Upload functionality works
- [ ] Game starts successfully
- [ ] Save games work
- [ ] All pages accessible
- [ ] Mobile view functional

### Functionality Testing (5-15 minutes)
- [ ] Upload test WAD file
- [ ] Start new game
- [ ] Test controls
- [ ] Test save game
- [ ] Test load game
- [ ] Test settings changes
- [ ] Test fullscreen mode
- [ ] Test audio
- [ ] Test on multiple browsers
- [ ] Test on mobile device

### Performance Verification (15-30 minutes)
- [ ] Page load time acceptable (<3 seconds)
- [ ] WebAssembly load time acceptable (<5 seconds)
- [ ] Frame rate acceptable (>50 FPS)
- [ ] No memory leaks detected
- [ ] Storage usage reasonable
- [ ] Network requests optimized
- [ ] CDN caching working
- [ ] Lighthouse score >80
- [ ] Web Vitals within thresholds:
  - [ ] LCP < 2.5s
  - [ ] FID < 100ms
  - [ ] CLS < 0.1

### Monitoring Checks (30-60 minutes)
- [ ] Error tracking receiving data
- [ ] Analytics receiving data
- [ ] Performance metrics being recorded
- [ ] No critical errors in logs
- [ ] CDN hit rate acceptable (>80%)
- [ ] Server response times good (<200ms)
- [ ] No 404 errors
- [ ] SSL certificate valid

### Security Verification
- [ ] Security headers present (check with securityheaders.com)
- [ ] CSP working without violations
- [ ] HTTPS enforced (HTTP redirects to HTTPS)
- [ ] No mixed content warnings
- [ ] HSTS header present
- [ ] SSL Labs rating A or higher
- [ ] No exposed secrets in source
- [ ] CORS configured correctly

### User Acceptance
- [ ] Stakeholder review completed
- [ ] User testing completed
- [ ] Feedback collected
- [ ] Critical issues addressed
- [ ] Documentation reviewed

## Extended Monitoring (24-48 hours)

### First 24 Hours
- [ ] Monitor error rates
- [ ] Monitor performance metrics
- [ ] Monitor user analytics
- [ ] Check for unusual patterns
- [ ] Review user feedback
- [ ] Monitor server costs
- [ ] Check CDN performance
- [ ] Review security logs

### Day 2
- [ ] Weekly report generated
- [ ] No critical issues
- [ ] Performance stable
- [ ] Error rate acceptable (<1%)
- [ ] User satisfaction positive
- [ ] Documentation complete

## Rollback Procedure

If critical issues are found:

1. **Immediate Actions**
   - [ ] Alert team
   - [ ] Document the issue
   - [ ] Assess severity
   - [ ] Decide on rollback

2. **Execute Rollback**
   - [ ] Follow platform-specific rollback procedure
   - [ ] Verify rollback successful
   - [ ] Notify users (if needed)
   - [ ] Document rollback

3. **Post-Rollback**
   - [ ] Investigate root cause
   - [ ] Create fix
   - [ ] Test fix thoroughly
   - [ ] Plan re-deployment

## Communication

### Before Deployment
- [ ] Team notified of deployment time
- [ ] Stakeholders informed
- [ ] Maintenance window scheduled (if needed)
- [ ] Users notified (if significant changes)

### During Deployment
- [ ] Team available for support
- [ ] Status updates provided
- [ ] Issues communicated immediately

### After Deployment
- [ ] Deployment success announced
- [ ] Release notes published
- [ ] User documentation updated
- [ ] Team debriefing scheduled

## Documentation Updates

- [ ] Version number updated in:
  - [ ] package.json
  - [ ] web/package.json
  - [ ] README.md
  - [ ] CHANGELOG.md
- [ ] Git tag created: `v5.0.0`
- [ ] GitHub release created
- [ ] Release notes published
- [ ] Documentation versioned

## Sign-Off

**Deployed By:** _________________________  
**Date/Time:** _________________________  
**Version:** v5.0.0  
**Environment:** Production  
**Platform:** _________________________  
**Deployment ID:** _________________________  

**Verified By:** _________________________  
**Date/Time:** _________________________  

**Approved By:** _________________________  
**Date/Time:** _________________________  

## Notes

Use this space to document any deployment-specific notes, issues encountered, or deviations from the standard process:

---
---
---

## Rollback Information

**Previous Version:** _________________________  
**Rollback Command:** _________________________  
**Rollback Verified:** [ ] Yes [ ] No  
**Backup Location:** _________________________

---

**Last Updated:** January 2026  
**Version:** 5.0.0  
**Next Review:** Before each deployment
