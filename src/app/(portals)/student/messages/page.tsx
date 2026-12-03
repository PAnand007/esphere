"use client";

import React, { useState } from "react";

const INITIAL_MESSAGES = [
  { id: 1, sender: "Attendance Cell", title: "Attendance Marked: Operating Systems", time: "10:30 AM", unread: true, body: "Your attendance for OS lecture on 01 Nov 2026 has been marked as PRESENT by Dr. Anita Verma." },
  { id: 2, sender: "Prof. K. Rao (CSE)", title: "Assignment 2 Posted in Data Structures", time: "Yesterday", unread: true, body: "Assignment 2 on Graph Traversal & Dijkstra's Algorithm has been uploaded. Submission deadline: 15 Nov." },
  { id: 3, sender: "Exam Controller Office", title: "Internal Marks Verified", time: "28 Oct", unread: false, body: "Your sessional test marks for Semester 5 have been verified by the department scrutiny committee." },
  { id: 4, sender: "Placement Cell", title: "Upcoming Pre-Placement Talk: CloudTech", time: "25 Oct", unread: false, body: "CloudTech Solutions will be conducting a virtual pre-placement talk for 3rd Year CSE/IT students on Friday." },
];

export default function MessagesPage() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [filter, setFilter] = useState<"ALL" | "UNREAD">("ALL");

  const markRead = (id: number) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, unread: false } : m)));
  };

  const visible = filter === "UNREAD" ? messages.filter((m) => m.unread) : messages;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Messages & Academic Inbox
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Direct alerts from professors, exam cell, and department coordinators (click a message to mark read)
          </p>
        </div>
        <div className="flex gap-2">
          {(["ALL", "UNREAD"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                filter === tab ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200"
              }`}
            >
              {tab === "ALL" ? "All" : `Unread (${messages.filter((m) => m.unread).length})`}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {visible.map((m) => (
          <div
            key={m.id}
            onClick={() => markRead(m.id)}
            className={`p-5 rounded-xl border transition cursor-pointer ${
              m.unread
                ? "bg-white border-blue-300 shadow-xs ring-1 ring-blue-100"
                : "bg-white border-slate-200 shadow-xs hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">{m.sender}</span>
                {m.unread && (
                  <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
                )}
              </div>
              <span className="text-[11px] text-slate-400 font-mono">{m.time}</span>
            </div>
            <h2 className="text-xs font-bold text-blue-900 mt-1">{m.title}</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{m.body}</p>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
            No unread messages.
          </div>
        )}
      </div>
    </div>
  );
}

