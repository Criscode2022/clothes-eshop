/**
 * Sent on every answer the Node server gives: pages, `/api`, and files. No other site may frame the shop
 * (clickjacking on sign-in and checkout), browsers must trust the declared content type, and other sites
 * get only the shop's origin as a referrer, never a path such as an order or bank-transfer link.
 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

interface HeaderTarget {
  setHeader(name: string, value: string): unknown;
}

export function securityHeaders(_req: unknown, res: HeaderTarget, next: () => void): void {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(name, value);
  }
  next();
}
