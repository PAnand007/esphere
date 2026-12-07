export type UserRole = "student" | "faculty" | "admin" | "hod" | "accountant" | "librarian";

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  identifier: string;
  department?: string;
  year?: string;
  email: string;
  initials: string;
}
