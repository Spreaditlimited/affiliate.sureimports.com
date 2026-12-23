import { redirect } from 'next/navigation';
import { currentAffiliate } from '@/lib/auth/session';
import { DashboardFrame } from './components/DashboardFrame';
import './settings/settings.css';
import './payouts/payouts.css';
import './resources/resources.css';
import './typography.css';
import './dashboard-finish.css';
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const affiliate = await currentAffiliate(); if (!affiliate) redirect('/sign-in');
  return <DashboardFrame affiliate={affiliate}>{children}</DashboardFrame>;
}
