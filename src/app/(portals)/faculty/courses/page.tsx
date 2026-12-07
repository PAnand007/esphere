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

  useEffect(() => {
    facultyApi
      .getCourses()
      .then((data) => {
        if (Array.isArray(data)) {
          setCourses(data);
          if (data.length > 0) setSelectedCourseId(data[0].id);
        }
      })
      .catch(() => {
      })
      .finally(() => setLoaded(true));
  }, []);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0] || null;

  const toggleModuleCompletion = async (courseId: number, unitIndex: number) => {
    const targetUnit = courses.find((c) => c.id === courseId)?.syllabusModules[unitIndex]?.unit;
    if (targetUnit === undefined) return;
    try {
      const updatedCourse = await facultyApi.toggleCourseModule(courseId, targetUnit);
      setCourses((prev) => prev.map((c) => (c.id === courseId ? updatedCourse : c)));
    } catch {
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Assigned Courses &amp; Curriculum Tracking
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Curriculum progress synchronized with Department records
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/faculty/attendance"
            className="text-xs font-semibold px-3 py-2 bg-blue-50 text-[#1B365D] border border-blue-200 rounded hover:bg-blue-100 transition-colors flex items-center gap-1.5"
          >
            <ClipboardDocumentListIcon className="w-4 h-4" />
            Mark Attendance
          </Link>
          <Link
            href="/faculty/marks"
            className="text-xs font-semibold px-3 py-2 bg-[#1B365D] text-white rounded hover:bg-[#142947] transition-colors flex items-center gap-1.5"
          >
            <DocumentCheckIcon className="w-4 h-4" />
            Enter Internal Marks
          </Link>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="bg-white p-8 rounded border border-[#D9D4CA] text-center text-xs text-slate-400">
          {loaded ? "No courses assigned yet." : "Loading courses..."}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {courses.map((course) => {
              const progressPct = Math.round((course.completedLectures / Math.max(1, course.totalPlannedLectures)) * 100);
              const isSelected = selectedCourse?.id === course.id;

              return (
                <div
                  key={course.id}
                  onClick={() => setSelectedCourseId(course.id)}
                  className={`p-5 rounded border text-left cursor-pointer ${
                    isSelected
                      ? "bg-blue-50/50 border-[#1B365D] ring-2 ring-blue-600/20"
                      : "bg-white border-[#D9D4CA] hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      {course.code}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      Sem {course.semester} &bull; Sec {course.section}
                    </span>
                  </div>

                  <h2 className="text-sm font-bold text-[#141B24] mt-2 line-clamp-1">
                    {course.name}
                  </h2>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                    <div>
                      <span className="text-slate-400">Enrolled: </span>
                      <span className="font-bold text-slate-800">{course.studentsEnrolled} Students</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Credits: </span>
                      <span className="font-bold text-slate-800">{course.credits} Credits</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-medium mb-1">
                      <span className="text-slate-500">Syllabus Progress</span>
                      <span className="font-bold text-[#141B24]">{progressPct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-sm overflow-hidden">
                      <div
                        className={`h-full rounded-sm duration-300 ${
                          progressPct >= 75 ? "bg-emerald-600" : progressPct >= 50 ? "bg-[#1B365D]" : "bg-amber-500"
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {course.completedLectures} of {course.totalPlannedLectures} lectures completed
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedCourse && (
            <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
              <div className="p-5 border-b border-[#D9D4CA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F9F8F5]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#1B365D] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {selectedCourse.code}
                    </span>
                    <h2 className="text-base font-bold text-[#141B24]">
                      {selectedCourse.name}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                    <span>Section: {selectedCourse.section}</span>
                    <span>&bull;</span>
                    <span>{selectedCourse.classroom}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1 font-medium text-slate-700">
                      <ClockIcon className="w-3.5 h-3.5 text-slate-500" />
                      {selectedCourse.schedule}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs bg-slate-200 text-slate-800 font-semibold px-2.5 py-1 rounded">
                    {selectedCourse.studentsEnrolled} Registered Students
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3">
                  Syllabus Units &amp; Completion Status (Click checkbox to update)
                </h3>

                <div className="space-y-2.5">
                  {selectedCourse.syllabusModules.map((module, idx) => (
                    <div
                      key={module.unit}
                      onClick={() => toggleModuleCompletion(selectedCourse.id, idx)}
                      className={`p-3.5 rounded border flex items-center justify-between cursor-pointer transition-colors ${
                        module.completed
                          ? "bg-emerald-50/40 border-emerald-200 hover:bg-emerald-50"
                          : "bg-white border-[#D9D4CA] hover:bg-[#F9F8F5]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                            module.completed
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {module.completed && <CheckIcon className="w-3.5 h-3.5" />}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-[#141B24]">
                            Unit {module.unit}: {module.title}
                          </span>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            Estimated Delivery: {module.hours} Lecture Hours
                          </span>
                        </div>
                      </div>

                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                          module.completed
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {module.completed ? "Completed" : "In Progress"}
                      </span>
                    </div>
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
