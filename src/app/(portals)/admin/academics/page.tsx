"use client";

import React, { useState, useEffect } from "react";
import {
  PlusIcon,
  TrashIcon,
  AcademicCapIcon,
  DocumentCheckIcon,
  XMarkIcon,
  CheckIcon,
} from "@/components/Icons";
import { adminApi, readLocal, writeLocal } from "@/lib/api";

interface CourseItem {
  courseId: number;
  courseName: string;
  branch: string;
  durationYears: string;
}

interface SubjectItem {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  semester: number;
  courseName: string;
  courseId: number;
}

const INITIAL_COURSES: CourseItem[] = [
  { courseId: 1, courseName: "Bachelor of Technology (B.Tech)", branch: "Computer Science & Engineering", durationYears: "4 Years" },
  { courseId: 2, courseName: "Bachelor of Technology (B.Tech)", branch: "Electronics & Communication", durationYears: "4 Years" },
  { courseId: 3, courseName: "Bachelor of Technology (B.Tech)", branch: "Information Technology", durationYears: "4 Years" },
  { courseId: 4, courseName: "Master of Technology (M.Tech)", branch: "Artificial Intelligence & Data Science", durationYears: "2 Years" },
];

const INITIAL_SUBJECTS: SubjectItem[] = [
  { subjectId: 1, subjectCode: "CS301", subjectName: "Design & Analysis of Algorithms", semester: 5, courseName: "Computer Science & Engineering", courseId: 1 },
  { subjectId: 2, subjectCode: "CS302", subjectName: "Operating Systems & Kernel Architecture", semester: 5, courseName: "Computer Science & Engineering", courseId: 1 },
  { subjectId: 3, subjectCode: "CS303P", subjectName: "Database Management Systems Lab", semester: 5, courseName: "Computer Science & Engineering", courseId: 1 },
  { subjectId: 4, subjectCode: "EC304", subjectName: "VLSI Design & Digital Signal Processing", semester: 5, courseName: "Electronics & Communication", courseId: 2 },
  { subjectId: 5, subjectCode: "IT402", subjectName: "Cloud Computing & DevOps Orchestration", semester: 7, courseName: "Information Technology", courseId: 3 },
];

