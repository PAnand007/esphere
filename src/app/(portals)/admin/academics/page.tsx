"use client";

import React, { useState, useEffect } from "react";
import {
  PlusIcon,
  TrashIcon,
  AcademicCapIcon,
  DocumentCheckIcon,
} from "@/components/Icons";
import { adminApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
  const [loaded, setLoaded] = useState(false);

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

  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [cData, sData] = await Promise.all([
          adminApi.getCourses(),
          adminApi.getSubjects(),
        ]);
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
            setSubjectForm((prev) => ({
              ...prev,
              courseId: prev.courseId || cData[0].courseId,
            }));
          }
        }
        if (Array.isArray(sData)) {
          setSubjects(
            sData.map((s: any) => ({
              subjectId: s.subjectId,
              subjectCode: s.subjectCode,
              subjectName: s.subjectName,
              semester: s.semester || 1,
              courseName:
                s.course?.branch || s.course?.courseName || "Unassigned",
              courseId: s.course?.courseId || 0,
            }))
          );
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load curriculum."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadData();
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.branch.trim()) return;
    setErrorMsg(null);
    setBanner(null);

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
      setBanner(
        `Added degree program: ${newCourse.courseName} (${newCourse.branch}).`
      );
      setCourseForm({
        courseName: "Bachelor of Technology (B.Tech)",
        branch: "",
        durationYears: "4 Years",
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not create degree program."
      );
    }
  };

  const handleDeleteCourse = async (id: number, name: string) => {
    if (!window.confirm(`Delete program "${name}"?`)) return;
    setErrorMsg(null);
    setBanner(null);
    try {
      await adminApi.deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c.courseId !== id));
      setBanner(`Removed degree program.`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not remove degree program."
      );
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.subjectCode.trim() || !subjectForm.subjectName.trim())
      return;
    setErrorMsg(null);
    setBanner(null);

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
        courseName:
          created.course?.branch ||
          created.course?.courseName ||
          "Unassigned",
      };
      setSubjects((prev) => [...prev, newSubject]);
      setIsSubjectModalOpen(false);
      setBanner(`Added subject ${newSubject.subjectCode}.`);
      setSubjectForm({
        subjectCode: "",
        subjectName: "",
        semester: 5,
        courseId: courses[0]?.courseId || 1,
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not create subject."
      );
    }
  };

  const handleDeleteSubject = async (id: number, code: string) => {
    if (!window.confirm(`Delete subject ${code} from curriculum?`)) return;
    setErrorMsg(null);
    setBanner(null);
    try {
      await adminApi.deleteSubject(id);
      setSubjects((prev) => prev.filter((s) => s.subjectId !== id));
      setBanner(`Removed subject ${code}.`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not remove subject."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Academics &amp; Curriculum
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Degree programs, specializations, and semester subjects
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "COURSES" ? (
            <button
              type="button"
              onClick={() => setIsCourseModalOpen(true)}
              className="erp-btn-primary text-xs font-bold px-4 py-2 flex items-center gap-1.5"
            >
              <PlusIcon className="w-4 h-4" />
              Add Program
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsSubjectModalOpen(true)}
              className="erp-btn-primary text-xs font-bold px-4 py-2 flex items-center gap-1.5"
            >
              <PlusIcon className="w-4 h-4" />
              Add Subject
            </button>
          )}
        </div>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="flex border-b border-line gap-4" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "COURSES"}
          onClick={() => setActiveTab("COURSES")}
          className={`pb-3 text-xs font-bold border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === "COURSES"
              ? "border-accent text-accent"
              : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          <AcademicCapIcon className="w-4 h-4" />
          Degree Programs ({courses.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "SUBJECTS"}
          onClick={() => setActiveTab("SUBJECTS")}
          className={`pb-3 text-xs font-bold border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === "SUBJECTS"
              ? "border-accent text-accent"
              : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          <DocumentCheckIcon className="w-4 h-4" />
          Subjects ({subjects.length})
        </button>
      </div>

      {activeTab === "COURSES" && (
        <div className="erp-ledger">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="erp-table-head">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Degree Program</th>
                  <th className="px-4 py-3">Branch / Specialization</th>
                  <th className="px-4 py-3 text-center">Duration</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {courses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-ink-muted">
                      {loaded
                        ? "No degree programs added."
                        : "Loading programs..."}
                    </td>
                  </tr>
                ) : (
                  courses.map((crs) => (
                    <tr key={crs.courseId} className="hover:bg-surface-muted">
                      <td className="px-4 py-3 font-mono font-bold text-ink-muted">
                        #{crs.courseId}
                      </td>
                      <td className="px-4 py-3 font-bold text-ink">
                        {crs.courseName}
                      </td>
                      <td className="px-4 py-3 text-ink">{crs.branch}</td>
                      <td className="px-4 py-3 text-center font-mono text-ink-muted">
                        {crs.durationYears}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            void handleDeleteCourse(crs.courseId, crs.branch)
                          }
                          className="p-1.5 text-ink-muted hover:text-err rounded-sm cursor-pointer"
                          title="Delete program"
                          aria-label={`Delete ${crs.branch}`}
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "SUBJECTS" && (
        <div className="erp-ledger">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="erp-table-head">
                <tr>
                  <th className="px-4 py-3">Subject Code</th>
                  <th className="px-4 py-3">Subject Title</th>
                  <th className="px-4 py-3">Program / Branch</th>
                  <th className="px-4 py-3 text-center">Semester</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {subjects.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-ink-muted">
                      {loaded ? "No subjects configured." : "Loading subjects..."}
                    </td>
                  </tr>
                ) : (
                  subjects.map((sub) => (
                    <tr key={sub.subjectId} className="hover:bg-surface-muted">
                      <td className="px-4 py-3 font-mono font-bold text-accent">
                        {sub.subjectCode}
                      </td>
                      <td className="px-4 py-3 font-bold text-ink">
                        {sub.subjectName}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {sub.courseName}
                      </td>
                      <td className="px-4 py-3 text-center font-mono font-bold text-ink">
                        Sem {sub.semester}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            void handleDeleteSubject(
                              sub.subjectId,
                              sub.subjectCode
                            )
                          }
                          className="p-1.5 text-ink-muted hover:text-err rounded-sm cursor-pointer"
                          title="Delete subject"
                          aria-label={`Delete ${sub.subjectCode}`}
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        title="Add Degree Program"
      >
        <form onSubmit={handleCreateCourse} className="p-5 space-y-4 text-xs">
          <div>
            <label
              htmlFor="crs-degree"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Degree Program
            </label>
            <select
              id="crs-degree"
              value={courseForm.courseName}
              onChange={(e) =>
                setCourseForm({ ...courseForm, courseName: e.target.value })
              }
              className="erp-input text-xs"
            >
              <option value="Bachelor of Technology (B.Tech)">
                Bachelor of Technology (B.Tech)
              </option>
              <option value="Master of Technology (M.Tech)">
                Master of Technology (M.Tech)
              </option>
              <option value="Master of Computer Applications (MCA)">
                Master of Computer Applications (MCA)
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="crs-branch"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Branch / Specialization
            </label>
            <input
              id="crs-branch"
              type="text"
              required
              placeholder="Electrical & Electronics Engineering"
              value={courseForm.branch}
              onChange={(e) =>
                setCourseForm({ ...courseForm, branch: e.target.value })
              }
              className="erp-input text-xs"
            />
          </div>

          <div>
            <label
              htmlFor="crs-dur"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Duration
            </label>
            <select
              id="crs-dur"
              value={courseForm.durationYears}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  durationYears: e.target.value,
                })
              }
              className="erp-input text-xs"
            >
              <option value="4 Years">4 Years (8 Semesters)</option>
              <option value="2 Years">2 Years (4 Semesters)</option>
              <option value="3 Years">3 Years (6 Semesters)</option>
            </select>
          </div>

          <div className="pt-3 border-t border-line flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCourseModalOpen(false)}
              className="erp-btn-secondary px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="erp-btn-primary px-4 py-2 font-bold">
              Create Program
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        title="Add Subject"
      >
        <form onSubmit={handleCreateSubject} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sub-code"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Subject Code
              </label>
              <input
                id="sub-code"
                type="text"
                required
                placeholder="CS405"
                value={subjectForm.subjectCode}
                onChange={(e) =>
                  setSubjectForm({
                    ...subjectForm,
                    subjectCode: e.target.value,
                  })
                }
                className="erp-input text-xs font-mono font-bold uppercase"
              />
            </div>
            <div>
              <label
                htmlFor="sub-sem"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Semester
              </label>
              <select
                id="sub-sem"
                value={subjectForm.semester}
                onChange={(e) =>
                  setSubjectForm({
                    ...subjectForm,
                    semester: Number(e.target.value),
                  })
                }
                className="erp-input text-xs"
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
            <label
              htmlFor="sub-name"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Subject Name
            </label>
            <input
              id="sub-name"
              type="text"
              required
              placeholder="Compiler Design"
              value={subjectForm.subjectName}
              onChange={(e) =>
                setSubjectForm({
                  ...subjectForm,
                  subjectName: e.target.value,
                })
              }
              className="erp-input text-xs"
            />
          </div>

          <div>
            <label
              htmlFor="sub-prog"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Target Program
            </label>
            <select
              id="sub-prog"
              value={subjectForm.courseId}
              onChange={(e) =>
                setSubjectForm({
                  ...subjectForm,
                  courseId: Number(e.target.value),
                })
              }
              className="erp-input text-xs"
            >
              {courses.map((crs) => (
                <option key={crs.courseId} value={crs.courseId}>
                  {crs.branch} ({crs.courseName})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 border-t border-line flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsSubjectModalOpen(false)}
              className="erp-btn-secondary px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="erp-btn-primary px-4 py-2 font-bold">
              Save Subject
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
