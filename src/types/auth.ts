export type UserRole = "student" | "faculty" | "admin" | "hod" | "accountant" | "librarian";

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  identifier: string; // Roll No, Faculty ID, Admin ID
  department?: string;
  year?: string;
  email: string;
  initials: string;
}

export const MOCK_STUDENT_USER: UserProfile = {
  id: "std-001",
  name: "Rahul Sharma",
  role: "student",
  identifier: "21CS1005",
  department: "Computer Science & Engineering",
  year: "3rd Year (Semester 5)",
  email: "rahul.sharma@abctech.edu",
  initials: "RS",
};

