import { useState, useEffect, useCallback } from 'react';
import {
  Droplets,
  BookOpen,
  Dumbbell,
  Check,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Flame,
  Sparkles,
  LogOut,
} from 'lucide-react';
import AuthPage from '@/components/AuthPage';
import { supabase, todayKey, type Habit } from '@/lib/supabase';

const THEMES: Record<
  string,
  { bg: string; ring: string; text: string; btn: string; dot: string }
> = {
  blue: {
    bg: 'bg-gradient-to-br from-sky-950/60 via-blue-950/50 to-cyan-950/60',
    ring: 'ring-sky-500/40',
    text: 'text-sky-300',
    btn: 'bg-sky-400 hover:bg-sky-300 shadow-sky-400/30',
    dot: 'bg-sky-400',
  },
  amber: {
    bg: 'bg-gradient-to-br from-amber-950/60 via-yellow-950/50 to-orange-950/60',
    ring: 'ring-amber-500/40',
    text: 'text-amber-300',
    btn: 'bg-amber-400 hover:bg-amber-300 shadow-amber-400/30',
    dot: 'bg-amber-400',
  },
  emerald: {
    bg: 'bg-gradient-to-br from-emerald-950/60 via-green-950/50 to-teal-950/60',
    ring: 'ring-emerald-500/40',
    text: 'text-emerald-300',
    btn: 'bg-emerald-400 hover:bg-emerald-300 shadow-emerald-400/30',
    dot: 'bg-emerald-400',
  },
  pink: {
    bg: 'bg-gradient-to-br from-pink-950/60 via-rose-950/50 to-fuchsia-950/60',
    ring: 'ring-pink-500/40',
    text: 'text-pink-300',
    btn: 'bg-pink-400 hover:bg-pink-300 shadow-pink-400/30',
    dot: 'bg-pink-400',
  },
  violet: {
    bg: 'bg-gradient-to-br from-violet-950/60 via-purple-950/50 to-indigo-950/60',
    ring: 'ring-violet-500/40',
    text: 'text-violet-300',
    btn: 'bg-violet-400 hover:bg-violet-300 shadow-violet-400/30',
    dot: 'bg-violet-400',
  },
};

const THEME_KEYS = Object.keys(THEMES);

const ICONS: Record<string, typeof Droplets> = {
  droplets: Droplets,
  book: BookOpen,
  dumbbell: Dumbbell,
};

const ICON_KEYS = Object.keys(ICONS);

const SUGGESTIONS = [
  { name: 'Paani Piyo', icon: 'droplets', color: 'blue' },
  { name: 'Padhai', icon: 'book', color: 'amber' },
  { name: 'Exercise', icon: 'dumbbell', color: 'emerald' },
];

function streakOf(dates: string[]): number {
  const set = new Set(dates);
  let streak = 0;
  const d = new Date();
  for (;;) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (set.has(k)) {
      streak += 1;
      d.setDate(d.getDate() - 1);
    } else break;
  }
  return streak;
}

