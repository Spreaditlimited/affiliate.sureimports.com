import { NextResponse } from 'next/server';
import { currentAffiliate } from '@/lib/auth/session';
import { getDashboardNotifications } from '@/lib/dashboard/overview';

export async function GET() {
  const affiliate = await currentAffiliate();
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!affiliate) return NextResponse.json({ message: 'Please sign in again.' }, { status: 401, headers });
  return NextResponse.json({ items: await getDashboardNotifications(affiliate.id) }, { headers });
}
