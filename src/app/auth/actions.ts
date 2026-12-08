'use server';

import { redirect } from 'next/navigation';
import { getSupabasePublicEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { authSchema } from '@/lib/validation';

export interface AuthActionState {
  error?: string;
  message?: string;
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!getSupabasePublicEnv().isConfigured) {
    return { error: 'Supabase is not configured yet. Add keys to .env.local first.' };
  }

  const parsed = authSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid login details.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect('/');
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!getSupabasePublicEnv().isConfigured) {
    return { error: 'Supabase is not configured yet. Add keys to .env.local first.' };
  }

  const parsed = authSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid sign up details.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  if (data.user && !data.session) {
    return {
      message:
        'Account created. Please check your email inbox to confirm your address, then log in.',
    };
  }

  redirect('/');
}

export async function signOutAction(): Promise<void> {
  if (!getSupabasePublicEnv().isConfigured) {
    redirect('/login');
  }
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
