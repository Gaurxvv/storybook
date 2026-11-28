import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { VitragaLogo } from '@/components/brand/Logo';
import { Button } from '@/components/primitives/Button';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

type AuthMode = 'signin' | 'signup' | 'forgot' | 'update_password';

function readStorybookDarkMode(): boolean {
  try {
    const raw = localStorage.getItem('sb-addon-themes-3');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.userHasExplicitlySetTheTheme && parsed?.current) {
        return parsed.current === 'dark';
      }
    }
  } catch {
    // ignore storage errors
  }
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

export function AuthGateway() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isDark, setIsDark] = useState<boolean>(readStorybookDarkMode);
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(() => Boolean(supabase));
  const [mode, setMode] = useState<AuthMode>('signin');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setInitializing(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      if (event === 'PASSWORD_RECOVERY') {
        setMode('update_password');
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (initializing) return;
    const targetPath = session && mode !== 'update_password' ? '/' : '/auth';
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
  }, [initializing, session, mode]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setError(null);
    setNotice(null);
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      } else if (mode === 'signup') {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
          },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setNotice(
            'Account created. Check your email to confirm your address before signing in.',
          );
          setMode('signin');
        }
      } else if (mode === 'forgot') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: window.location.origin,
          },
        );
        if (resetError) throw resetError;
        setNotice('Password reset link sent. Check your inbox.');
      } else if (mode === 'update_password') {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const { error: updateError } = await supabase.auth.updateUser({
          password,
        });
        if (updateError) throw updateError;
        setNotice('Password updated successfully.');
        setMode('signin');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const syncTheme = () => {
      setIsDark(readStorybookDarkMode());
    };
    window.addEventListener('storage', syncTheme);
    media.addEventListener('change', syncTheme);
    const id = window.setInterval(syncTheme, 250);
    return () => {
      window.removeEventListener('storage', syncTheme);
      media.removeEventListener('change', syncTheme);
      window.clearInterval(id);
    };
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <main className="min-h-screen bg-[var(--bg-surface)] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-8">
          <VitragaLogo className="mb-6" />
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">
            Supabase configuration required
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            Add your Supabase project credentials to{' '}
            <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs text-[var(--text-primary)]">
              .env
            </code>{' '}
            and restart the dev server:
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 font-mono text-xs text-[var(--text-primary)]">
{`VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key`}
          </pre>
        </div>
      </main>
    );
  }

  if (initializing) {
    return (
      <main className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center">
        <p className="text-sm text-[var(--text-muted)]">Checking session…</p>
      </main>
    );
  }

  if (session && mode !== 'update_password') {
    if (window.self !== window.top) {
      window.location.replace('/storybook/index.html');
      return null;
    }
    return (
      <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--bg-canvas)] transition-colors duration-300">
        <header className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-canvas)] px-4 transition-colors duration-300">
          <div className="flex items-center gap-2.5">
            <VitragaLogo
              markClassName="size-5"
              textClassName="font-semibold text-sm tracking-tight text-[var(--text-primary)]"
            />
            <span className="text-xs text-[var(--text-muted)]">Storybook</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-[var(--text-secondary)]">
              {session.user.email}
            </span>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        </header>
        <iframe
          ref={iframeRef}
          src="/storybook/index.html"
          title="Vitraga Storybook"
          className="h-full w-full flex-1 border-0"
        />
      </div>
    );
  }

  const headingByMode: Record<AuthMode, string> = {
    signin: 'Sign in to Vitraga Storybook',
    signup: 'Create your Vitraga account',
    forgot: 'Reset your password',
    update_password: 'Set a new password',
  };

  return (
    <main className="min-h-screen bg-[var(--bg-surface)] flex items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-7 shadow-xs">
        <VitragaLogo className="mb-6" />

        <h1 className="text-lg font-semibold text-[var(--text-primary)]">
          {headingByMode[mode]}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Access the Vitraga component library and documentation.
        </p>

        {(mode === 'signin' || mode === 'signup') && (
          <div className="mt-5 grid grid-cols-2 rounded-lg bg-[var(--bg-subtle)] p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`rounded-md py-1.5 transition-colors cursor-pointer ${
                mode === 'signin'
                  ? 'bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-2xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`rounded-md py-1.5 transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-2xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Sign up
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700"
          >
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode !== 'update_password' && (
            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-[var(--text-primary)] mb-1.5"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@vitraga.com"
                className="w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-2 focus:outline-offset-1 focus:outline-[var(--focus-ring)]"
              />
            </div>
          )}

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[var(--text-primary)]"
                >
                  {mode === 'update_password' ? 'New password' : 'Password'}
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                autoComplete={
                  mode === 'signin' ? 'current-password' : 'new-password'
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-2 focus:outline-offset-1 focus:outline-[var(--focus-ring)]"
              />
            </div>
          )}

          {(mode === 'signup' || mode === 'update_password') && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="block text-xs font-medium text-[var(--text-primary)] mb-1.5"
              >
                Confirm password
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-2 focus:outline-offset-1 focus:outline-[var(--focus-ring)]"
              />
            </div>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full"
          >
            {submitting
              ? 'Please wait…'
              : mode === 'signin'
                ? 'Sign in'
                : mode === 'signup'
                  ? 'Create account'
                  : mode === 'forgot'
                    ? 'Send reset link'
                    : 'Update password'}
          </Button>
        </form>

        {(mode === 'forgot' || mode === 'update_password') && (
          <button
            type="button"
            onClick={() => switchMode('signin')}
            className="mt-4 w-full text-center text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Back to sign in
          </button>
        )}
      </div>
    </main>
  );
}
