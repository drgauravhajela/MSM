-- ============================================================
-- Development seed data – run AFTER migrations
-- Creates three demo users (one per role) and sample records.
-- Use `supabase db seed` or paste into the Supabase SQL editor.
-- Passwords are all:  Password123!
-- ============================================================

-- NOTE: auth.users rows must be created via the Supabase dashboard
-- or the Admin API; the service-role key is required.
-- The INSERT below is for illustration — replace the UUIDs with
-- real values after creating the users through the Auth UI.

/*
  admissions@fcu.edu   role=admissions
  finance@fcu.edu      role=finance
  audit@fcu.edu        role=audit
*/

-- Sample students (inserted by the admissions role in production)
INSERT INTO students (student_id, first_name, last_name, email, program, year_level, enrollment_status)
VALUES
  ('FCU-2024-0001', 'Maria',  'Santos',  'maria.santos@fcu.edu',   'BS Computer Science',   2, 'enrolled'),
  ('FCU-2024-0002', 'Juan',   'Dela Cruz','juan.delacruz@fcu.edu', 'BS Information Technology', 1, 'enrolled'),
  ('FCU-2024-0003', 'Ana',    'Reyes',   'ana.reyes@fcu.edu',      'BS Accountancy',        3, 'enrolled'),
  ('FCU-2023-0041', 'Pedro',  'Garcia',  'pedro.garcia@fcu.edu',   'BS Computer Science',   4, 'enrolled'),
  ('FCU-2022-0088', 'Liza',   'Flores',  'liza.flores@fcu.edu',    'BS Business Admin',     5, 'on_leave')
ON CONFLICT (student_id) DO NOTHING;

-- Sample fees (linked to students above by student_id text lookup)
INSERT INTO fees (student_id, amount, fee_type, due_date, status)
SELECT s.id, 25000.00, 'Tuition', '2024-08-15', 'unpaid'
FROM students s WHERE s.student_id = 'FCU-2024-0001'
ON CONFLICT DO NOTHING;

INSERT INTO fees (student_id, amount, fee_type, due_date, paid_date, status)
SELECT s.id, 25000.00, 'Tuition', '2024-08-15', '2024-08-10', 'paid'
FROM students s WHERE s.student_id = 'FCU-2024-0002'
ON CONFLICT DO NOTHING;

INSERT INTO fees (student_id, amount, fee_type, due_date, status)
SELECT s.id, 1500.00, 'Laboratory', '2024-08-15', 'overdue'
FROM students s WHERE s.student_id = 'FCU-2024-0003'
ON CONFLICT DO NOTHING;

INSERT INTO fees (student_id, amount, fee_type, due_date, status)
SELECT s.id, 500.00, 'Miscellaneous', '2024-08-30', 'unpaid'
FROM students s WHERE s.student_id = 'FCU-2023-0041'
ON CONFLICT DO NOTHING;
