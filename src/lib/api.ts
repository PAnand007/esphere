export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://api-esphere.onrender.com"
).replace(/\/+$/, "");

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("edusphere_token");
}

export function setAuthToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("edusphere_token", token);
  }
}

export function clearAuthToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("edusphere_token");
    localStorage.removeItem("edusphere_user");
  }
}

export function readSessionUser<T>(): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("edusphere_user");
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function isNetworkError(err: unknown): boolean {
  return err instanceof TypeError;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      token &&
      !endpoint.startsWith("/api/auth/")
    ) {
      clearAuthToken();
      window.dispatchEvent(new Event("edusphere:unauthorized"));
    }
    let errorMsg = `Request failed (${response.status}): ${response.statusText}`;
    try {
      const errorData = await response.json();
      if (errorData.message) errorMsg = errorData.message;
    } catch {
    }
    throw new Error(errorMsg);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export async function downloadAuthorizedFile(
  endpoint: string,
  fallbackName: string
): Promise<void> {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error(`Download failed (${res.status})`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fallbackName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

type AuthResult = {
  token: string;
  tokenType: string;
  userId: number;
  name: string;
  email: string;
  role: string;
  emailVerified?: boolean;
  requiresVerification?: boolean;
};

type ActionResult = {
  success: boolean;
  message: string;
  emailProvider?: string;
};

export const authApi = {
  login: (data: { email: string; password: string }) =>
    request<AuthResult>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  register: (data: {
    name: string;
    email: string;
    password: string;
    role: string;
    phone?: string;
    department?: string;
    rollNo?: string;
    currentYear?: number;
    employeeCode?: string;
    designation?: string;
  }) =>
    request<AuthResult>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  me: () =>
    request<{
      userId: number;
      name: string;
      email: string;
      role: string;
      identifier: string;
      department?: string;
      year?: string;
      emailVerified?: boolean;
    }>("/api/auth/me"),

  logout: () =>
    request<{ message: string }>("/api/auth/logout", {
      method: "POST",
    }),

  refresh: () =>
    request<AuthResult>("/api/auth/refresh", {
      method: "POST",
    }),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    request<AuthResult>("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  verifyEmail: (data: { email?: string; token?: string; code?: string }) =>
    request<ActionResult>("/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  resendVerification: (email: string) =>
    request<ActionResult>("/api/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  forgotPassword: (email: string) =>
    request<ActionResult>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (data: {
    email?: string;
    token?: string;
    code?: string;
    newPassword: string;
  }) =>
    request<ActionResult>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export type LeaveType = "MEDICAL" | "DUTY" | "PERSONAL" | "ACADEMIC";
export type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface LeaveRecord {
  leaveId: number;
  applicantUserId: number;
  applicantName: string;
  applicantRole: string;
  department: string;
  leaveType: LeaveType;
  fromDate: string;
  toDate: string;
  reason: string;
  status: LeaveStatus;
  reviewerComment?: string | null;
  createdAt: string;
}

export interface AdminUserRecord {
  userId: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  active: boolean;
  emailVerified?: boolean;
}

export interface BookLoanRecord {
  loanId: number;
  isbn: string;
  bookTitle: string;
  borrower: string;
  issuedAt: string;
  dueDate: string;
  returnedAt?: string | null;
  fineAmount: number;
  status: "ACTIVE" | "RETURNED" | "OVERDUE";
}

export const notificationApi = {
  getAll: () =>
    request<{
      unreadCount: number;
      items: Array<{ id: number; title: string; time: string; unread: boolean }>;
    }>("/api/notifications"),

  markAllRead: () =>
    request<{
      unreadCount: number;
      items: Array<{ id: number; title: string; time: string; unread: boolean }>;
    }>("/api/notifications/read", { method: "PUT" }),
};

export const studentApi = {
  getDashboard: () =>
    request<{
      studentId: number;
      overallAttendancePct: number;
      internalMarksPct: number;
      activeBacklogsCount: number;
      pendingFeeAmount: number;
    }>("/api/student/dashboard"),

  getProfile: () => request<any>("/api/student/profile"),

  updateProfile: (data: {
    phoneNo?: string;
    phone?: string;
    address?: string;
    dateOfBirth?: string;
    photoUrl?: string;
  }) =>
    request<any>("/api/student/profile", {
      method: "PUT",
      body: JSON.stringify({
        phoneNo: data.phoneNo ?? data.phone,
        address: data.address,
        dateOfBirth: data.dateOfBirth,
        photoUrl: data.photoUrl,
      }),
    }),

  getBacklogs: () => request<any[]>("/api/student/backlogs"),

  getTranscript: () => request<any>("/api/student/transcript"),

  downloadAttendancePdf: () =>
    downloadAuthorizedFile("/api/student/attendance.pdf", "attendance-report.pdf"),

  downloadHallTicketPdf: () =>
    downloadAuthorizedFile("/api/student/hall-ticket.pdf", "hall-ticket.pdf"),

  downloadIdCardPdf: () =>
    downloadAuthorizedFile("/api/student/id-card.pdf", "student-id-card.pdf"),

  getSubjects: () => request<any[]>("/api/student/subjects"),

  getSchedule: () =>
    request<Array<{ time: string; subject: string; room: string; teacher: string }>>(
      "/api/student/schedule"
    ),

  getAttendance: (semester?: number) =>
    request<
      Array<{
        subjectCode: string;
        subjectName: string;
        theoryPct: number;
        practicalPct: number;
        overallPct: number;
        status: string;
      }>
    >(`/api/student/attendance${semester ? `?semester=${semester}` : ""}`),

  getAttendanceTrend: () =>
    request<
      Array<{
        sem: string;
        pct: number;
        current: boolean;
        upcoming: boolean;
      }>
    >("/api/student/attendance/trend"),

  getInternalMarks: (subjectId?: number) =>
    request<any[]>(`/api/student/internal-marks${subjectId ? `?subjectId=${subjectId}` : ""}`),

  getExamTimetable: (semester?: number) =>
    request<any[]>(`/api/student/exam-timetable${semester ? `?semester=${semester}` : ""}`),

  getFees: () => request<any>("/api/student/fees"),

  getNotices: () => request<any[]>("/api/student/notices"),

  getMessages: () => request<any[]>("/api/student/messages"),

  markMessageRead: (id: number) =>
    request<any>(`/api/student/messages/${id}/read`, { method: "PUT" }),

  deleteMessage: (id: number) =>
    request<void>(`/api/student/messages/${id}`, { method: "DELETE" }),
};

export const facultyApi = {
  getDashboard: () =>
    request<{
      name: string;
      department: string;
      employeeCode: string;
      assignedCourses: number;
      courseCodes: string;
      todayLectures: number;
      pendingAttendance: number;
    }>("/api/faculty/dashboard"),

  getStudents: () => request<any[]>("/api/faculty/students"),

  getSubjects: () => request<any[]>("/api/faculty/subjects"),

  getCourses: () => request<any[]>("/api/faculty/courses"),

  toggleCourseModule: (courseId: number, unit: number) =>
    request<any>(`/api/faculty/courses/${courseId}/modules/${unit}`, { method: "PUT" }),

  getNotices: () => request<any[]>("/api/faculty/notices"),

  acknowledgeNotice: (id: number) =>
    request<any>(`/api/faculty/notices/${id}/ack`, { method: "PUT" }),

  markAttendance: (data: {
    subjectId: number;
    date: string;
    records?: Array<{ studentId: number; status: "PRESENT" | "ABSENT" | "LEAVE" }>;
    entries?: Array<{ studentId: number; status: "PRESENT" | "ABSENT" | "LEAVE" }>;
  }) =>
    request<any[]>("/api/faculty/attendance/mark", {
      method: "POST",
      body: JSON.stringify({
        ...data,
        entries: data.entries ?? data.records ?? [],
      }),
    }),

  getMarks: (subjectId?: number, component?: string) => {
    const params = new URLSearchParams();
    if (subjectId) params.set("subjectId", String(subjectId));
    if (component) params.set("component", component);
    const qs = params.toString();
    return request<any[]>(`/api/faculty/marks${qs ? `?${qs}` : ""}`);
  },

  addMarks: (data: {
    studentId: number;
    subjectId: number;
    semester: number;
    component: string;
    maxMarks: number;
    obtainedMarks?: number;
    marksObtained?: number;
  }) =>
    request<any>("/api/faculty/marks", {
      method: "POST",
      body: JSON.stringify({
        ...data,
        obtainedMarks: data.obtainedMarks ?? data.marksObtained ?? 0,
      }),
    }),

  updateMarks: (
    id: number,
    data: {
      studentId: number;
      subjectId: number;
      semester: number;
      component: string;
      maxMarks: number;
      obtainedMarks?: number;
      marksObtained?: number;
    }
  ) =>
    request<any>(`/api/faculty/marks/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        ...data,
        obtainedMarks: data.obtainedMarks ?? data.marksObtained ?? 0,
      }),
    }),
};

export const adminApi = {
  getDashboard: () =>
    request<{
      totalStudents: number;
      totalFaculty: number;
      activeCourses: number;
      totalFeeRevenue: number;
      outstandingDues: number;
      collectionEfficiency: number;
      departments: Array<{
        name: string;
        students: number;
        faculty: number;
        hod: string;
        perf: string;
      }>;
      auditEvents: Array<{
        time: string;
        actor: string;
        action: string;
        status: string;
      }>;
    }>("/api/admin/dashboard"),

  getStudents: () => request<any[]>("/api/admin/students"),
  getStudent: (id: number) => request<any>(`/api/admin/students/${id}`),
  createStudent: (data: any) =>
    request<any>("/api/admin/students", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateStudent: (id: number, data: any) =>
    request<any>(`/api/admin/students/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteStudent: (id: number) =>
    request<void>(`/api/admin/students/${id}`, {
      method: "DELETE",
    }),

  getFaculty: () => request<any[]>("/api/admin/faculty"),
  createFaculty: (data: any) =>
    request<any>("/api/admin/faculty", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateFaculty: (id: number, data: any) =>
    request<any>(`/api/admin/faculty/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteFaculty: (id: number) =>
    request<void>(`/api/admin/faculty/${id}`, {
      method: "DELETE",
    }),

  getCourses: () => request<any[]>("/api/admin/courses"),
  createCourse: (data: {
    courseName: string;
    branch?: string;
    courseCode?: string;
    durationYears: string | number;
  }) =>
    request<any>("/api/admin/courses", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteCourse: (id: number) =>
    request<void>(`/api/admin/courses/${id}`, {
      method: "DELETE",
    }),

  getSubjects: () => request<any[]>("/api/admin/subjects"),
  createSubject: (data: {
    subjectName: string;
    subjectCode: string;
    semester: number;
    courseId?: number;
  }) =>
    request<any>("/api/admin/subjects", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteSubject: (id: number) =>
    request<void>(`/api/admin/subjects/${id}`, {
      method: "DELETE",
    }),

  getNotices: () => request<any[]>("/api/admin/notices"),
  createNotice: (data: {
    title: string;
    description: string;
    targetRole: string;
    urgent?: boolean;
    category?: string;
  }) =>
    request<any>("/api/admin/notices", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateNotice: (
    id: number,
    data: {
      title?: string;
      description?: string;
      targetRole?: string;
      urgent?: boolean;
      category?: string;
    }
  ) =>
    request<any>(`/api/admin/notices/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteNotice: (id: number) =>
    request<void>(`/api/admin/notices/${id}`, {
      method: "DELETE",
    }),

  getFees: () => request<any[]>("/api/admin/fees"),
  clearFee: (id: number) => request<any>(`/api/admin/fees/${id}/clear`, { method: "POST" }),
  createFeeStructure: (data: {
    studentId?: number;
    rollNo?: string;
    totalAmount?: number;
    totalFees?: number;
    lastDate?: string;
    academicYear?: string;
  }) =>
    request<any>("/api/admin/fees", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getCacheStats: () => request<any>("/api/admin/cache/stats"),
  clearCache: () => request<any>("/api/admin/cache/clear", { method: "POST" }),
  getSecuritySummary: () => request<any>("/api/admin/security"),
  getSystemStatus: () => request<any>("/api/admin/system"),
  getUsers: () => request<AdminUserRecord[]>("/api/admin/users"),
  updateUserStatus: (id: number, active: boolean) =>
    request<AdminUserRecord>(`/api/admin/users/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ active }),
    }),
  resetUserPassword: (id: number, newPassword?: string) =>
    request<AdminUserRecord>(`/api/admin/users/${id}/reset-password`, {
      method: "POST",
      body: JSON.stringify(newPassword ? { newPassword } : {}),
    }),
  exportStudentsCsv: () =>
    downloadAuthorizedFile("/api/admin/export/students.csv", "students.csv"),
  exportFeesCsv: () =>
    downloadAuthorizedFile("/api/admin/export/fees.csv", "fees.csv"),
};

export const hodApi = {
  getDashboard: () =>
    request<{
      hodName: string;
      department: string;
      employeeCode: string;
      totalStudents: number;
      totalFaculty: number;
      activeBatches: number;
      attendanceCompliance: number;
      approvals: Array<{
        id: number;
        faculty: string;
        course: string;
        type: string;
        status: "PENDING" | "APPROVED" | "REVISION";
      }>;
    }>("/api/hod/dashboard"),

  createApproval: (data: {
    course: string;
    submissionType: string;
    faculty?: string;
    department?: string;
  }) =>
    request<any>("/api/hod/approvals", {
      method: "POST",
      body: JSON.stringify({
        faculty: data.faculty,
        department: data.department,
        course: data.course,
        type: data.submissionType,
      }),
    }),

  updateApproval: (id: number, status: "PENDING" | "APPROVED" | "REVISION") =>
    request<any>(`/api/hod/approvals/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  getLeaves: () => request<LeaveRecord[]>("/api/hod/leaves"),

  updateLeave: (
    id: number,
    data: { status: LeaveStatus; reviewerComment?: string }
  ) =>
    request<LeaveRecord>(`/api/hod/leaves/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

export const accountantApi = {
  getTransactions: () =>
    request<{
      todaysInflow: number;
      pendingReconciliations: number;
      semesterCollection: number;
      outstandingDues: number;
      collectionEfficiency: number;
      transactions: Array<{
        receipt: string;
        student: string;
        amountValue: number;
        amount: string;
        mode: string;
        date: string;
        status: "CLEARED" | "PROCESSING";
      }>;
    }>("/api/accountant/transactions"),

  createTransaction: (data: { student: string; amount: number; mode: string }) =>
    request<any>("/api/accountant/transactions", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  clearTransaction: (receipt: string) =>
    request<any>(`/api/accountant/transactions/${encodeURIComponent(receipt)}/clear`, {
      method: "PUT",
    }),

  exportTransactionsCsv: () =>
    downloadAuthorizedFile(
      "/api/accountant/export/transactions.csv",
      "transactions.csv"
    ),
};

export const libraryApi = {
  getCatalog: () =>
    request<{
      totalCopies: number;
      checkedOut: number;
      activeLoans?: number;
      titleCount: number;
      books: Array<{
        isbn: string;
        title: string;
        author: string;
        department: string;
        totalCopies: number;
        availableCopies: number;
      }>;
    }>("/api/library/books"),

  addBook: (data: {
    isbn: string;
    title: string;
    author: string;
    department: string;
    totalCopies: number;
  }) =>
    request<any>("/api/library/books", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  issueBook: (
    isbn: string,
    borrower?: { borrower?: string; borrowerName?: string; dueDate?: string }
  ) =>
    request<any>(`/api/library/books/${encodeURIComponent(isbn)}/issue`, {
      method: "POST",
      ...(borrower
        ? {
            body: JSON.stringify({
              borrower: borrower.borrower ?? borrower.borrowerName,
              dueDate: borrower.dueDate,
            }),
          }
        : {}),
    }),

  returnBook: (isbn: string) =>
    request<any>(`/api/library/books/${encodeURIComponent(isbn)}/return`, { method: "POST" }),

  getLoans: () => request<BookLoanRecord[]>("/api/library/loans"),

  returnLoan: (loanId: number) =>
    request<BookLoanRecord>(`/api/library/loans/${loanId}/return`, { method: "PUT" }),
};

export const examApi = {
  getAll: () => request<any[]>("/api/exams"),
  getBySemester: (sem: number) => request<any[]>(`/api/exams/semester/${sem}`),
  create: (data: any) =>
    request<any>("/api/exams", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  delete: (id: number) => request<void>(`/api/exams/${id}`, { method: "DELETE" }),
};

export const feeApi = {
  payInstallment: (data: {
    installmentId: number;
    amount?: number;
    amountPaid?: number;
    paymentMode?: string;
  }) =>
    request<any>("/api/fees/pay", {
      method: "POST",
      body: JSON.stringify({
        ...data,
        amountPaid: data.amountPaid ?? data.amount ?? 0,
      }),
    }),

  downloadReceiptPdf: (installmentId: number) =>
    downloadAuthorizedFile(`/api/fees/receipt/${installmentId}`, `receipt-${installmentId}.pdf`),
};

export const leaveApi = {
  list: () => request<LeaveRecord[]>("/api/leaves"),
  apply: (data: {
    leaveType: LeaveType;
    fromDate: string;
    toDate: string;
    reason: string;
  }) =>
    request<LeaveRecord>("/api/leaves", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
