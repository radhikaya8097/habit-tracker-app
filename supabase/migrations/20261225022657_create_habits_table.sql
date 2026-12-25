/*
# Create habits table (single-tenant, no auth)

1. New Tables
- `habits`
  - `id` (uuid, primary key, auto-generated)
  - `name` (text, not null) — habit name, e.g. "Paani Piyo" (drink water)
  - `icon` (text, not null) — icon name used by the app, e.g. "droplets"
  - `color` (text, not null) — color theme key for the card, e.g. "blue"
  - `done_dates` (jsonb, not null, default '[]') — array of ISO dates (YYYY-MM-DD) the habit was completed
  - `created_at` (timestamp, defaults to now)
2. Security
- Enable RLS on `habits`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` + `authenticated` so the Data API can reach the table.
- Allow anon + authenticated CRUD because this is a single-tenant, no-sign-in app with intentionally shared data.
*/

CREATE TABLE IF NOT EXISTS habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon text NOT NULL DEFAULT 'check',
  color text NOT NULL DEFAULT 'blue',
  done_dates jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE habits ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON habits TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_habits" ON habits;
CREATE POLICY "anon_select_habits" ON habits
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_habits" ON habits;
CREATE POLICY "anon_insert_habits" ON habits
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_habits" ON habits;
CREATE POLICY "anon_update_habits" ON habits
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_habits" ON habits;
CREATE POLICY "anon_delete_habits" ON habits
FOR DELETE TO anon, authenticated USING (true);
