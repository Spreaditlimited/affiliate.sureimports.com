import 'server-only';

function isLocalDevelopment(request: Request) {
  if (process.env.NODE_ENV !== 'development' || process.env.VERCEL === '1') return false;
  const host = request.headers.get('host')?.split(':')[0]?.replace(/^\[|\]$/g, '');
  return ['localhost', '127.0.0.1', '::1'].includes(host ?? '');
}

export async function verifyRecaptcha(token: string | null | undefined, request: Request, expectedAction: string) {
  if (isLocalDevelopment(request)) return true;
  const secret = process.env.GOOGLE_CAPTCHA_SECRET_KEY;
  if (!secret || typeof token !== 'string' || !token.trim() || token.length > 8192) return false;

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5_000),
      cache: 'no-store',
    });
    if (!response.ok) return false;
    const result = await response.json() as { success?: boolean; score?: number; action?: string; hostname?: string };
    const configured = Number(process.env.GOOGLE_CAPTCHA_MIN_SCORE ?? 0.5);
    const threshold = Number.isFinite(configured) && configured >= 0.5 && configured <= 1 ? configured : 0.5;
    const requestHost = (request.headers.get('host') || new URL(request.url).host).toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
    return result.success === true && result.action === expectedAction && typeof result.score === 'number' && Number.isFinite(result.score) && result.score >= threshold && result.score <= 1 && result.hostname?.toLowerCase().replace(/\.$/, '') === requestHost;
  } catch {
    return false;
  }
}
