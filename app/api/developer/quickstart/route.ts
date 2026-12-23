import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.redirect('https://partner.sureimports.com/docs', {
    status: 307,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
