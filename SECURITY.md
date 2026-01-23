# Security Policy

## Supported Versions

We actively support the following versions with security updates:

| Version | Supported          |
| ------- | ------------------ |
| 5.x     | :white_check_mark: |
| 4.x     | :white_check_mark: |
| 3.x     | :x:                |
| < 3.0   | :x:                |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability, please follow these steps:

### How to Report

1. **Do NOT** open a public GitHub issue for security vulnerabilities
2. Email security reports to: security@example.com (replace with actual email)
3. Include detailed information:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if available)

### What to Expect

- **Acknowledgment**: Within 48 hours of your report
- **Assessment**: Initial assessment within 5 business days
- **Updates**: Regular updates on progress
- **Resolution**: Fix deployed within 30 days for critical issues
- **Credit**: Recognition in security advisories (if desired)

### Security Best Practices

For users deploying Dwasm:

1. **Always use HTTPS** in production
2. **Enable security headers** (CSP, HSTS, X-Frame-Options)
3. **Keep dependencies updated** (`npm audit`)
4. **Use environment variables** for sensitive configuration
5. **Enable error tracking** with proper filtering
6. **Regular backups** of user data
7. **Monitor security advisories** for dependencies

### Known Security Considerations

**Browser Storage:**
- All data stored in browser's IndexedDB
- Data persists until manually cleared
- No server-side storage of user data

**Content Security Policy:**
- Requires 'unsafe-eval' for WebAssembly
- Requires 'wasm-unsafe-eval' for WASM compilation
- All other restrictions enforced

**Third-Party Dependencies:**
- Regularly audited with `npm audit`
- Dependencies kept up to date
- Minimal dependency footprint

### Security Headers

The platform implements the following security headers:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests

Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

X-Content-Type-Options: nosniff

X-Frame-Options: DENY

X-XSS-Protection: 1; mode=block

Referrer-Policy: strict-origin-when-cross-origin

Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()
```

### Responsible Disclosure

We follow the principle of responsible disclosure:

1. **Report received**: Security team notified
2. **Investigation**: Vulnerability verified and assessed
3. **Fix developed**: Patch created and tested
4. **Deployment**: Fix deployed to production
5. **Disclosure**: Public advisory after fix deployed
6. **Recognition**: Reporter credited (if desired)

### Hall of Fame

We recognize security researchers who help improve Dwasm's security:

- [Your name could be here!]

### Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [WebAssembly Security](https://webassembly.org/docs/security/)
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)

### Contact

- **Security Email**: security@example.com
- **PGP Key**: [Link to PGP key]
- **GitHub**: https://github.com/ArseniyKotov/Dwasm/security/advisories

---

**Last Updated**: January 2026  
**Next Review**: July 2026
