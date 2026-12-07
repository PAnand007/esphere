"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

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
  const [filter, setFilter] = useState<"ALL" | "UNREAD">("ALL");

  useEffect(() => {
    async function loadMessages() {
      try {
        const data = await studentApi.getMessages();
        if (Array.isArray(data)) {
          setMessages(data);
        }
      } catch {
      } finally {
        setLoaded(true);
      }
    }
    loadMessages();
  }, []);

  const markRead = async (id: number) => {
    try {
      await studentApi.markMessageRead(id);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, unread: false } : m)));
    } catch {
    }
  };

  const visible = filter === "UNREAD" ? messages.filter((m) => m.unread) : messages;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Messages &amp; Academic Inbox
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
              className={`px-3 py-1.5 rounded text-xs font-bold border cursor-pointer ${
                filter === tab ? "bg-[#1B365D] text-white border-[#1B365D]" : "bg-white text-slate-600 border-[#D9D4CA]"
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
            className={`p-5 rounded border transition cursor-pointer ${
              m.unread
                ? "bg-white border-blue-300 ring-1 ring-blue-100"
                : "bg-white border-[#D9D4CA] hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#141B24]">{m.sender}</span>
                {m.unread && (
                  <span className="w-2 h-2 rounded-sm bg-[#1B365D] inline-block"></span>
                )}
              </div>
              <span className="text-[11px] text-slate-400 font-mono">{m.time}</span>
            </div>
            <h2 className="text-xs font-bold text-blue-900 mt-1">{m.title}</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{m.body}</p>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="bg-white p-8 rounded border border-[#D9D4CA] text-center text-xs text-slate-500">
            {loaded ? (filter === "UNREAD" ? "No unread messages." : "Inbox is empty.") : "Loading messages..."}
          </div>
        )}
      </div>
    </div>
  );
}
