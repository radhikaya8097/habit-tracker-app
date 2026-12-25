/*
# Add per-user ownership to habits (multi-user with auth)

1. Modified Tables
- `habits`
  - Adds `user_id` (uuid, not null) so each signed-in user sees only their own habits.
2. Data Changes
- Existing 3 habit rows are backfilled to the placeholder uuid 00000000-0000-0000-0000-000000000000
  (kept for reference; sign-in users will manage their own newly created habits).
3. Security
- Enables owner-scoped RLS: signed-in users can only read/update/delete habits they own, and insert only their own.
- Grants remain for anon + authenticated.
*/

ALTER TABLE habits DROP COLUMN IF EXISTS user_id;

ALTER TABLE habits
  ADD COLUMN user_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000';

UPDATE habits SET user_id = '00000000-0000-0000-0000-000000000000'
WHERE user_id IS NULL;

ALTER TABLE habits
  ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE habits ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON habits TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_habits" ON habits;
DROP POLICY IF EXISTS "anon_insert_habits" ON habits;
DROP POLICY IF EXISTS "anon_update_habits" ON habits;
DROP POLICY IF EXISTS "anon_delete_habits" ON habits;

CREATE POLICY "authenticated_select_own_habits" ON habits
FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "authenticated_insert_own_habits" ON habits
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "authenticated_update_own_habits" ON habits
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "authenticated_delete_own_habits" ON habits
FOR DELETE TO authenticated
USING (auth.uid() = user_id);
