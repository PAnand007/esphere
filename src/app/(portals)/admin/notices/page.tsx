"use client";

import React, { useState, useEffect } from "react";
import {
  BellIcon,
  PlusIcon,
  TrashIcon,
  CheckIcon,
  CalendarIcon,
  XMarkIcon,
} from "@/components/Icons";
import { adminApi, readLocal, writeLocal } from "@/lib/api";

interface AdminNoticeItem {
  id: number;
  title: string;
  description: string;
  targetRole: "ALL" | "STUDENT" | "FACULTY";
  createdBy: string;
  createdAt: string;
  urgent: boolean;
}

const INITIAL_ADMIN_NOTICES: AdminNoticeItem[] = [
  {
    id: 1,
    title: "Odd Semester 2026-27 End-Sem Examination Schedule Published",
    description:
      "All undergraduate and postgraduate end-semester theory examinations are slated to begin from 01 Dec 2026. Hall tickets will be available for download from 20 Nov 2026 on the student portal.",
    targetRole: "ALL",
    createdBy: "Office of Registrar",
    createdAt: "01 Nov 2026",
    urgent: true,
  },
  {
    id: 2,
    title: "Mandatory Submission of CIE-2 Internal Scores & Attendance Roster",
    description:
      "All department faculty must lock and upload internal marks before 10 Nov 2026, 5:00 PM. Portal will automatically freeze and lock submissions thereafter.",
    targetRole: "FACULTY",
    createdBy: "Dean of Academic Affairs",
    createdAt: "29 Oct 2026",
    urgent: true,
  },
  {
    id: 3,
    title: "National Level Hackathon & Techfest 'Innova 2026' Registrations",
    description:
      "Annual technical symposium Innova 2026 will be hosted from 18-20 Nov. Students are encouraged to register their team project exhibits with the Innovation Cell.",
    targetRole: "STUDENT",
    createdBy: "Student Affairs Committee",
    createdAt: "25 Oct 2026",
    urgent: false,
  },
  {
    id: 4,
    title: "Campus Library Timing Extended for Exam Preparation",
    description:
      "The Central University Library will remain open until 11:00 PM on all working days and Saturdays through the month of November and December.",
    targetRole: "ALL",
    createdBy: "Chief Librarian",
    createdAt: "20 Oct 2026",
    urgent: false,
  },
];

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<AdminNoticeItem[]>(INITIAL_ADMIN_NOTICES);
  const [filterRole, setFilterRole] = useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    targetRole: "ALL" as AdminNoticeItem["targetRole"],
    urgent: false,
  });

  useEffect(() => {
    const saved = readLocal<AdminNoticeItem[] | null>("edusphere_admin_notices", null);
    if (saved) Promise.resolve().then(() => setNotices(saved));
    async function loadNotices() {
      try {
        const data = await adminApi.getNotices();
        if (data && Array.isArray(data) && data.length > 0) {
          const mapped: AdminNoticeItem[] = data.map((n: any) => ({
            id: n.noticeId,
            title: n.title,
            description: n.description || "",
            targetRole: n.targetRole || "ALL",
            createdBy: n.createdBy || "Central Admin",
            createdAt: n.createdAt ? new Date(n.createdAt).toLocaleDateString() : "Today",
            urgent: false,
          }));
          setNotices(mapped);
        }
      } catch {
      }
    }
    loadNotices();
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) return;

    try {
      await adminApi.createNotice({
        title: formData.title,
        description: formData.description,
        targetRole: formData.targetRole,
      });
    } catch {
    }

    const newNotice: AdminNoticeItem = {
      id: Date.now(),
      title: formData.title,
      description: formData.description,
      targetRole: formData.targetRole,
      createdBy: "Central Administration",
      createdAt: "Today",
      urgent: formData.urgent,
    };

    setNotices((prev) => {
      const updated = [newNotice, ...prev];
      writeLocal("edusphere_admin_notices", updated);
      return updated;
    });
    setIsModalOpen(false);
    showNotification(`Campus notice broadcasted to ${formData.targetRole === "ALL" ? "Entire Campus" : formData.targetRole + "S"}.`);
    setFormData({ title: "", description: "", targetRole: "ALL", urgent: false });
  };

  const handleDelete = async (id: number, title: string) => {
    if (!window.confirm(`Delete circular "${title}"?`)) return;

    try {
      await adminApi.deleteNotice(id);
    } catch {
    }

    setNotices((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      writeLocal("edusphere_admin_notices", updated);
      return updated;
    });
    showNotification(`Notice removed from broadcast feed.`);
  };

  const filteredNotices = notices.filter((n) => {
    if (filterRole === "ALL") return true;
    return n.targetRole === filterRole;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Campus Broadcast &amp; Official Notices
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Endpoint: <code className="bg-slate-100 text-blue-700 px-1 py-0.5 rounded font-mono text-xs">/api/admin/notices</code> &bull; Real-time notifications dispatched to student and faculty portals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="text-xs font-bold px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          Broadcast New Notice
        </button>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600" />
          {notification}
        </div>
      )}

      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {[
          { label: "All Broadcasts", val: "ALL" },
          { label: "Student Announcements", val: "STUDENT" },
          { label: "Faculty Circulars", val: "FACULTY" },
        ].map((tab) => (
          <button
            key={tab.val}
            type="button"
            onClick={() => setFilterRole(tab.val)}
            className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              filterRole === tab.val
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredNotices.map((notice) => (
          <div
            key={notice.id}
            className={`bg-white rounded-xl border p-5 transition-shadow shadow-xs hover:shadow-sm ${
              notice.urgent ? "border-l-4 border-l-rose-500 border-slate-200" : "border-slate-200"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
                    notice.targetRole === "ALL"
                      ? "bg-purple-100 text-purple-800 border-purple-200"
                      : notice.targetRole === "STUDENT"
                      ? "bg-blue-100 text-blue-800 border-blue-200"
                      : "bg-indigo-100 text-indigo-800 border-indigo-200"
                  }`}
                >
                  Audience: {notice.targetRole}
                </span>

                {notice.urgent && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500 text-white">
                    Urgent Notice
                  </span>
                )}

                <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  {notice.createdAt}
                </span>
              </div>

              <span className="text-xs font-semibold text-slate-500">
                Issued by: <span className="text-slate-800">{notice.createdBy}</span>
              </span>
            </div>

            <h2 className="text-base font-bold text-slate-900 mt-2">
              {notice.title}
            </h2>

            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {notice.description}
            </p>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Notice Reference #{notice.id}
              </span>

              <button
                type="button"
                onClick={() => handleDelete(notice.id, notice.title)}
                className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <TrashIcon className="w-4 h-4" />
                Remove Broadcast
              </button>
            </div>
          </div>
        ))}

        {filteredNotices.length === 0 && (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-xs">
            No notices match the selected audience filter.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-base font-bold text-slate-900">Broadcast Campus Notice</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBroadcast} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Notice Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Schedule for Mid-Term Examination 2026"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Target Audience</label>
                  <select
                    value={formData.targetRole}
                    onChange={(e) => setFormData({ ...formData, targetRole: e.target.value as AdminNoticeItem["targetRole"] })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="ALL">Entire Campus (All Users)</option>
                    <option value="STUDENT">Students Only</option>
                    <option value="FACULTY">Faculty &amp; Staff Only</option>
                  </select>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.urgent}
                      onChange={(e) => setFormData({ ...formData, urgent: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    Mark as Urgent Notice
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Notice Content</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Enter complete notice announcement details..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600 leading-relaxed"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <BellIcon className="w-4 h-4" />
                  Publish Circular
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

