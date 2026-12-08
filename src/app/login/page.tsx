import { signInAction } from '@/app/auth/actions';
import { AuthForm } from '@/components/AuthForm';
import { getSupabasePublicEnv } from '@/lib/supabase/env';

export default function LoginPage() {
  const { isConfigured } = getSupabasePublicEnv();
  return <AuthForm mode="login" action={signInAction} isSupabaseConfigured={isConfigured} />;
}
