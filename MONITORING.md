# Monitoring and Alerting Configuration

## Overview

This document describes the monitoring and alerting setup for the Dwasm platform in production.

## Monitoring Stack

### 1. Error Tracking - Sentry

**Purpose:** Track JavaScript errors, exceptions, and crashes

**Configuration:**
```javascript
// web/src/services/errorTracking.ts
Sentry.init({
  dsn: process.env.VITE_SENTRY_DSN,
  environment: 'production',
  sampleRate: 1.0,
  tracesSampleRate: 0.1,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});
```

**Metrics to Monitor:**
- Error rate (errors per minute)
- Affected users
- Error types and frequency
- Browser/platform distribution
- Performance issues

**Alert Thresholds:**
- **Critical**: Error rate > 10/min OR affecting >100 users
- **Warning**: Error rate > 5/min OR affecting >50 users
- **Info**: New error type detected

### 2. Performance Monitoring

**Purpose:** Track Core Web Vitals and custom performance metrics

**Metrics:**

| Metric | Good | Needs Improvement | Poor | Alert If |
|--------|------|-------------------|------|----------|
| LCP (Largest Contentful Paint) | <2.5s | 2.5-4.0s | >4.0s | >4.0s |
| FID (First Input Delay) | <100ms | 100-300ms | >300ms | >300ms |
| CLS (Cumulative Layout Shift) | <0.1 | 0.1-0.25 | >0.25 | >0.25 |
| TTFB (Time to First Byte) | <800ms | 800-1800ms | >1800ms | >1800ms |
| FCP (First Contentful Paint) | <1.8s | 1.8-3.0s | >3.0s | >3.0s |
| INP (Interaction to Next Paint) | <200ms | 200-500ms | >500ms | >500ms |

**Custom Metrics:**
- WebAssembly load time (target: <5s)
- WAD file validation time (target: <2s)
- Save file operation time (target: <500ms)
- IndexedDB operation time (target: <100ms)

### 3. Analytics - Google Analytics 4 / Plausible

**Purpose:** Track user behavior and engagement

**Key Metrics:**
- Active users (daily/weekly/monthly)
- Session duration
- Bounce rate
- Page views
- WAD uploads (count, success rate)
- Game sessions (count, duration)
- Browser/device distribution
- Geographic distribution

**Goals to Track:**
- WAD upload completed
- Game started
- Game session >5 minutes
- Save game created
- Return user (7+ days)

### 4. Uptime Monitoring

**Services:**
- UptimeRobot (free tier)
- Pingdom
- StatusCake
- CloudFlare's built-in monitoring

**Configuration:**
```yaml
Check Intervals: 5 minutes
Timeout: 30 seconds
Monitored URLs:
  - https://dwasm.example.com/ (200 OK)
  - https://dwasm.example.com/prboom.wasm (200 OK)
  
Alert Contacts:
  - Email: ops@example.com
  - Slack: #alerts
  - SMS: +1-XXX-XXX-XXXX (for critical only)
```

**Alert Conditions:**
- Site down (non-200 response)
- Response time > 5 seconds
- SSL certificate expiring (<30 days)

### 5. CDN Monitoring

#### Netlify
**Metrics:**
- Bandwidth usage
- Request count
- Cache hit ratio
- Build time
- Deploy success rate

**Thresholds:**
- Bandwidth: Alert if >80% of limit
- Cache hit ratio: Alert if <70%
- Build time: Alert if >10 minutes

#### Cloudflare
**Metrics:**
- Requests per second
- Bandwidth
- Cache ratio
- Status codes (200, 404, 500)
- Threat score

**Dashboard:** Cloudflare Analytics
**API:** Available for custom monitoring

#### AWS CloudFront
**Metrics (CloudWatch):**
- Requests
- BytesDownloaded
- BytesUploaded
- 4xxErrorRate
- 5xxErrorRate
- TotalErrorRate

