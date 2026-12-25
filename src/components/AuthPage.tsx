import { useState } from 'react';
import {
  Droplets,
  BookOpen,
  Dumbbell,
  Loader2,
  AlertCircle,
  LogIn,
  UserPlus,
  Play,
  Mail,
  Lock,
  User as UserIcon,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Props {
  onAuthed: () => void;
  onDemo: () => void;
}

export default function AuthPage({ onAuthed, onDemo }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setBusy(true);
    const trimmedEmail = email.trim();
    if (mode === 'signup') {
      const { error: err } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: { data: { display_name: name.trim() || trimmedEmail.split('@')[0] } },
      });
      if (err) {
        setError(
          err.message === 'User already registered'
            ? 'This email already has an account. Try logging in.'
            : err.message,
        );
        setBusy(false);
        return;
      }
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      if (err) {
        setError(
          err.message === 'Invalid login credentials'
            ? 'Wrong email or password. Please try again.'
            : err.message,
        );
        setBusy(false);
        return;
      }
    }
    setBusy(false);
    onAuthed();
  };

  const switchMode = (m: 'login' | 'signup') => {
    setMode(m);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-navy-950 bg-[radial-gradient(ellipse_at_top,rgba(30,64,175,0.35),transparent_60%)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center gap-3 mb-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300 ring-1 ring-sky-400/30 shadow-lg shadow-sky-500/10">
              <Droplets className="h-6 w-6" />
            </span>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30 shadow-lg shadow-amber-500/10">
              <BookOpen className="h-6 w-6" />
            </span>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30 shadow-lg shadow-emerald-500/10">
              <Dumbbell className="h-6 w-6" />
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white">
            Habit{' '}
            <span className="bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
              Tracker
            </span>
          </h1>
          <p className="mt-2 text-blue-200/60">
            {mode === 'login'
              ? 'Welcome back! Log in to continue.'
              : 'Create an account to start your habits.'}
          </p>
        </div>

        <div className="rounded-3xl bg-navy-900 p-6 shadow-2xl shadow-black/40 ring-1 ring-blue-400/15 sm:p-8">
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-navy-800 p-1.5 ring-1 ring-blue-400/10">
            <button
              onClick={() => switchMode('login')}
              className={`rounded-xl py-2 text-sm font-semibold transition ${
                mode === 'login'
                  ? 'bg-yellow-400 text-navy-950 shadow-md shadow-yellow-500/25'
                  : 'text-blue-200/60 hover:text-blue-100'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => switchMode('signup')}
              className={`rounded-xl py-2 text-sm font-semibold transition ${
                mode === 'signup'
                  ? 'bg-yellow-400 text-navy-950 shadow-md shadow-yellow-500/25'
                  : 'text-blue-200/60 hover:text-blue-100'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="space-y-4"
          >
            {mode === 'signup' && (
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/40" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full rounded-xl border border-blue-400/20 bg-navy-800 py-3 pl-11 pr-4 text-white placeholder:text-blue-200/40 focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-transparent"
                />
              </div>
            )}
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/40" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                autoComplete="email"
                className="w-full rounded-xl border border-blue-400/20 bg-navy-800 py-3 pl-11 pr-4 text-white placeholder:text-blue-200/40 focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/40" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full rounded-xl border border-blue-400/20 bg-navy-800 py-3 pl-11 pr-4 text-white placeholder:text-blue-200/40 focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-400/30">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-300 to-amber-400 px-5 py-3 font-bold text-navy-950 shadow-md shadow-yellow-500/25 transition hover:from-yellow-200 hover:to-amber-300 hover:shadow-lg hover:shadow-yellow-500/30 active:scale-[0.98] disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : mode === 'login' ? (
                <LogIn className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
              {mode === 'login' ? 'Login' : 'Create Account'}
            </button>
          </form>

          {mode === 'login' && (
            <p className="mt-4 text-center text-sm text-blue-200/60">
              New user?{' '}
              <button
                onClick={() => switchMode('signup')}
                className="font-semibold text-yellow-400 hover:text-yellow-300 hover:underline"
              >
                Pehle Sign Up karo
              </button>
            </p>
          )}

          <div className="mt-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-blue-400/15" />
            <span className="text-xs font-medium uppercase tracking-wide text-blue-200/40">
              or
            </span>
            <span className="h-px flex-1 bg-blue-400/15" />
          </div>

          <button
            onClick={onDemo}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-navy-800 px-5 py-3 font-semibold text-blue-100 ring-1 ring-blue-400/20 transition hover:bg-navy-700 hover:ring-blue-400/40 active:scale-[0.98]"
          >
            <Play className="h-4 w-4 text-yellow-400" />
            Try Demo (no password)
          </button>
        </div>
      </div>
    </div>
  );
}
