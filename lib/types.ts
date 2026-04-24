export type UserRole = "admissions" | "finance" | "audit";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string | null;
  created_at: string;
}

export interface Student {
  id: string;
  student_id: string;
  first_name: string;
  last_name: string;
  email: string;
  program: string;
  year_level: number;
  enrollment_status: "enrolled" | "dropped" | "graduated" | "on_leave";
  created_at: string;
  updated_at: string;
}

export interface Fee {
  id: string;
  student_id: string;
  amount: number;
  fee_type: string;
  due_date: string;
  paid_date: string | null;
  status: "unpaid" | "paid" | "overdue" | "waived";
  created_at: string;
  students?: Pick<Student, "student_id" | "first_name" | "last_name">;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      students: {
        Row: Student;
        Insert: Omit<Student, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Student, "id" | "created_at">>;
      };
      fees: {
        Row: Fee;
        Insert: Omit<Fee, "id" | "created_at">;
        Update: Partial<Omit<Fee, "id" | "created_at">>;
      };
    };
    Enums: {
      user_role: UserRole;
      enrollment_status: "enrolled" | "dropped" | "graduated" | "on_leave";
      fee_status: "unpaid" | "paid" | "overdue" | "waived";
    };
  };
}