export default function AdminAcademicsPage() {
  const [activeTab, setActiveTab] = useState<"COURSES" | "SUBJECTS">("COURSES");
  const [courses, setCourses] = useState<CourseItem[]>(INITIAL_COURSES);
  const [subjects, setSubjects] = useState<SubjectItem[]>(INITIAL_SUBJECTS);

  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);

  const [courseForm, setCourseForm] = useState({
    courseName: "Bachelor of Technology (B.Tech)",
    branch: "",
    durationYears: "4 Years",
  });

  const [subjectForm, setSubjectForm] = useState({
    subjectCode: "",
    subjectName: "",
    semester: 5,
    courseId: 1,
  });

  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const savedCourses = readLocal<CourseItem[] | null>("edusphere_admin_courses", null);
    const savedSubjects = readLocal<SubjectItem[] | null>("edusphere_admin_subjects", null);
    if (savedCourses || savedSubjects) {
      Promise.resolve().then(() => {
        if (savedCourses) setCourses(savedCourses);
        if (savedSubjects) setSubjects(savedSubjects);
      });
    }
    async function loadData() {
      try {
        const [cData, sData] = await Promise.all([adminApi.getCourses(), adminApi.getSubjects()]);
        if (cData && Array.isArray(cData) && cData.length > 0) {
          setCourses(
            cData.map((c: any) => ({
              courseId: c.courseId,
              courseName: c.courseName,
              branch: c.branch || "General",
              durationYears: c.durationYears || "4 Years",
            }))
          );
        }
        if (sData && Array.isArray(sData) && sData.length > 0) {
          setSubjects(
            sData.map((s: any) => ({
              subjectId: s.subjectId,
              subjectCode: s.subjectCode,
              subjectName: s.subjectName,
              semester: s.semester || 1,
              courseName: s.course?.courseName || "General Engineering",
              courseId: s.course?.courseId || 1,
            }))
          );
        }
      } catch {
      }
    }
    loadData();
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.branch.trim()) return;

    const newCourse: CourseItem = {
      courseId: Date.now(),
      courseName: courseForm.courseName,
      branch: courseForm.branch,
      durationYears: courseForm.durationYears,
    };

    setCourses((prev) => {
      const updated = [...prev, newCourse];
      writeLocal("edusphere_admin_courses", updated);
      return updated;
    });
    setIsCourseModalOpen(false);
    showNotification(`New degree program added: ${courseForm.courseName} (${courseForm.branch})`);
    setCourseForm({ courseName: "Bachelor of Technology (B.Tech)", branch: "", durationYears: "4 Years" });
  };

  const handleDeleteCourse = async (id: number, name: string) => {
    if (!window.confirm(`Delete program "${name}"?`)) return;
    try {
      await adminApi.deleteCourse(id);
    } catch {
    }
    setCourses((prev) => {
      const updated = prev.filter((c) => c.courseId !== id);
      writeLocal("edusphere_admin_courses", updated);
      return updated;
    });
    showNotification(`Degree program removed.`);
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.subjectCode.trim() || !subjectForm.subjectName.trim()) return;

    const matchedCourse = courses.find((c) => c.courseId === Number(subjectForm.courseId));
    const newSubject: SubjectItem = {
      subjectId: Date.now(),
      subjectCode: subjectForm.subjectCode.toUpperCase(),
      subjectName: subjectForm.subjectName,
      semester: Number(subjectForm.semester),
      courseId: Number(subjectForm.courseId),
      courseName: matchedCourse ? matchedCourse.branch : "Computer Science",
    };

    setSubjects((prev) => {
      const updated = [...prev, newSubject];
      writeLocal("edusphere_admin_subjects", updated);
      return updated;
    });
    setIsSubjectModalOpen(false);
    showNotification(`Added subject ${newSubject.subjectCode} to curriculum.`);
    setSubjectForm({ subjectCode: "", subjectName: "", semester: 5, courseId: courses[0]?.courseId || 1 });
  };

  const handleDeleteSubject = async (id: number, code: string) => {
    if (!window.confirm(`Delete subject ${code} from curriculum?`)) return;
    try {
      await adminApi.deleteSubject(id);
    } catch {
    }
    setSubjects((prev) => {
      const updated = prev.filter((s) => s.subjectId !== id);
      writeLocal("edusphere_admin_subjects", updated);
      return updated;
    });
    showNotification(`Subject ${code} removed.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Academics &amp; Curriculum Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Endpoints: <code className="bg-slate-100 text-blue-700 px-1 py-0.5 rounded font-mono text-xs">/api/admin/courses</code> &amp; <code className="bg-slate-100 text-blue-700 px-1 py-0.5 rounded font-mono text-xs">/api/admin/subjects</code>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "COURSES" ? (
            <button
              type="button"
              onClick={() => setIsCourseModalOpen(true)}
              className="text-xs font-bold px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              Add Degree Course
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsSubjectModalOpen(true)}
              className="text-xs font-bold px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              Add Syllabus Subject
            </button>
          )}
        </div>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600" />
          {notification}
        </div>
      )}

      <div className="flex border-b border-slate-200 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab("COURSES")}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === "COURSES"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <AcademicCapIcon className="w-4 h-4" />
          Degree Programs ({courses.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("SUBJECTS")}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === "SUBJECTS"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <DocumentCheckIcon className="w-4 h-4" />
          Curriculum Subjects ({subjects.length})
        </button>
      </div>

      {activeTab === "COURSES" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Degree Program</th>
                  <th className="px-4 py-3">Branch / Specialization</th>
                  <th className="px-4 py-3 text-center">Duration</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {courses.map((crs) => (
                  <tr key={crs.courseId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-500">
                      #{crs.courseId}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {crs.courseName}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {crs.branch}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-slate-600">
                      {crs.durationYears}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(crs.courseId, crs.branch)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                        title="Delete Course"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "SUBJECTS" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Subject Code</th>
                  <th className="px-4 py-3">Subject Title</th>
                  <th className="px-4 py-3">Course / Branch</th>
                  <th className="px-4 py-3 text-center">Semester</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {subjects.map((sub) => (
                  <tr key={sub.subjectId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-blue-700">
                      {sub.subjectCode}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {sub.subjectName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {sub.courseName}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-slate-800">
                      Sem {sub.semester}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteSubject(sub.subjectId, sub.subjectCode)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                        title="Delete Subject"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isCourseModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-base font-bold text-slate-900">Add Degree Program</h2>
              <button
                type="button"
                onClick={() => setIsCourseModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Degree Program</label>
                <select
                  value={courseForm.courseName}
                  onChange={(e) => setCourseForm({ ...courseForm, courseName: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Bachelor of Technology (B.Tech)">Bachelor of Technology (B.Tech)</option>
                  <option value="Master of Technology (M.Tech)">Master of Technology (M.Tech)</option>
                  <option value="Master of Computer Applications (MCA)">Master of Computer Applications (MCA)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Branch / Specialization</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Electrical & Electronics Engineering"
                  value={courseForm.branch}
                  onChange={(e) => setCourseForm({ ...courseForm, branch: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Course Duration</label>
                <select
                  value={courseForm.durationYears}
                  onChange={(e) => setCourseForm({ ...courseForm, durationYears: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                >
                  <option value="4 Years">4 Years (8 Semesters)</option>
                  <option value="2 Years">2 Years (4 Semesters)</option>
                  <option value="3 Years">3 Years (6 Semesters)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-xs cursor-pointer"
                >
                  Create Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSubjectModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-base font-bold text-slate-900">Add Syllabus Subject</h2>
              <button
                type="button"
                onClick={() => setIsSubjectModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubject} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Subject Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS405"
                    value={subjectForm.subjectCode}
                    onChange={(e) => setSubjectForm({ ...subjectForm, subjectCode: e.target.value })}
                    className="w-full text-xs font-mono font-bold uppercase bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Semester</label>
                  <select
                    value={subjectForm.semester}
                    onChange={(e) => setSubjectForm({ ...subjectForm, semester: Number(e.target.value) })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                      <option key={sem} value={sem}>
                        Sem {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Compiler Design & LLVM Architecture"
                  value={subjectForm.subjectName}
                  onChange={(e) => setSubjectForm({ ...subjectForm, subjectName: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Target Program</label>
                <select
                  value={subjectForm.courseId}
                  onChange={(e) => setSubjectForm({ ...subjectForm, courseId: Number(e.target.value) })}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                >
                  {courses.map((crs) => (
                    <option key={crs.courseId} value={crs.courseId}>
                      {crs.branch} ({crs.courseName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSubjectModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-xs cursor-pointer"
                >
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

