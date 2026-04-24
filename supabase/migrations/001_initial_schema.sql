-- ============================================================
-- FCU Student Records – Initial Schema
-- ============================================================

-- ── Enums ────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('admissions', 'finance', 'audit');
CREATE TYPE enrollment_status AS ENUM ('enrolled', 'dropped', 'graduated', 'on_leave');
CREATE TYPE fee_status AS ENUM ('unpaid', 'paid', 'overdue', 'waived');

-- ── Profiles (one per auth.users row) ────────────────────────
CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        user_role NOT NULL,
  full_name   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Students ─────────────────────────────────────────────────
CREATE TABLE students (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id        TEXT UNIQUE NOT NULL,
  first_name        TEXT NOT NULL,
  last_name         TEXT NOT NULL,
  email             TEXT UNIQUE NOT NULL,
  program           TEXT NOT NULL,
  year_level        INTEGER NOT NULL CHECK (year_level BETWEEN 1 AND 6),
  enrollment_status enrollment_status NOT NULL DEFAULT 'enrolled',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- keep updated_at current automatically
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Fees ─────────────────────────────────────────────────────
CREATE TABLE fees (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  amount     NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  fee_type   TEXT NOT NULL,
  due_date   DATE NOT NULL,
  paid_date  DATE,
  status     fee_status NOT NULL DEFAULT 'unpaid',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Enable RLS on every table ─────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE fees     ENABLE ROW LEVEL SECURITY;

-- ── Helper: fetch the calling user's role ─────────────────────
-- SECURITY DEFINER so it can read profiles even when RLS blocks it.
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS user_role
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$;

-- ── RLS: profiles ─────────────────────────────────────────────
-- Each user can only read their own profile row.
CREATE POLICY "profiles: owner select"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Supabase auth trigger inserts the profile, so no INSERT policy
-- is needed for end-users. Admins use the service-role key.

-- ── RLS: students ─────────────────────────────────────────────
-- admissions – full CRUD
CREATE POLICY "students: admissions select"
  ON students FOR SELECT
  USING (get_my_role() = 'admissions');

CREATE POLICY "students: admissions insert"
  ON students FOR INSERT
  WITH CHECK (get_my_role() = 'admissions');

CREATE POLICY "students: admissions update"
  ON students FOR UPDATE
  USING (get_my_role() = 'admissions')
  WITH CHECK (get_my_role() = 'admissions');

CREATE POLICY "students: admissions delete"
  ON students FOR DELETE
  USING (get_my_role() = 'admissions');

-- audit – read-only across everything
CREATE POLICY "students: audit select"
  ON students FOR SELECT
  USING (get_my_role() = 'audit');

-- finance – intentionally NO policy on students
-- (finance users are blocked from this table by RLS default-deny)

-- ── RLS: fees ─────────────────────────────────────────────────
-- finance – full CRUD on fees
CREATE POLICY "fees: finance select"
  ON fees FOR SELECT
  USING (get_my_role() = 'finance');

CREATE POLICY "fees: finance insert"
  ON fees FOR INSERT
  WITH CHECK (get_my_role() = 'finance');

CREATE POLICY "fees: finance update"
  ON fees FOR UPDATE
  USING (get_my_role() = 'finance')
  WITH CHECK (get_my_role() = 'finance');

CREATE POLICY "fees: finance delete"
  ON fees FOR DELETE
  USING (get_my_role() = 'finance');

-- admissions – read-only on fees (so they can see outstanding balances)
CREATE POLICY "fees: admissions select"
  ON fees FOR SELECT
  USING (get_my_role() = 'admissions');

-- audit – read-only on fees
CREATE POLICY "fees: audit select"
  ON fees FOR SELECT
  USING (get_my_role() = 'audit');
