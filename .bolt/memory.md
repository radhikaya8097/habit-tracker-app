# Project memory

## Product intent & audience

- Habit tracker app for Hinglish-speaking user: daily habits like "Paani Piyo" (drink water), "Padhai" (study), Exercise.
- Core loop: add habit (name, icon, color), tick daily, delete, with persistence via connected database.
- Multi-user: email/password auth with name, login/sign-up pages, logout button; habits and ticks scoped per account.
- Demo mode: a "Try Demo (no password)" button opens the app instantly with the three starter habits, no account needed.

## Brand personality & voice

- Colorful, playful, motivational; Hinglish labels and onboarding copy ("New user? Pehle Sign Up karo") welcome in UI.
- Celebratory feedback (banners, streaks with fire icon) to encourage daily completion.

## Visual design & UX direction

- **Premium dark navy theme (current):** dark navy background with subtle blue glow at top, slightly lighter navy cards with soft shadows, white text, softer blue secondary text, bright yellow accent buttons (dark navy text on yellow) and yellow-glow progress bar.
- Custom "navy" color scale defined in Tailwind theme.
- Per-habit colors retained as rich dark variants (deep water-blue, amber, emerald, pink, violet); card tints with its color when ticked.
- Habit cards with lucide-react icon (droplet, book, dumbbell, check) and hover-revealed delete; big tap-friendly tick button; streak counter with flame icon.
- Top progress bar showing today's completion; celebratory banner when all done.
- Auth UI: Login/Sign Up toggle in a dark navy card, yellow tabs/buttons, restyled demo button; logout in header with user's name and initial avatar.
- Demo mode shows a "Demo Mode" banner instead of the user header.
- Mobile-first, modern "top app" polish is the target.
- Built with Vite + React, Tailwind, `@/` path alias (per `.bolt/prompt` global instructions).

## Decisions, constraints & rationale

- Habits stored in database (not local storage); habits table has a user reference column, backfilled for pre-auth rows, so data is per-user.
- Auth: sign-up requires name, email, password (min 6 chars); session persists in browser; credentials/tokens stored securely (never in plaintext memory).
- Demo mode skips the database: demo habits are session-only, not saved; logout returns to login. Rationale: zero-friction trial.
- Quick-add suggestion buttons for the three default habits reduce onboarding friction.
- Dark theme was applied as a colors-only restyle — functionality deliberately untouched; build verified clean.

## Open questions & assumptions

- Daily ticks assumed to reset per calendar day; streaks count consecutive days.
- No week/history views yet; may be a future request.
- Editing existing habits (rename/recolor) not built — only add/tick/delete.
- Pre-auth demo habits don't carry into accounts; user must re-add after sign-up.
- No email verification or password reset flow yet.
- Mid-demo sign-up behavior (carry-over vs. fresh) undecided.
- Light theme not offered; app is dark-only by design.