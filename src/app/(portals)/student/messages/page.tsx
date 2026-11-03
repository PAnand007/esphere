import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Messages & Alerts | College ERP Portal",
  description: "Direct notifications and communication from faculty and departments.",
};

export default function MessagesPage() {
  const messages = [
    { sender: "Attendance Cell", title: "Attendance Marked: Operating Systems", time: "10:30 AM", unread: true, body: "Your attendance for OS lecture on 01 Nov 2026 has been marked as PRESENT by Dr. Anita Verma." },
    { sender: "Prof. K. Rao (CSE)", title: "Assignment 2 Posted in Data Structures", time: "Yesterday", unread: true, body: "Assignment 2 on Graph Traversal & Dijkstra's Algorithm has been uploaded. Submission deadline: 15 Nov." },
    { sender: "Exam Controller Office", title: "Internal Marks Verified", time: "28 Oct", unread: false, body: "Your sessional test marks for Semester 5 have been verified by the department scrutiny committee." },
    { sender: "Placement Cell", title: "Upcoming Pre-Placement Talk: CloudTech", time: "25 Oct", unread: false, body: "CloudTech Solutions will be conducting a virtual pre-placement talk for 3rd Year CSE/IT students on Friday." },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Messages & Academic Inbox
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Direct alerts from professors, exam cell, and department coordinators
        </p>
      </div>

      <div className="space-y-3">
        {messages.map((m) => (
          <div
            key={m.title}
            className={`p-5 rounded-xl border transition ${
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
      </div>
    </div>
  );
}

