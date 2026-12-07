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
import { adminApi } from "@/lib/api";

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

export default function AdminAcademicsPage() {
  const [activeTab, setActiveTab] = useState<"COURSES" | "SUBJECTS">("COURSES");
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);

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

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  useEffect(() => {
    async function loadData() {
      try {
        const [cData, sData] = await Promise.all([adminApi.getCourses(), adminApi.getSubjects()]);
        if (Array.isArray(cData)) {
          setCourses(
            cData.map((c: any) => ({
              courseId: c.courseId,
              courseName: c.courseName,
              branch: c.branch || "General",
              durationYears: c.durationYears || "4 Years",
            }))
          );
          if (cData.length > 0) {
            setSubjectForm((prev) => ({ ...prev, courseId: prev.courseId || cData[0].courseId }));
          }
        }
        if (Array.isArray(sData)) {
          setSubjects(
            sData.map((s: any) => ({
              subjectId: s.subjectId,
              subjectCode: s.subjectCode,
              subjectName: s.subjectName,
              semester: s.semester || 1,
              courseName: s.course?.branch || s.course?.courseName || "Unassigned",
              courseId: s.course?.courseId || 0,
            }))
          );
        }
      } catch (err: unknown) {
        showNotification(err instanceof Error ? err.message : "Failed to load curriculum.");
      }
    }
    loadData();
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.branch.trim()) return;

    try {
      const created = await adminApi.createCourse({
        courseName: courseForm.courseName,
        branch: courseForm.branch,
        durationYears: courseForm.durationYears,
      });
      const newCourse: CourseItem = {
        courseId: created.courseId,
        courseName: created.courseName,
        branch: created.branch || courseForm.branch,
        durationYears: created.durationYears || courseForm.durationYears,
      };
      setCourses((prev) => [...prev, newCourse]);
      setIsCourseModalOpen(false);
      showNotification(`New degree program added: ${newCourse.courseName} (${newCourse.branch})`);
      setCourseForm({ courseName: "Bachelor of Technology (B.Tech)", branch: "", durationYears: "4 Years" });
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to create course.");
    }
  };

  const handleDeleteCourse = async (id: number, name: string) => {
    if (!window.confirm(`Delete program "${name}"?`)) return;
    try {
      await adminApi.deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c.courseId !== id));
      showNotification(`Degree program removed.`);
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to remove course.");
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.subjectCode.trim() || !subjectForm.subjectName.trim()) return;

    try {
      const created = await adminApi.createSubject({
        subjectCode: subjectForm.subjectCode.toUpperCase(),
        subjectName: subjectForm.subjectName,
        semester: Number(subjectForm.semester),
        courseId: Number(subjectForm.courseId),
      });
      const newSubject: SubjectItem = {
        subjectId: created.subjectId,
        subjectCode: created.subjectCode,
        subjectName: created.subjectName,
        semester: created.semester || Number(subjectForm.semester),
        courseId: created.course?.courseId || Number(subjectForm.courseId),
        courseName: created.course?.branch || created.course?.courseName || "Unassigned",
      };
      setSubjects((prev) => [...prev, newSubject]);
      setIsSubjectModalOpen(false);
      showNotification(`Added subject ${newSubject.subjectCode} to curriculum.`);
      setSubjectForm({ subjectCode: "", subjectName: "", semester: 5, courseId: courses[0]?.courseId || 1 });
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to create subject.");
    }
  };

  const handleDeleteSubject = async (id: number, code: string) => {
    if (!window.confirm(`Delete subject ${code} from curriculum?`)) return;
    try {
      await adminApi.deleteSubject(id);
      setSubjects((prev) => prev.filter((s) => s.subjectId !== id));
      showNotification(`Subject ${code} removed.`);
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to remove subject.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Academics &amp; Curriculum Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Degree programs, branches, and semester subject directory
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "COURSES" ? (
            <button
              type="button"
              onClick={() => setIsCourseModalOpen(true)}
              className="text-xs font-bold px-4 py-2 bg-[#1B365D] text-white rounded hover:bg-[#142947] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              Add Degree Course
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsSubjectModalOpen(true)}
              className="text-xs font-bold px-4 py-2 bg-[#1B365D] text-white rounded hover:bg-[#142947] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              Add Syllabus Subject
            </button>
          )}
        </div>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600" />
          {notification}
        </div>
      )}

      <div className="flex border-b border-[#D9D4CA] gap-4">
        <button
          type="button"
          onClick={() => setActiveTab("COURSES")}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === "COURSES"
              ? "border-[#1B365D] text-[#1B365D]"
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
              ? "border-[#1B365D] text-[#1B365D]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <DocumentCheckIcon className="w-4 h-4" />
          Curriculum Subjects ({subjects.length})
        </button>
      </div>

      {activeTab === "COURSES" && (
        <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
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
                  <tr key={crs.courseId} className="hover:bg-[#F9F8F5]/80 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-500">
                      #{crs.courseId}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#141B24]">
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
        <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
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
                  <tr key={sub.subjectId} className="hover:bg-[#F9F8F5]/80 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#1B365D]">
                      {sub.subjectCode}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#141B24]">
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
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-base font-bold text-[#141B24]">Add Degree Program</h2>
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
                  className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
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
                  className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Course Duration</label>
                <select
                  value={courseForm.durationYears}
                  onChange={(e) => setCourseForm({ ...courseForm, durationYears: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                >
                  <option value="4 Years">4 Years (8 Semesters)</option>
                  <option value="2 Years">2 Years (4 Semesters)</option>
                  <option value="3 Years">3 Years (6 Semesters)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-[#D9D4CA] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer"
                >
                  Create Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSubjectModalOpen && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-base font-bold text-[#141B24]">Add Syllabus Subject</h2>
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
                    className="w-full text-xs font-mono font-bold uppercase bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Semester</label>
                  <select
                    value={subjectForm.semester}
                    onChange={(e) => setSubjectForm({ ...subjectForm, semester: Number(e.target.value) })}
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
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
                  className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Target Program</label>
                <select
                  value={subjectForm.courseId}
                  onChange={(e) => setSubjectForm({ ...subjectForm, courseId: Number(e.target.value) })}
                  className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                >
                  {courses.map((crs) => (
                    <option key={crs.courseId} value={crs.courseId}>
                      {crs.branch} ({crs.courseName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-[#D9D4CA] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSubjectModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer"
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

