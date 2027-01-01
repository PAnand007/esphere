"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";
import { StatusBanner } from "@/components/ui/StatusBanner";

interface MessageRow {
  id: number;
  sender: string;
  title: string;
  time: string;
  unread: boolean;
  body: string;
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "UNREAD">("ALL");

  useEffect(() => {
    async function loadMessages() {
      try {
        const data = await studentApi.getMessages();
        if (Array.isArray(data)) {
          setMessages(data);
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load messages."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadMessages();
  }, []);

  const markRead = async (id: number) => {
    setErrorMsg(null);
    try {
      await studentApi.markMessageRead(id);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, unread: false } : m))
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not update message status."
      );
    }
  };

  const removeMessage = async (id: number) => {
    setErrorMsg(null);
    try {
      await studentApi.deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not delete message."
      );
    }
  };

  const visible =
    filter === "UNREAD" ? messages.filter((m) => m.unread) : messages;

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Messages
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Course, examination, and department messages
          </p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Filter messages">
          {(["ALL", "UNREAD"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={filter === tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-sm text-xs font-bold border cursor-pointer ${
                filter === tab
                  ? "bg-accent text-white border-accent"
                  : "bg-surface text-ink-muted border-line hover:bg-surface-muted hover:text-ink"
              }`}
            >
              {tab === "ALL"
                ? `All (${messages.length})`
                : `Unread (${messages.filter((m) => m.unread).length})`}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="erp-ledger divide-y divide-line-subtle">
        {visible.map((m) => (
          <div
            key={m.id}
            className={`p-5 ${
              m.unread ? "border-l-4 border-l-accent bg-surface-muted/50" : ""
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-ink">{m.sender}</span>
                {m.unread && (
                  <span className="erp-stamp erp-stamp-accent">Unread</span>
                )}
              </div>
              <span className="text-[11px] text-ink-muted font-mono">
                {m.time}
              </span>
            </div>
            <h2 className="text-xs font-bold text-accent mt-1.5">{m.title}</h2>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">
              {m.body}
            </p>
            <div className="mt-3 flex items-center gap-3">
              {m.unread && (
                <button
                  type="button"
                  onClick={() => void markRead(m.id)}
                  className="text-xs font-semibold text-accent underline hover:no-underline cursor-pointer"
                >
                  Mark as read
                </button>
              )}
              <button
                type="button"
                onClick={() => void removeMessage(m.id)}
                className="text-xs font-semibold text-err underline hover:no-underline cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="p-8 text-center text-xs text-ink-muted">
            {loaded
              ? filter === "UNREAD"
                ? "No unread messages."
                : "No messages in inbox."
              : "Loading messages..."}
          </div>
        )}
      </div>
    </div>
  );
}
