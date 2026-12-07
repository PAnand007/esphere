"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { studentApi } from "@/lib/api";

interface IdCardState {
  name: string;
  rollNo: string;
  course: string;
  year: string;
  batch: string;
  phoneNo: string;
  dateOfBirth: string;
  address: string;
  photoUrl: string;
}

function isSafePhoto(raw: string): boolean {
  const val = raw.trim();
  return (
    val.startsWith("https://") ||
    val.startsWith("http://") ||
    val.startsWith("/")
  );
}

export default function IDCardPage() {
  const [card, setCard] = useState<IdCardState | null>(null);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const p = await studentApi.getProfile();
        if (p) {
          const yr = p.currentYear;
          setCard({
            name: p.user?.name || p.rollNo || "-",
            rollNo: p.rollNo || "-",
            course:
              p.course?.branch ||
              p.course?.courseName ||
              "Enrolled Program",
            year: yr ? `Year ${yr}` : "-",
            batch: p.batch || "-",
            phoneNo: p.phoneNo || "-",
            dateOfBirth: p.dateOfBirth || "-",
            address: p.address || "-",
            photoUrl: p.photoUrl || "",
          });
          setPhotoBroken(false);
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load student identity card."
        );
      }
    }
    void loadProfile();
  }, []);

  const handleDownloadPdf = async () => {
    setErrorMsg(null);
    setDownloading(true);
    try {
      await studentApi.downloadIdCardPdf();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message}. Use browser print if PDF is unavailable.`
          : "Could not download PDF."
      );
    } finally {
      setDownloading(false);
    }
  };

  const initials = card
    ? card.name
        .trim()
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "--"
    : "--";

  const showPhoto = card && isSafePhoto(card.photoUrl) && !photoBroken;

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#141B24] tracking-tight">
          Student Identity Card
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Valid for Library, Examination Hall, and Campus Access
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-900 rounded-sm text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-sm border border-[#C9C3B8] overflow-hidden">
        <div className="bg-[#1B365D] text-white p-5 text-center border-b border-[#142947]">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-200">
            ABC Institute of Technology
          </div>
          <div className="text-base font-bold tracking-wide mt-0.5">
            STUDENT IDENTITY CARD
          </div>
        </div>

        <div className="p-6 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-28 h-32 rounded-sm bg-[#F4F2ED] border border-[#C9C3B8] flex flex-col items-center justify-center text-slate-500 shrink-0 overflow-hidden">
            {showPhoto ? (
              <Image
                src={card.photoUrl.trim()}
                alt={card.name}
                width={112}
                height={128}
                unoptimized
                onError={() => setPhotoBroken(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <div className="w-16 h-16 rounded-sm bg-[#E5E0D5] border border-[#D9D4CA] flex items-center justify-center font-bold text-lg text-[#1B365D]">
                  {initials}
                </div>
                <span className="text-[10px] text-slate-600 font-semibold mt-2 uppercase tracking-wider">
                  Portrait
                </span>
              </>
            )}
          </div>

          <div className="flex-1 space-y-2.5 text-xs text-center sm:text-left w-full">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                Student Name
              </span>
              <span className="text-base font-bold text-[#141B24]">
                {card ? card.name : "Loading..."}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                Roll Number
              </span>
              <span className="font-mono font-bold text-[#1B365D] text-sm">
                {card ? card.rollNo : "—"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Course
                </span>
                <span className="font-bold text-[#141B24]">
                  {card ? card.course : "—"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Academic Year
                </span>
                <span className="font-bold text-[#141B24]">
                  {card ? card.year : "—"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Batch
                </span>
                <span className="font-mono text-[#141B24]">
                  {card ? card.batch : "—"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Phone
                </span>
                <span className="font-mono text-[#141B24]">
                  {card ? card.phoneNo : "—"}
                </span>
              </div>
            </div>
            {card && card.address !== "-" && (
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Address
                </span>
                <span className="text-slate-700">{card.address}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-[#F9F8F5] px-6 py-4 border-t border-[#D9D4CA] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span className="font-mono font-bold text-[#141B24] tracking-wider">
            REG-ID: {card ? card.rollNo : "—"}
          </span>
          <span className="text-[11px] text-slate-600">
            Issuing Authority: Controller of Examinations &bull; ABC Institute
          </span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/student/profile"
          className="px-4 py-2.5 text-xs font-bold border border-[#D9D4CA] bg-white text-[#141B24] rounded-sm hover:border-[#1B365D]"
        >
          Update Photo &amp; Contact
        </Link>
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="erp-btn-primary px-5 py-2.5 text-xs font-bold disabled:opacity-50"
        >
          {downloading ? "Downloading..." : "Download PDF ID Card"}
        </button>
      </div>
    </div>
  );
}
