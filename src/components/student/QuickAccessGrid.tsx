"use client";

import React from "react";
import Link from "next/link";

export function QuickAccessGrid() {
  const portalSections = [
    { title: "Subject Attendance", desc: "Lecture & practical registers", href: "/student/attendance" },
    { title: "Internal Marks", desc: "Assignments & sessional scores", href: "/student/marks" },
    { title: "Exam Schedule", desc: "Mid-term & final hall seating", href: "/student/exams" },
    { title: "Fee Installments", desc: "Challan payments & PDF receipts", href: "/student/fees" },
    { title: "Campus Circulars", desc: "Departmental & exam notices", href: "/student/notices" },
    { title: "Student ID Card", desc: "Registrar identity credentials", href: "/student/idcard" },
    { title: "Faculty Messages", desc: "Department & instructor inbox", href: "/student/messages" },
    { title: "Profile & Leaves", desc: "Contact details, password & leaves", href: "/student/profile" },
  ];

  return (
    <div className="erp-panel p-5 sm:p-6">
      <div className="mb-4 pb-3 border-b border-[#ECE9E2]">
        <h2 className="text-sm font-bold text-[#141B24] uppercase tracking-wide">
          Student Portal Directory
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {portalSections.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="p-3.5 rounded-sm border border-[#D9D4CA] bg-[#F9F8F5] hover:bg-white hover:border-[#1B365D] flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-bold text-[#141B24]">{item.title}</div>
              <div className="text-[11px] text-slate-600 mt-0.5">{item.desc}</div>
            </div>
            <span className="text-[11px] font-semibold text-[#1B365D] shrink-0">Open</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
