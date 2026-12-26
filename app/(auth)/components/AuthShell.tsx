import AuthFrame from '@/components/auth-ui/AuthFrame';
import AuthHeading from '@/components/auth-ui/AuthHeading';
import styles from '@/components/auth-ui/AuthUI.module.css';
export function AuthShell({title,description,children}:{eyebrow:string;title:string;description:string;children:React.ReactNode}){return <AuthFrame>{title ? <AuthHeading title={title} description={description}/> : null}{children}<p className={styles.legal}>Protected by reCAPTCHA. Google’s <a href="https://policies.google.com/privacy">Privacy Policy</a> and <a href="https://policies.google.com/terms">Terms of Service</a> apply.</p></AuthFrame>;}
