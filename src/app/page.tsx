import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signOutAction } from '@/app/auth/actions';
import { getSupabasePublicEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const { isConfigured } = getSupabasePublicEnv();

  if (!isConfigured) {
    return (
      <section className="space-y-4">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Fee Reminder Register</h1>
          <p className="text-mute mt-1 text-sm">
            See who hasn&apos;t paid and send a polite WhatsApp reminder.
          </p>
        </header>

        <div className="card p-4 space-y-2">
          <p className="font-semibold text-due">Supabase setup needed</p>
          <p className="text-sm text-mute">
            Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase project
            URL and anon key, and run <code>supabase/schema.sql</code> in the Supabase SQL Editor.
          </p>
          <div className="pt-2 flex gap-2">
            <Link href="/login" className="btn">
              Preview Login
            </Link>
            <Link href="/signup" className="btn btn-primary">
              Preview Sign up
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <section className="space-y-4">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fee Reminder Register</h1>
          <p className="text-mute mt-1 text-sm">Signed in as {user.email}</p>
        </div>
        <form action={signOutAction}>
          <button type="submit" className="btn text-sm">
            Log out
          </button>
        </form>
      </header>

      <div className="card p-4">
        <p className="text-sm text-mute">
          Authentication is active. Students, monthly fee records, and dashboard are coming next.
        </p>
      </div>
    </section>
  );
}