**Alarms:**
```yaml
4xxErrorRate:
  threshold: > 5%
  period: 5 minutes
  evaluation_periods: 2

5xxErrorRate:
  threshold: > 1%
  period: 5 minutes
  evaluation_periods: 2
```

### 6. Storage Monitoring

**IndexedDB Usage:**
```javascript
// Monitor storage quota
navigator.storage.estimate().then(estimate => {
  const usage = (estimate.usage / estimate.quota * 100).toFixed(2);
  if (usage > 80) {
    console.warn('Storage usage high:', usage + '%');
    // Send to monitoring service
  }
});
```

**Metrics:**
- Storage used (MB)
- Storage quota (MB)
- Number of WAD files
- Number of save files
- Storage errors

**Alerts:**
- Storage usage >80%
- QuotaExceededError rate >1%

## Alert Configuration

### Alert Levels

**🔴 Critical (P1)**
- Site completely down
- Error rate >10/min affecting >100 users
- Major security vulnerability
- Data loss detected

**Response:** Immediate (within 15 minutes)
**Notification:** Phone, SMS, Email, Slack

**🟠 High (P2)**
- Performance degradation (Web Vitals poor)
- Error rate >5/min affecting >50 users
- CDN issues
- Elevated 5xx errors

**Response:** Within 1 hour
**Notification:** Email, Slack

**🟡 Medium (P3)**
- New error type detected
- Cache hit ratio degraded
- Build time increased
- Non-critical feature broken

**Response:** Within 4 hours
**Notification:** Email, Slack

**🟢 Low (P4)**
- Minor UI issues
- Deprecated API warnings
- Low impact bugs

**Response:** Next business day
**Notification:** Email

### Alert Channels

**Slack Integration:**
```yaml
Channel: #dwasm-alerts
Format: |
  🚨 [${severity}] ${alert_name}
  
  Description: ${description}
  Affected: ${affected_users} users
  Time: ${timestamp}
  
  Dashboard: ${dashboard_link}
  Runbook: ${runbook_link}
```

**Email Template:**
```
Subject: [${severity}] Dwasm Alert: ${alert_name}

Alert Details:
- Name: ${alert_name}
- Severity: ${severity}
- Time: ${timestamp}
- Environment: ${environment}

Description:
${description}

Impact:
- Affected Users: ${affected_users}
- Error Rate: ${error_rate}
- Duration: ${duration}

Actions:
1. Review dashboard: ${dashboard_link}
2. Check logs: ${logs_link}
3. Follow runbook: ${runbook_link}

Auto-resolved: ${auto_resolve}
```

## Dashboards

### 1. Operations Dashboard

**Panels:**
- Site status (up/down)
- Request rate (req/s)
- Error rate (errors/min)
- Response time (p50, p95, p99)
- CDN cache hit ratio
- Active users (current)

**Refresh:** Real-time (30s)

### 2. Performance Dashboard

**Panels:**
- Core Web Vitals (LCP, FID, CLS)
- Page load time trends
- WebAssembly load time
- Resource loading waterfall
- Performance score (Lighthouse)
- Browser performance comparison

**Refresh:** 5 minutes

### 3. Error Dashboard

**Panels:**
- Error count by type
- Error rate over time
- Most common errors (top 10)
- Affected users
- Error by browser/platform
- Error resolution status

**Refresh:** 1 minute

### 4. User Analytics Dashboard

**Panels:**
- Active users (daily/weekly/monthly)
- Session duration distribution
- WAD upload stats
- Game session stats
- User retention cohorts
- Geographic distribution
- Device/browser breakdown

**Refresh:** 1 hour

### 5. Infrastructure Dashboard

**Panels:**
- Bandwidth usage
- Storage usage
- CDN statistics
- Build metrics
- Deployment history
- Cost tracking

**Refresh:** 15 minutes

## Incident Response

### On-Call Rotation

