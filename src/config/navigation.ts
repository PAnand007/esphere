import { NavItem } from "@/types/navigation";
import { UserRole } from "@/types/auth";
import {
  ChartBarIcon,
  ClipboardDocumentListIcon,
  AcademicCapIcon,
  DocumentCheckIcon,
  CreditCardIcon,
  ChatBubbleLeftRightIcon,
  BellIcon,
  IdentificationIcon,
  UserIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

export const ROLE_NAVIGATION: Record<UserRole, NavItem[]> = {
  student: [
    { label: "Academic Summary", href: "/student", icon: ChartBarIcon },
    { label: "Attendance", href: "/student/attendance", icon: ClipboardDocumentListIcon },
    { label: "Internal Marks", href: "/student/marks", icon: AcademicCapIcon },
    { label: "Examination", href: "/student/exams", icon: DocumentCheckIcon },
    { label: "Fees & Dues", href: "/student/fees", icon: CreditCardIcon },
    { label: "Messages", href: "/student/messages", icon: ChatBubbleLeftRightIcon },
    { label: "Notices", href: "/student/notices", icon: BellIcon },
    { label: "Student ID Card", href: "/student/idcard", icon: IdentificationIcon },
    { label: "Profile & Leaves", href: "/student/profile", icon: UserIcon },
  ],
  faculty: [
    { label: "Faculty Workspace", href: "/faculty", icon: ChartBarIcon },
    { label: "Class Attendance", href: "/faculty/attendance", icon: ClipboardDocumentListIcon },
    { label: "Internal Marks Entry", href: "/faculty/marks", icon: DocumentCheckIcon },
    { label: "Assigned Courses", href: "/faculty/courses", icon: AcademicCapIcon },
    { label: "Department Notices", href: "/faculty/notices", icon: BellIcon },
    { label: "Profile & Leaves", href: "/faculty/profile", icon: UserIcon },
  ],
  admin: [
    { label: "Administration Desk", href: "/admin", icon: ChartBarIcon },
    { label: "Student Records", href: "/admin/students", icon: UserIcon },
    { label: "Faculty Records", href: "/admin/faculty", icon: AcademicCapIcon },
    { label: "Academics & Courses", href: "/admin/academics", icon: DocumentCheckIcon },
    { label: "Fee Demands", href: "/admin/fees", icon: CreditCardIcon },
    { label: "Campus Notices", href: "/admin/notices", icon: BellIcon },
    { label: "User Accounts", href: "/admin/users", icon: ShieldCheckIcon },
    { label: "Profile & Leaves", href: "/admin/profile", icon: IdentificationIcon },
  ],
  hod: [
    { label: "Department Desk", href: "/hod", icon: ChartBarIcon },
    { label: "Profile & Leaves", href: "/hod/profile", icon: UserIcon },
  ],
  accountant: [
    { label: "Accounts Ledger", href: "/accountant", icon: ChartBarIcon },
    { label: "Profile & Leaves", href: "/accountant/profile", icon: UserIcon },
  ],
  librarian: [
    { label: "Library Catalog", href: "/librarian", icon: ChartBarIcon },
    { label: "Profile & Leaves", href: "/librarian/profile", icon: UserIcon },
  ],
};
