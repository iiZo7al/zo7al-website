"use client";

import { useState } from "react";
import { Check, CheckCircle2, Clock, HelpCircle, X, XCircle } from "lucide-react";
import type { SolarEventRsvp } from "@/lib/data/solar-meetings";

export default function SolarEventRsvpList({
  rsvps,
  isAr,
  onReview,
}: {
  rsvps: SolarEventRsvp[];
  isAr: boolean;
  onReview: (userId: string, approvalStatus: "approved" | "rejected") => Promise<void>;
}) {
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const attending = rsvps.filter((r) => r.status === "attending");
  const maybe = rsvps.filter((r) => r.status === "maybe");
  const notAttending = rsvps.filter((r) => r.status === "not_attending");

  if (rsvps.length === 0) {
    return (
      <div className="mt-3 rounded-xl border border-dashed border-[var(--border)] px-3 py-2 text-xs text-[var(--text-muted)]">
        {isAr ? "لا توجد ردود حضور حتى الآن." : "No RSVP responses yet."}
      </div>
    );
  }

  const handleReview = async (userId: string, approvalStatus: "approved" | "rejected") => {
    setBusyUserId(userId);
    try {
      await onReview(userId, approvalStatus);
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="mt-3 space-y-2.5 border-t border-[var(--border)] pt-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-semibold text-emerald-300">
          <CheckCircle2 size={12} />
          {isAr ? `سأحضر: ${attending.length}` : `Attending: ${attending.length}`}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-semibold text-amber-300">
          <HelpCircle size={12} />
          {isAr ? `ممكن: ${maybe.length}` : `Maybe: ${maybe.length}`}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 font-semibold text-rose-300">
          <XCircle size={12} />
          {isAr ? `لن أحضر: ${notAttending.length}` : `Not Attending: ${notAttending.length}`}
        </span>
      </div>

      <div className="space-y-2">
        {rsvps.map((r) => {
          const badge =
            r.status === "attending"
              ? {
                  label: isAr ? "سأحضر" : "Attending",
                  cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
                }
              : r.status === "maybe"
                ? {
                    label: isAr ? "ممكن" : "Maybe",
                    cls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
                  }
                : {
                    label: isAr ? "لن أحضر" : "Not Attending",
                    cls: "bg-rose-500/15 text-rose-300 border-rose-500/30",
                  };

          return (
            <div
              key={r.userId}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[var(--text)]">{r.memberName}</span>
                  {r.memberRank && (
                    <span className="text-[11px] text-[var(--text-muted)]">({r.memberRank})</span>
                  )}
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                  >
                    {badge.label}
                  </span>

                  {r.status === "not_attending" && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                        r.approvalStatus === "approved"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : r.approvalStatus === "rejected"
                            ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                            : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      }`}
                    >
                      <Clock size={10} />
                      {r.approvalStatus === "approved"
                        ? isAr
                          ? "عذر مقبول"
                          : "Excused"
                        : r.approvalStatus === "rejected"
                          ? isAr
                            ? "عذر مرفوض"
                            : "Rejected"
                          : isAr
                            ? "بانتظار القرار"
                            : "Pending"}
                    </span>
                  )}
                </div>

                {r.reason && (
                  <p className="text-xs text-[var(--text-muted)]">
                    {isAr ? `السبب: ${r.reason}` : `Reason: ${r.reason}`}
                  </p>
                )}
              </div>

              {r.status === "not_attending" && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={busyUserId === r.userId || r.approvalStatus === "approved"}
                    onClick={() => handleReview(r.userId, "approved")}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-45 cursor-pointer"
                  >
                    <Check size={12} />
                    {isAr ? "قبول" : "Approve"}
                  </button>
                  <button
                    type="button"
                    disabled={busyUserId === r.userId || r.approvalStatus === "rejected"}
                    onClick={() => handleReview(r.userId, "rejected")}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/25 disabled:opacity-45 cursor-pointer"
                  >
                    <X size={12} />
                    {isAr ? "رفض" : "Reject"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
