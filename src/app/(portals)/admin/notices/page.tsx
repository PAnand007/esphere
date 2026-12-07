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
import { adminApi } from "@/lib/api";

interface AdminNoticeItem {
  id: number;
  title: string;
  description: string;
  targetRole: "ALL" | "STUDENT" | "FACULTY";
  createdBy: string;
  createdAt: string;
  urgent: boolean;
}

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<AdminNoticeItem[]>([]);
  const [filterRole, setFilterRole] = useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    targetRole: "ALL" as AdminNoticeItem["targetRole"],
    urgent: false,
  });

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  useEffect(() => {
    async function loadNotices() {
      try {
        const data = await adminApi.getNotices();
        if (Array.isArray(data)) {
          setNotices(
            data.map((n: any) => ({
              id: n.noticeId,
              title: n.title,
              description: n.description || "",
              targetRole: n.targetRole || "ALL",
              createdBy: n.createdBy || "Central Admin",
              createdAt: n.createdAt ? new Date(n.createdAt).toLocaleDateString() : "Today",
              urgent: Boolean(n.urgent),
            }))
          );
        }
      } catch (err: unknown) {
        showNotification(err instanceof Error ? err.message : "Failed to load notices.");
      }
    }
    loadNotices();
  }, []);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) return;

    try {
      const createdNotice = await adminApi.createNotice({
        title: formData.title,
        description: formData.description,
        targetRole: formData.targetRole,
        urgent: formData.urgent,
      });
      const newNotice: AdminNoticeItem = {
        id: createdNotice.noticeId,
        title: createdNotice.title,
        description: createdNotice.description || formData.description,
        targetRole: createdNotice.targetRole || formData.targetRole,
        createdBy: createdNotice.createdBy || "Central Administration",
        createdAt: "Today",
        urgent: Boolean(createdNotice.urgent ?? formData.urgent),
      };
      setNotices((prev) => [newNotice, ...prev]);
      setIsModalOpen(false);
      showNotification(`Campus notice broadcasted to ${formData.targetRole === "ALL" ? "Entire Campus" : formData.targetRole + "S"}.`);
      setFormData({ title: "", description: "", targetRole: "ALL", urgent: false });
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to broadcast notice.");
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!window.confirm(`Delete circular "${title}"?`)) return;

    try {
      await adminApi.deleteNotice(id);
      setNotices((prev) => prev.filter((n) => n.id !== id));
      showNotification(`Notice removed from broadcast feed.`);
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to delete notice.");
    }
  };

  const filteredNotices = notices.filter((n) => {
    if (filterRole === "ALL") return true;
    return n.targetRole === filterRole;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Campus Broadcast &amp; Official Notices
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Circulars published to student and faculty portals
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="text-xs font-bold px-4 py-2.5 bg-[#1B365D] text-white rounded hover:bg-[#142947] transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          Broadcast New Notice
        </button>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600" />
          {notification}
        </div>
      )}

      <div className="flex items-center gap-2 border-b border-[#D9D4CA] pb-2">
        {[
          { label: "All Broadcasts", val: "ALL" },
          { label: "Student Announcements", val: "STUDENT" },
          { label: "Faculty Circulars", val: "FACULTY" },
        ].map((tab) => (
          <button
            key={tab.val}
            type="button"
            onClick={() => setFilterRole(tab.val)}
            className={`text-xs font-bold px-3 py-1.5 rounded border transition-colors cursor-pointer ${filterRole === tab.val
              ? "bg-[#1B365D] text-white border-[#1B365D]"
              : "bg-white text-slate-600 border-[#D9D4CA] hover:bg-[#F9F8F5]"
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
            className={`bg-white rounded border p-5 hover: ${notice.urgent ? "border-l-4 border-l-rose-500 border-[#D9D4CA]" : "border-[#D9D4CA]"
              }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${notice.targetRole === "ALL"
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

            <h2 className="text-base font-bold text-[#141B24] mt-2">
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
          <div className="bg-white p-8 rounded border border-[#D9D4CA] text-center text-slate-500 text-xs">
            No notices match the selected audience filter.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-lg w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-base font-bold text-[#141B24]">Broadcast Campus Notice</h2>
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
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Target Audience</label>
                  <select
                    value={formData.targetRole}
                    onChange={(e) => setFormData({ ...formData, targetRole: e.target.value as AdminNoticeItem["targetRole"] })}
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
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
                      className="w-4 h-4 rounded text-[#1B365D] border-slate-300 focus:ring-blue-500"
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
                  className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D] leading-relaxed"
                />
              </div>

              <div className="pt-3 border-t border-[#D9D4CA] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer flex items-center gap-1.5"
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

