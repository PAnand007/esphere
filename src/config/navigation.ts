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
} from "@/components/Icons";

export const ROLE_NAVIGATION: Record<UserRole, NavItem[]> = {
  student: [
    { label: "Dashboard", href: "/student", icon: ChartBarIcon },
    { label: "Attendance", href: "/student/attendance", icon: ClipboardDocumentListIcon },
    { label: "Internal Marks", href: "/student/marks", icon: AcademicCapIcon },
    { label: "Examination", href: "/student/exams", icon: DocumentCheckIcon },
    { label: "Fees & Dues", href: "/student/fees", icon: CreditCardIcon },
    { label: "Messages", href: "/student/messages", icon: ChatBubbleLeftRightIcon, badge: "3" },
    { label: "Notices", href: "/student/notices", icon: BellIcon, badge: "New" },
    { label: "Digital ID Card", href: "/student/idcard", icon: IdentificationIcon },
  ],
  faculty: [
    { label: "Faculty Dashboard", href: "/faculty", icon: ChartBarIcon },
    { label: "Class Attendance", href: "/faculty/attendance", icon: ClipboardDocumentListIcon },
    { label: "Internal Marks Entry", href: "/faculty/marks", icon: DocumentCheckIcon },
    { label: "Assigned Courses", href: "/faculty/courses", icon: AcademicCapIcon },
    { label: "Department Notices", href: "/faculty/notices", icon: BellIcon },
  ],
  admin: [
    { label: "ERP Dashboard", href: "/admin", icon: ChartBarIcon },
    { label: "Student Records", href: "/admin/students", icon: UserIcon },
    { label: "Faculty Directory", href: "/admin/faculty", icon: AcademicCapIcon },
    { label: "Academics & Courses", href: "/admin/academics", icon: DocumentCheckIcon },
    { label: "Fee Configuration", href: "/admin/fees", icon: CreditCardIcon },
    { label: "Campus Notices", href: "/admin/notices", icon: BellIcon },
  ],
  hod: [
    { label: "HOD Overview", href: "/hod", icon: ChartBarIcon },
  ],
  accountant: [
    { label: "Finance Dashboard", href: "/accountant", icon: ChartBarIcon },
  ],
  librarian: [
    { label: "Library Catalog", href: "/librarian", icon: ChartBarIcon },
  ],
};