```yaml
Primary: DevOps Engineer
Secondary: Backend Developer
Escalation: Engineering Manager

Schedule:
  - Week 1: Engineer A (Primary), Engineer B (Secondary)
  - Week 2: Engineer B (Primary), Engineer C (Secondary)
  - Week 3: Engineer C (Primary), Engineer A (Secondary)
  ...

Coverage: 24/7
Response Time SLA:
  - P1 (Critical): 15 minutes
  - P2 (High): 1 hour
  - P3 (Medium): 4 hours
  - P4 (Low): Next business day
```

### Incident Procedure

1. **Alert Received**
   - Acknowledge alert
   - Assess severity
   - Check dashboard

2. **Investigation**
   - Review logs
   - Check recent deployments
   - Identify root cause

3. **Response**
   - Follow runbook
   - Implement fix or workaround
   - Document actions

4. **Resolution**
   - Verify fix
   - Monitor for recurrence
   - Close incident

5. **Post-Mortem**
   - Document timeline
   - Identify root cause
   - Create action items
   - Update runbooks

## Runbooks

### Runbook: Site Down

**Symptoms:** Site returns 5xx or times out

**Steps:**
1. Check status page
2. Verify DNS resolution: `dig dwasm.example.com`
3. Check CDN status (Netlify/Cloudflare dashboard)
4. Check origin server
5. Review recent deployments
6. Rollback if recent deploy caused issue
7. Check error logs
8. Contact CDN support if needed

**Escalation:** If unresolved in 30 minutes

### Runbook: High Error Rate

**Symptoms:** Error rate >5/min

**Steps:**
1. Check Sentry dashboard
2. Identify error types
3. Check if new deployment related
4. Review browser/platform distribution
5. Check for API failures
6. Rollback if deployment caused issue
7. Hotfix if specific bug identified
8. Monitor error rate after fix

### Runbook: Poor Performance

**Symptoms:** Web Vitals degraded

**Steps:**
1. Check Performance dashboard
2. Identify bottleneck (network/CPU/memory)
3. Check CDN cache hit ratio
4. Review recent code changes
5. Check for memory leaks
6. Profile with Chrome DevTools
7. Optimize as needed
8. Deploy fix

### Runbook: Storage Issues

**Symptoms:** QuotaExceededError

**Steps:**
1. Check storage usage metrics
2. Identify users affected
3. Review storage limits
4. Clear old/orphaned data
5. Optimize storage usage
6. Update storage limits if needed
7. Communicate with users

## Logs

### Log Aggregation

**Options:**
- Cloudflare Logs (for Cloudflare Workers)
- Netlify Functions logs
- AWS CloudWatch (for AWS deployments)
- Custom log aggregation (Logstash, Fluentd)

### Log Retention

- **Real-time logs:** 24 hours
- **Detailed logs:** 30 days
- **Aggregated logs:** 90 days
- **Compliance logs:** 1 year

### Log Analysis

**Tools:**
- Cloudflare Analytics
- AWS CloudWatch Insights
- Netlify Analytics
- Custom analysis with ELK stack

## Cost Monitoring

**Track:**
- CDN bandwidth costs
- Storage costs
- Monitoring service costs
- Third-party service costs

**Budget Alerts:**
- Warning at 80% of budget
- Critical at 95% of budget

**Monthly Review:**
- Cost per user
- Cost optimization opportunities
- ROI analysis

## Continuous Improvement

**Monthly Reviews:**
- [ ] Review alert accuracy (false positives)
- [ ] Update thresholds based on trends
- [ ] Review incident response times
- [ ] Update runbooks
- [ ] Optimize monitoring costs

**Quarterly Reviews:**
- [ ] Review monitoring strategy
- [ ] Evaluate new monitoring tools
- [ ] Assess SLA compliance
- [ ] Plan improvements

---

**Last Updated:** January 2026  
**Owner:** DevOps Team  
**Review Schedule:** Monthly  
**Version:** 5.0.0
