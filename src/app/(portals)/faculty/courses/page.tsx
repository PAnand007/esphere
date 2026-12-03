"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { readLocal, writeLocal } from "@/lib/api";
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

const INITIAL_COURSES: FacultyCourse[] = [
  {
    id: 1,
    code: "CS302",
    name: "Operating Systems & Kernel Architecture",
    department: "Computer Science & Engineering",
    semester: 5,
    section: "A",
    credits: 4,
    studentsEnrolled: 64,
    completedLectures: 34,
    totalPlannedLectures: 48,
    schedule: "Mon 11:15 AM - 12:15 PM, Wed 10:00 AM, Fri 02:00 PM",
    classroom: "Lecture Hall LH-204",
    syllabusModules: [
      { unit: 1, title: "Process Management & System Calls", completed: true, hours: 10 },
      { unit: 2, title: "CPU Scheduling Algorithms & Threads", completed: true, hours: 10 },
      { unit: 3, title: "Deadlocks & Process Synchronization", completed: true, hours: 12 },
      { unit: 4, title: "Memory Management & Paging / Segmentation", completed: false, hours: 10 },
      { unit: 5, title: "Virtual Memory, Page Replacement & File Systems", completed: false, hours: 6 },
    ],
  },
  {
    id: 2,
    code: "CS401",
    name: "Distributed Computing & Cloud Architecture",
    department: "Computer Science & Engineering",
    semester: 7,
    section: "B",
    credits: 3,
    studentsEnrolled: 58,
    completedLectures: 26,
    totalPlannedLectures: 42,
    schedule: "Tue 09:00 AM - 10:00 AM, Thu 11:15 AM",
    classroom: "Seminar Hall SH-102",
    syllabusModules: [
      { unit: 1, title: "Characterization of Distributed Systems", completed: true, hours: 8 },
      { unit: 2, title: "Remote Method Invocation & RPC Protocols", completed: true, hours: 9 },
      { unit: 3, title: "Consensus Algorithms & Paxos / Raft", completed: false, hours: 11 },
      { unit: 4, title: "Distributed File Systems (NFS, HDFS)", completed: false, hours: 8 },
      { unit: 5, title: "Cloud Virtualization & Container Orchestration", completed: false, hours: 6 },
    ],
  },
  {
    id: 3,
    code: "CS303P",
    name: "Database Systems & SQL Lab Practice",
    department: "Computer Science & Engineering",
    semester: 5,
    section: "A-Batch 1",
    credits: 2,
    studentsEnrolled: 32,
    completedLectures: 14,
    totalPlannedLectures: 18,
    schedule: "Wed 02:00 PM - 05:00 PM",
    classroom: "Software Lab-3 (Block B)",
    syllabusModules: [
      { unit: 1, title: "DDL/DML Queries, Primary/Foreign Keys", completed: true, hours: 6 },
      { unit: 2, title: "Complex Joins, Nested Subqueries & Views", completed: true, hours: 6 },
      { unit: 3, title: "Stored Procedures, Triggers & ACID Transactions", completed: false, hours: 6 },
    ],
  },
];

export default function FacultyCoursesPage() {
  const [courses, setCourses] = useState<FacultyCourse[]>(INITIAL_COURSES);
  const [selectedCourseId, setSelectedCourseId] = useState<number>(1);

  useEffect(() => {
    const saved = readLocal<FacultyCourse[] | null>("edusphere_faculty_courses", null);
    if (saved) Promise.resolve().then(() => setCourses(saved));
  }, []);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const toggleModuleCompletion = (courseId: number, unitIndex: number) => {
    setCourses((prev) => {
      const updated = prev.map((crs) => {
        if (crs.id !== courseId) return crs;
        const newModules = [...crs.syllabusModules];
        newModules[unitIndex] = {
          ...newModules[unitIndex],
          completed: !newModules[unitIndex].completed,
        };
        const completedCount = newModules.filter((m) => m.completed).length;
        const totalPlanned = crs.totalPlannedLectures;
        const newCompleted = Math.round((completedCount / newModules.length) * totalPlanned);

        return {
          ...crs,
          syllabusModules: newModules,
          completedLectures: newCompleted,
        };
      });
      writeLocal("edusphere_faculty_courses", updated);
      return updated;
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Assigned Courses &amp; Curriculum Tracking
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Odd Semester 2026-27 &bull; Department of Computer Science &amp; Engineering
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/faculty/attendance"
            className="text-xs font-semibold px-3 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1.5"
          >
            <ClipboardDocumentListIcon className="w-4 h-4" />
            Mark Attendance
          </Link>
          <Link
            href="/faculty/marks"
            className="text-xs font-semibold px-3 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1.5"
          >
            <DocumentCheckIcon className="w-4 h-4" />
            Enter Internal Marks
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {courses.map((course) => {
          const progressPct = Math.round((course.completedLectures / course.totalPlannedLectures) * 100);
          const isSelected = course.id === selectedCourseId;

          return (
            <div
              key={course.id}
              onClick={() => setSelectedCourseId(course.id)}
              className={`p-5 rounded-xl border text-left cursor-pointer transition-all ${
                isSelected
                  ? "bg-blue-50/50 border-blue-600 ring-2 ring-blue-600/20 shadow-sm"
                  : "bg-white border-slate-200 hover:border-slate-300 shadow-xs"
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

              <h2 className="text-sm font-bold text-slate-900 mt-2 line-clamp-1">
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
                  <span className="font-bold text-slate-900">{progressPct}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      progressPct >= 75 ? "bg-emerald-600" : progressPct >= 50 ? "bg-blue-600" : "bg-amber-500"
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

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {selectedCourse.code}
              </span>
              <h2 className="text-base font-bold text-slate-900">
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
                className={`p-3.5 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                  module.completed
                    ? "bg-emerald-50/40 border-emerald-200 hover:bg-emerald-50"
                    : "bg-white border-slate-200 hover:bg-slate-50"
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
                    <span className="text-xs font-bold text-slate-900">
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
    </div>
  );
}

