import type { Metadata } from 'next';
import AuthFrame from '@/components/auth-ui/AuthFrame';
import { SignInForm } from '../components/AuthForms';
export const metadata: Metadata = { title: 'Sign in | Sure Imports Affiliate' };
export default function Page(){return <AuthFrame><SignInForm /></AuthFrame>;}
