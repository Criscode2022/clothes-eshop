import { securityHeaders } from './security-headers';

describe('security headers', () => {
  it('forbids framing, sniffing, and full-path referrers on every answer', () => {
    const sent = new Map<string, string>();
    let passedOn = false;
    securityHeaders({}, { setHeader: (name, value) => sent.set(name, value) }, () => (passedOn = true));
    expect(Object.fromEntries(sent)).toEqual({
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy': "frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    expect(passedOn).toBe(true);
  });
});
