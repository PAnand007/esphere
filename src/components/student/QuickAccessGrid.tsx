"use client";

import React from "react";
import {
  CalendarIcon,
  ClipboardDocumentListIcon,
  DocumentCheckIcon,
  CreditCardIcon,
  IdentificationIcon,
} from "@/components/Icons";

export function QuickAccessGrid() {
  const quickAccessItems = [
    { title: "Timetable", desc: "Weekly class schedule", icon: CalendarIcon, href: "#timetable" },
    { title: "Internal Marks", desc: "Tests & assignments", icon: ClipboardDocumentListIcon, href: "#marks" },
    { title: "Exam Timetable", desc: "Mid & End Sem dates", icon: DocumentCheckIcon, href: "#exam-dates" },
    { title: "Assignments", desc: "2 submissions pending", icon: ClipboardDocumentListIcon, href: "#assignments" },
    { title: "Fee Receipts", desc: "Download paid receipts", icon: CreditCardIcon, href: "#receipts" },
    { title: "Digital ID Card", desc: "Barcode & details", icon: IdentificationIcon, href: "#id-card" },
  ];

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
      <div className="mb-4">
        <h2 className="text-base font-bold text-slate-900">
          Quick Access Modules
        </h2>
        <p className="text-xs text-slate-500">
          Frequently accessed academic tools and student resources
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {quickAccessItems.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.title}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                alert(`Navigating to ${item.title} module.`);
              }}
              className="p-4 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-600 hover:shadow-xs transition flex flex-col items-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-900 mt-2.5">
                {item.title}
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5">
                {item.desc}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

