"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { facultyApi } from "@/lib/api";
import {
  ClipboardDocumentListIcon,
  DocumentCheckIcon,
  ClockIcon,
  CheckIcon,
} from "@/components/Icons";
import { StatusBanner } from "@/components/ui/StatusBanner";

interface FacultyCourse {
  id: number;
  code: string;
  name: string;
  department: string;
  semester: number;
  section: string;
  credits: number;
  studentsEnrolled: number;
  completedLectures: number;
  totalPlannedLectures: number;
  schedule: string;
  classroom: string;
  syllabusModules: {
    unit: number;
    title: string;
    completed: boolean;
    hours: number;
  }[];
}

export default function FacultyCoursesPage() {
  const [courses, setCourses] = useState<FacultyCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number>(1);
  const [loaded, setLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    facultyApi
      .getCourses()
      .then((data) => {
        if (Array.isArray(data)) {
          setCourses(data);
          if (data.length > 0) setSelectedCourseId(data[0].id);
        }
      })
      .catch((err: unknown) => {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load assigned courses."
        );
      })
      .finally(() => setLoaded(true));
  }, []);

  const selectedCourse =
    courses.find((c) => c.id === selectedCourseId) || courses[0] || null;

  const toggleModuleCompletion = async (
    courseId: number,
    unitIndex: number
  ) => {
    const targetUnit = courses.find((c) => c.id === courseId)?.syllabusModules[
      unitIndex
    ]?.unit;
    if (targetUnit === undefined) return;
    setErrorMsg(null);
    try {
      const updatedCourse = await facultyApi.toggleCourseModule(
        courseId,
        targetUnit
      );
      setCourses((prev) =>
        prev.map((c) => (c.id === courseId ? updatedCourse : c))
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not update unit status."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Assigned Courses
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Select a course below to update unit completion and lecture hours
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/faculty/attendance"
            className="erp-btn-secondary text-xs font-semibold px-3 py-2 text-accent flex items-center gap-1.5"
          >
            <ClipboardDocumentListIcon className="w-4 h-4" />
            Mark Attendance
          </Link>
          <Link
            href="/faculty/marks"
            className="erp-btn-primary text-xs font-semibold px-3 py-2 flex items-center gap-1.5"
          >
            <DocumentCheckIcon className="w-4 h-4" />
            Enter Marks
          </Link>
        </div>
      </div>

      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      {courses.length === 0 ? (
        <div className="erp-panel p-8 text-center text-xs text-ink-muted">
          {loaded ? "No courses assigned." : "Loading assigned courses..."}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 border border-line rounded-sm bg-surface divide-y md:divide-y-0 md:divide-x divide-line">
            {courses.map((course) => {
              const progressPct = Math.round(
                (course.completedLectures /
                  Math.max(1, course.totalPlannedLectures)) *
                  100
              );
              const isSelected = selectedCourse?.id === course.id;

              return (
                <button
                  key={course.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCourseId(course.id)}
                  className={`p-5 text-left cursor-pointer border-b-2 ${
                    isSelected
                      ? "bg-surface-muted border-b-accent"
                      : "bg-surface border-b-transparent hover:bg-surface-muted/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-accent">
                      {course.code}
                    </span>
                    <span className="text-[11px] font-semibold text-ink-muted font-mono">
                      Sem {course.semester} &bull; Sec {course.section}
                    </span>
                  </div>

                  <h2 className="text-sm font-bold text-ink mt-1.5 line-clamp-1">
                    {course.name}
                  </h2>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-muted">
                    <span>{course.studentsEnrolled} students</span>
                    <span>{course.credits} credits</span>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs font-medium mb-1">
                      <span className="text-ink-muted">Syllabus</span>
                      <span className="font-mono font-bold text-ink">
                        {progressPct}%
                      </span>
                    </div>
                    <div className="w-full bg-surface-muted h-1.5 rounded-xs overflow-hidden">
                      <div
                        className="h-full bg-accent"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-ink-muted mt-1 font-mono">
                      {course.completedLectures}/{course.totalPlannedLectures}{" "}
                      lectures
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedCourse && (
            <div className="erp-ledger">
              <div className="p-5 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-muted">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="erp-stamp erp-stamp-accent font-mono">
                      {selectedCourse.code}
                    </span>
                    <h2 className="text-base font-bold text-ink">
                      {selectedCourse.name}
                    </h2>
                  </div>
                  <p className="text-xs text-ink-muted mt-1 flex flex-wrap items-center gap-2.5">
                    <span>Section {selectedCourse.section}</span>
                    <span>&bull;</span>
                    <span>{selectedCourse.classroom}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1 font-medium text-ink">
                      <ClockIcon className="w-3.5 h-3.5 text-ink-muted" />
                      {selectedCourse.schedule}
                    </span>
                  </p>
                </div>

                <div className="text-xs font-mono font-semibold text-ink-muted">
                  {selectedCourse.studentsEnrolled} students registered
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-xs font-bold uppercase text-ink-muted tracking-wider mb-3">
                  Syllabus Units
                </h3>

                <div className="divide-y divide-line-subtle border border-line rounded-sm">
                  {selectedCourse.syllabusModules.map((module, idx) => (
                    <button
                      key={module.unit}
                      type="button"
                      aria-pressed={module.completed}
                      onClick={() =>
                        void toggleModuleCompletion(selectedCourse.id, idx)
                      }
                      className="w-full p-3.5 flex items-center justify-between text-left bg-surface hover:bg-surface-muted cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-sm flex items-center justify-center border ${
                            module.completed
                              ? "bg-accent border-accent text-white"
                              : "border-line bg-surface"
                          }`}
                        >
                          {module.completed && (
                            <CheckIcon className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-ink block">
                            Unit {module.unit}: {module.title}
                          </span>
                          <span className="text-[11px] text-ink-muted block mt-0.5 font-mono">
                            {module.hours} lecture hours
                          </span>
                        </div>
                      </div>

                      <span
                        className={`erp-stamp ${
                          module.completed ? "erp-stamp-ok" : "erp-stamp-warn"
                        }`}
                      >
                        {module.completed ? "Completed" : "In Progress"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
