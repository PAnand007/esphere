const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
export const USE_BACKEND = process.env.NEXT_PUBLIC_USE_BACKEND === "true";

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

export interface OfflineDemoUser {
  name: string;
  email: string;
  password: string;
  role: string;
}

const OFFLINE_DEMO_USERS_KEY = "edusphere_demo_users";

export function isNetworkError(err: unknown): boolean {
  return err instanceof TypeError;
}

export function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function saveOfflineDemoUser(user: OfflineDemoUser) {
  if (typeof window === "undefined") return;
  const users = getOfflineDemoUsers().filter(
    (u) => u.email.toLowerCase() !== user.email.toLowerCase()
  );
  users.push({ ...user, email: user.email.trim().toLowerCase() });
  writeLocal(OFFLINE_DEMO_USERS_KEY, users);
}

export function getOfflineDemoUsers(): OfflineDemoUser[] {
  return readLocal<OfflineDemoUser[]>(OFFLINE_DEMO_USERS_KEY, []);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  if (!USE_BACKEND) {
    throw new TypeError("Standalone frontend mode");
  }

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
    let errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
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

type AuthResult = {
  token: string;
  tokenType: string;
  userId: number;
  name: string;
  email: string;
  role: string;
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
  }) =>
    request<AuthResult>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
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

  getAttendance: () =>
    request<
      Array<{
        subjectCode: string;
        subjectName: string;
        theoryPct: number;
        practicalPct: number;
        overallPct: number;
        status: string;
      }>
    >("/api/student/attendance"),

  getInternalMarks: (subjectId?: number) =>
    request<any[]>(`/api/student/internal-marks${subjectId ? `?subjectId=${subjectId}` : ""}`),

  getExamTimetable: (semester: number) =>
    request<any[]>(`/api/student/exam-timetable?semester=${semester}`),

  getFees: () => request<any>("/api/student/fees"),

  getNotices: () => request<any[]>("/api/student/notices"),
};

export const facultyApi = {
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
    }>("/api/admin/dashboard"),

  getStudents: () => request<any[]>("/api/admin/students"),
  getStudent: (id: number) => request<any>(`/api/admin/students/${id}`),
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
  createCourse: (data: { courseName: string; courseCode: string; durationYears: number }) =>
    request<any>("/api/admin/courses", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteCourse: (id: number) =>
    request<void>(`/api/admin/courses/${id}`, {
      method: "DELETE",
    }),

  getSubjects: () => request<any[]>("/api/admin/subjects"),
  createSubject: (data: { subjectName: string; subjectCode: string; semester: number; courseId: number }) =>
    request<any>("/api/admin/subjects", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteSubject: (id: number) =>
    request<void>(`/api/admin/subjects/${id}`, {
      method: "DELETE",
    }),

  getNotices: () => request<any[]>("/api/admin/notices"),
  createNotice: (data: { title: string; description: string; targetRole: string }) =>
    request<any>("/api/admin/notices", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteNotice: (id: number) =>
    request<void>(`/api/admin/notices/${id}`, {
      method: "DELETE",
    }),

  createFeeStructure: (data: { studentId: number; totalAmount: number; academicYear: string }) =>
    request<any>("/api/admin/fees", {
      method: "POST",
      body: JSON.stringify(data),
    }),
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
};
