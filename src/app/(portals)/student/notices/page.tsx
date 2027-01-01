"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";
import { StatusBanner } from "@/components/ui/StatusBanner";

interface StudentNoticeRow {
  id: number;
  title: string;
  date: string;
  category: string;
  desc: string;
  urgent: boolean;
}

export default function NoticesPage() {
  const [notices, setNotices] = useState<StudentNoticeRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadNotices() {
      try {
        const data = await studentApi.getNotices();
        if (Array.isArray(data)) {
          setNotices(
            data.map((n: any) => ({
              id: n.noticeId,
              title: n.title,
              date: n.createdAt
                ? new Date(n.createdAt).toLocaleDateString()
                : "Recent",
              category:
                n.category ||
                (n.targetRole === "STUDENT" ? "Academic" : "Official"),
              desc: n.description || "",
              urgent: Boolean(n.urgent),
            }))
          );
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load notices."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadNotices();
  }, []);

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
          Campus Notices
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted mt-1">
          Official circulars from the Registrar and academic departments
        </p>
      </div>

      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="erp-ledger divide-y divide-line-subtle">
        {notices.length === 0 ? (
          <div className="p-8 text-center text-xs text-ink-muted">
            {loaded ? "No notices published." : "Loading notices..."}
          </div>
        ) : (
          notices.map((n) => (
            <article
              key={n.id}
              className={`p-5 ${
                n.urgent ? "border-l-4 border-l-err bg-surface-muted/40" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="erp-stamp erp-stamp-accent">
                    {n.category}
                  </span>
                  {n.urgent && (
                    <span className="erp-stamp erp-stamp-err">Urgent</span>
                  )}
                </div>
                <span className="text-xs text-ink-muted font-mono">
                  {n.date}
                </span>
              </div>
              <h2 className="text-sm font-bold text-ink mt-2">{n.title}</h2>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                {n.desc}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
