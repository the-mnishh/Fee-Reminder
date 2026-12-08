import { signUpAction } from '@/app/auth/actions';
import { AuthForm } from '@/components/AuthForm';
import { getSupabasePublicEnv } from '@/lib/supabase/env';

export default function SignupPage() {
  const { isConfigured } = getSupabasePublicEnv();
  return <AuthForm mode="signup" action={signUpAction} isSupabaseConfigured={isConfigured} />;
}