function App() {
  const [authReady, setAuthReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [demo, setDemo] = useState(false);

  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('droplets');
  const [color, setColor] = useState('blue');
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
      if (data.session?.user.user_metadata?.display_name) {
        setUserName(data.session.user.user_metadata.display_name);
      }
      setAuthReady(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session);
      if (session?.user.user_metadata?.display_name) {
        setUserName(session.user.user_metadata.display_name);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const logout = async () => {
    if (demo) {
      setDemo(false);
      setHabits([]);
      return;
    }
    await supabase.auth.signOut();
    setSignedIn(false);
    setHabits([]);
  };

  const load = useCallback(async () => {
    if (demo) {
      setHabits(
        SUGGESTIONS.map((s, i) => ({
          id: `demo-${i}`,
          name: s.name,
          icon: s.icon,
          color: s.color,
          done_dates: [],
          created_at: '',
        })),
      );
      setError(null);
      setLoading(false);
      return;
    }
    const { data, error: err } = await supabase
      .from('habits')
      .select('*')
      .order('created_at', { ascending: true });
    if (err) {
      setError('Could not load habits. Please try again.');
    } else {
      setHabits(data ?? []);
      setError(null);
    }
    setLoading(false);
  }, [demo]);

  useEffect(() => {
    if (signedIn || demo) load();
  }, [signedIn, demo, load]);

  const addHabit = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const { data, error: err } = await supabase
      .from('habits')
      .insert({ name: trimmed, icon, color, done_dates: [] })
      .select();
    if (err) {
      setError('Could not save the habit. Please try again.');
    } else if (data) {
      setHabits((h) => [...h, ...data]);
      setName('');
      setError(null);
    }
  };

  const toggleToday = async (habit: Habit) => {
    const key = todayKey();
    const has = habit.done_dates.includes(key);
    const done = has
      ? habit.done_dates.filter((d) => d !== key)
      : [...habit.done_dates, key];
    setBusyId(habit.id);
    const { error: err } = await supabase
      .from('habits')
      .update({ done_dates: done })
      .eq('id', habit.id);
    if (err) {
      setError('Could not update the habit. Please try again.');
    } else {
      setHabits((h) =>
        h.map((x) => (x.id === habit.id ? { ...x, done_dates: done } : x)),
      );
      setError(null);
    }
    setBusyId(null);
  };

  const deleteHabit = async (habit: Habit) => {
    setBusyId(habit.id);
    const { error: err } = await supabase
      .from('habits')
      .delete()
      .eq('id', habit.id);
    if (err) {
      setError('Could not delete the habit. Please try again.');
    } else {
      setHabits((h) => h.filter((x) => x.id !== habit.id));
      setError(null);
    }
    setBusyId(null);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
      </div>
    );
  }

  if (!signedIn && !demo) {
    return (
      <AuthPage
        onAuthed={() => setSignedIn(true)}
        onDemo={() => setDemo(true)}
      />
    );
  }

  const today = todayKey();
  const doneCount = habits.filter((h) => h.done_dates.includes(today)).length;
  const allDone = habits.length > 0 && doneCount === habits.length;

  return (
    <div className="min-h-screen bg-navy-950 bg-[radial-gradient(ellipse_at_top,rgba(30,64,175,0.35),transparent_60%)]">
      <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-navy-900/80 px-4 py-1.5 shadow-sm ring-1 ring-blue-400/20 mb-4 backdrop-blur">
            <Sparkles className="h-4 w-4 text-yellow-400" />
            <span className="text-sm font-medium text-blue-100/80">
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Habit{' '}
            <span className="bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
              Tracker
            </span>
          </h1>
          <p className="mt-2 text-blue-200/60">
            Paani piyo, padhai karo, exercise karo!
          </p>
        </header>

        <div className="mb-8 rounded-3xl bg-navy-900 p-5 shadow-lg shadow-black/30 ring-1 ring-blue-400/15">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 text-lg font-bold text-navy-950 shadow-lg shadow-yellow-500/20">
                {demo ? 'D' : userName ? userName.charAt(0).toUpperCase() : 'H'}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  {demo ? 'Demo Mode' : userName || 'Welcome'}
                </p>
                <p className="text-xs text-blue-200/50">
                  {demo ? 'Changes not saved — sign up to keep habits' : 'Signed in'}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-800 px-4 py-2 text-sm font-semibold text-blue-200 ring-1 ring-blue-400/20 transition hover:bg-red-500/10 hover:text-red-300 hover:ring-red-400/30 active:scale-95"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        <div className="mb-8 rounded-3xl bg-navy-900 p-5 shadow-lg shadow-black/30 ring-1 ring-blue-400/15">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addHabit()}
              placeholder="New habit..."
              className="flex-1 rounded-xl border border-blue-400/20 bg-navy-800 px-4 py-2.5 text-white placeholder:text-blue-200/40 focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-transparent"
            />
            <button
              onClick={addHabit}
              disabled={!name.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-300 to-amber-400 px-5 py-2.5 font-bold text-navy-950 shadow-md shadow-yellow-500/25 transition hover:from-yellow-200 hover:to-amber-300 hover:shadow-lg hover:shadow-yellow-500/30 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="h-5 w-5" strokeWidth={2.5} />
              Add
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {ICON_KEYS.map((k) => {
              const Icon = ICONS[k];
              return (
                <button
                  key={k}
                  onClick={() => setIcon(k)}
                  className={`rounded-xl p-2 ring-1 transition active:scale-90 ${
                    icon === k
                      ? 'bg-yellow-400 text-navy-950 ring-yellow-400'
                      : 'bg-navy-800 text-blue-200/60 ring-blue-400/20 hover:bg-navy-700 hover:text-blue-100'
                  }`}
                  aria-label={`Icon ${k}`}
                >
                  <Icon className="h-5 w-5" />
                </button>
              );
            })}
            <span className="mx-1 h-5 w-px bg-blue-400/20" />
            {THEME_KEYS.map((k) => (
              <button
                key={k}
                onClick={() => setColor(k)}
                className={`h-7 w-7 rounded-full ${THEMES[k].dot} ring-2 transition active:scale-90 ${
                  color === k
                    ? 'ring-yellow-400 scale-110'
                    : 'ring-transparent hover:ring-blue-300/40'
                }`}
                aria-label={`Color ${k}`}
              />
            ))}
          </div>

          {!loading && habits.length === 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-sm text-blue-200/50 self-center">Try:</span>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.name}
                  onClick={() => {
                    setName(s.name);
                    setIcon(s.icon);
                    setColor(s.color);
                  }}
                  className="rounded-full bg-navy-800 px-3 py-1 text-sm text-blue-100 ring-1 ring-blue-400/20 hover:bg-navy-700 transition"
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mb-8 rounded-3xl bg-navy-900 p-6 text-center shadow-lg shadow-black/30 ring-1 ring-blue-400/15">
          <div className="flex items-center justify-center gap-3">
            {allDone ? (
              <Flame className="h-8 w-8 text-yellow-400 animate-pulse" />
            ) : (
              <Flame className="h-8 w-8 text-yellow-400/60" />
            )}
            <span className="text-3xl font-extrabold text-white">
              {doneCount}/{habits.length}
            </span>
            <span className="text-sm font-medium text-blue-200/60">done today</span>
          </div>
          <div className="mt-4 h-3 w-full rounded-full bg-navy-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 shadow-[0_0_12px_rgba(250,204,21,0.5)] transition-all duration-500"
              style={{ width: `${(doneCount / habits.length) * 100}%` }}
            />
          </div>
          {allDone && (
            <p className="mt-3 text-sm font-semibold text-yellow-300">
              Shabaash! All habits done today!
            </p>
          )}
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-400/30">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-blue-200/50">
            <Loader2 className="h-5 w-5 animate-spin text-yellow-400" />
            Loading habits...
          </div>
        ) : habits.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-blue-400/20 py-14 text-center">
            <p className="mb-3 text-4xl">🎯</p>
            <p className="font-semibold text-blue-100">No habits yet</p>
            <p className="mt-1 text-sm text-blue-200/50">
              Add your first habit above to get started!
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {habits.map((habit) => {
              const theme = THEMES[habit.color] ?? THEMES.blue;
              const Icon = ICONS[habit.icon] ?? Check;
              const done = habit.done_dates.includes(today);
              const streak = streakOf(habit.done_dates);
              const busy = busyId === habit.id;
              return (
                <li
                  key={habit.id}
                  className={`group flex items-center gap-4 rounded-3xl p-5 shadow-lg shadow-black/20 ring-1 backdrop-blur transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 ${theme.bg} ${theme.ring} ${done ? 'ring-2' : ''}`}
                >
                  <button
                    onClick={() => toggleToday(habit)}
                    disabled={busy}
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-md transition-all active:scale-90 disabled:opacity-60 ${
                      done
                        ? `${theme.btn} text-navy-950`
                        : 'bg-navy-800/80 text-blue-200/50 hover:text-blue-100 ring-1 ring-blue-400/20'
                    }`}
                    aria-label={done ? 'Mark as not done' : 'Mark as done'}
                  >
                    {busy ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : done ? (
                      <Check className="h-6 w-6" strokeWidth={3} />
                    ) : (
                      <Icon className="h-6 w-6" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-lg font-bold ${done ? 'line-through opacity-60' : ''} ${theme.text}`}
                    >
                      {habit.name}
                    </p>
                    {streak > 0 && (
                      <p className="flex items-center gap-1 text-sm font-medium text-orange-400">
                        <Flame className="h-3.5 w-3.5" />
                        {streak} day{streak > 1 ? 's' : ''} streak
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => deleteHabit(habit)}
                    disabled={busy}
                    className="rounded-xl p-2.5 text-blue-200/40 opacity-0 transition hover:bg-red-500/10 hover:text-red-400 focus:opacity-100 group-hover:opacity-100 active:scale-90 disabled:opacity-40"
                    aria-label={`Delete ${habit.name}`}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
