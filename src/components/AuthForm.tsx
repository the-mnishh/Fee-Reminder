'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import type { AuthActionState } from '@/app/auth/actions';
import { authSchema } from '@/lib/validation';

interface AuthFormProps {
  mode: 'login' | 'signup';
  action: (prevState: AuthActionState, formData: FormData) => Promise<AuthActionState>;
  isSupabaseConfigured: boolean;
}

const initialState: AuthActionState = {};

export function AuthForm({ mode, action, isSupabaseConfigured }: AuthFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [clientError, setClientError] = useState<string | null>(null);

  const isLogin = mode === 'login';
  const title = isLogin ? 'Log in to your register' : 'Create tutor account';
  const submitLabel = isLogin
    ? isPending
      ? 'Logging in...'
      : 'Log in'
    : isPending
      ? 'Creating account...'
      : 'Sign up';

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    setClientError(null);
    const formData = new FormData(event.currentTarget);
    const parsed = authSchema.safeParse({
      email: formData.get('email'),
      password: formData.get('password'),
    });

    if (!parsed.success) {
      event.preventDefault();
      setClientError(parsed.error.issues[0]?.message ?? 'Please check your email and password.');
    }
  }

  const displayError = clientError ?? state.error;

  return (
    <section className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Fee Reminder Register</h1>
        <p className="text-mute mt-1 text-sm">{title}</p>
      </header>

      {!isSupabaseConfigured && (
        <div className="card p-4 text-sm space-y-1" role="alert">
          <p className="font-semibold text-due">Supabase keys missing</p>
          <p className="text-mute">
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code> to enable
            authentication.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} action={formAction} className="card p-4 space-y-3" noValidate>
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="tutor@example.com"
            className="input-field"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            placeholder="At least 6 characters"
            className="input-field"
            minLength={6}
            required
          />
        </div>

        {displayError && (
          <p className="text-sm text-due font-medium" role="alert">
            {displayError}
          </p>
        )}

        {state.message && (
          <p className="text-sm text-ok font-medium" role="status">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending || !isSupabaseConfigured}
          className="btn btn-primary w-full"
        >
          {submitLabel}
        </button>
      </form>

      <p className="text-sm text-mute text-center">
        {isLogin ? (
          <>
            New tutor?{' '}
            <Link href="/signup" className="underline text-ok font-medium">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <Link href="/login" className="underline text-ok font-medium">
              Log in
            </Link>
          </>
        )}
      </p>
    </section>
  );
}
