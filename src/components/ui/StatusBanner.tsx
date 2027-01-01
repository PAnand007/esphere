"use client";

import React from "react";
import { CheckIcon } from "@/components/Icons";

interface StatusBannerProps {
  tone: "ok" | "err" | "warn";
  children: React.ReactNode;
}

export function StatusBanner({ tone, children }: StatusBannerProps) {
  const cls =
    tone === "ok"
      ? "erp-stamp-ok"
      : tone === "warn"
      ? "erp-stamp-warn"
      : "erp-stamp-err";

  return (
    <div
      role={tone === "err" ? "alert" : "status"}
      aria-live="polite"
      className={`p-3.5 ${cls} rounded-sm text-xs font-semibold flex items-center gap-2`}
    >
      {tone === "ok" && <CheckIcon className="w-4 h-4 shrink-0" />}
      <div className="flex-1">{children}</div>
    </div>
  );
}
