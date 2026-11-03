"use client";

import React from "react";

export default function IDCardPage() {
  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Digital Student Identity Card
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Valid for Library, Examination Hall, and Campus Security Access
        </p>
      </div>

      {/* ID Card Graphic Container (Matches Wireframe 1.7) */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-md overflow-hidden">
        {/* Card Header */}
        <div className="bg-blue-700 text-white p-5 text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-blue-200">
            ABC Institute of Technology
          </div>
          <div className="text-base font-extrabold tracking-wide mt-0.5">
            STUDENT IDENTITY CARD
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 flex flex-col sm:flex-row items-center gap-6">
          {/* Avatar Photo */}
          <div className="w-28 h-32 rounded-xl bg-slate-100 border-2 border-slate-300 flex flex-col items-center justify-center text-slate-400 shrink-0">
            <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center font-bold text-lg text-slate-600">
              RS
            </div>
            <span className="text-[10px] text-slate-500 font-semibold mt-2">PHOTO</span>
          </div>

          {/* Student Credentials */}
          <div className="flex-1 space-y-1.5 text-xs text-center sm:text-left">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Student Name</span>
              <span className="text-base font-extrabold text-slate-900">Rahul Sharma</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Roll Number</span>
              <span className="font-mono font-bold text-blue-700 text-sm">21CS1005</span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Course</span>
                <span className="font-bold text-slate-800">B.Tech (CSE)</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Academic Year</span>
                <span className="font-bold text-slate-800">3rd Year</span>
              </div>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Academic Batch</span>
              <span className="font-medium text-slate-700">2024 – 2028</span>
            </div>
          </div>
        </div>

        {/* Barcode & Verification Footer */}
        <div className="bg-slate-50 p-5 border-t border-slate-200 flex flex-col items-center">
          {/* Native SVG Barcode representation */}
          <div className="w-48 h-10 flex items-center justify-center gap-1">
            {[4, 2, 6, 2, 3, 5, 2, 6, 3, 2, 5, 4, 2, 6, 2, 3, 5, 2, 4, 3, 6, 2].map((w, idx) => (
              <span key={idx} className="bg-slate-900 h-8 inline-block" style={{ width: `${w}px` }}></span>
            ))}
          </div>
          <span className="font-mono text-xs font-bold text-slate-700 tracking-widest mt-1">
            * 21CS1005 *
          </span>
          <span className="text-[10px] text-slate-400 mt-2 text-center">
            Authorized by Controller of Examinations &bull; ABC Institute of Technology
          </span>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={() => alert("Downloading Digital ID Card (PDF)...")}
          className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-xs transition cursor-pointer"
        >
          Download PDF ID Card
        </button>
      </div>
    </div>
  );
}
