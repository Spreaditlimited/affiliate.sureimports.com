const scriptPolicy = process.env.NODE_ENV === 'development'
  ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://www.sureimports.com/whatsapp-tracking.js https://accounts.google.com/gsi/client"
  : "script-src 'self' 'unsafe-inline' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://www.sureimports.com/whatsapp-tracking.js https://accounts.google.com/gsi/client";

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: { '/**': ['./certificates/mysql-ca.crt'] },
  poweredByHeader: false,
  // Allow physical-device testing against the development server on this LAN.
  allowedDevOrigins: ['192.168.1.173'],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          {
            key: 'Content-Security-Policy',
            value: `default-src 'self'; ${scriptPolicy}; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; img-src 'self' data: https://res.cloudinary.com https://www.gstatic.com/recaptcha/; font-src 'self'; media-src 'self' https://res.cloudinary.com; connect-src 'self' https://accounts.google.com/gsi/ https://www.google.com/recaptcha/ https://www.sureimports.com/api/marketing/whatsapp-click; frame-src https://www.google.com/recaptcha/ https://accounts.google.com/gsi/; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
