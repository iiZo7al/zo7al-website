"use client";

import { useState } from "react";
import { CheckCircle2, Clock, HelpCircle, Send, XCircle } from "lucide-react";
import type { SolarEventRsvp, SolarRsvpStatus } from "@/lib/data/solar-meetings";

export default function SolarRsvpControls({
  myRsvp,
  isAr,
  onSubmit,
}: {
  myRsvp: SolarEventRsvp | null;
  isAr: boolean;
  onSubmit: (status: SolarRsvpStatus, reason?: string) => Promise<boolean>;
}) {
  const [selectedDraft, setSelectedDraft] = useState<"maybe" | "not_attending" | null>(null);
  const [reason, setReason] = useState(myRsvp?.reason ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDirectAttending = async () => {
    setError(null);
    setSelectedDraft(null);
    setSaving(true);
    try {
      const ok = await onSubmit("attending");
      if (!ok) setError(isAr ? "تعذر حفظ الرد." : "Failed to save response.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitWithReason = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDraft) return;
    const trimmed = reason.trim();
    if (!trimmed) {
      setError(isAr ? "يرجى كتابة السبب أولاً." : "Please enter a reason.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const ok = await onSubmit(selectedDraft, trimmed);
      if (ok) {
        setSelectedDraft(null);
      } else {
        setError(isAr ? "تعذر حفظ الرد." : "Failed to save response.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full space-y-2.5 pt-2 border-t border-[var(--border)]">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={handleDirectAttending}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
            myRsvp?.status === "attending"
              ? "border-emerald-400 bg-emerald-500/25 text-emerald-200"
              : "border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:border-emerald-500/40 hover:text-emerald-300"
          }`}
        >
          <CheckCircle2 size={13} />
          {isAr ? "سأحضر" : "Attending"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => {
            setError(null);
            setSelectedDraft((prev) => (prev === "maybe" ? null : "maybe"));
          }}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
            myRsvp?.status === "maybe" || selectedDraft === "maybe"
              ? "border-amber-400 bg-amber-500/25 text-amber-200"
              : "border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:border-amber-500/40 hover:text-amber-300"
          }`}
        >
          <HelpCircle size={13} />
          {isAr ? "ممكن" : "Maybe"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => {
            setError(null);
            setSelectedDraft((prev) => (prev === "not_attending" ? null : "not_attending"));
          }}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
            myRsvp?.status === "not_attending" || selectedDraft === "not_attending"
              ? "border-rose-400 bg-rose-500/25 text-rose-200"
              : "border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:border-rose-500/40 hover:text-rose-300"
          }`}
        >
          <XCircle size={13} />
          {isAr ? "لن أحضر" : "Not Attending"}
        </button>

        {myRsvp?.status === "not_attending" && (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              myRsvp.approvalStatus === "approved"
                ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                : myRsvp.approvalStatus === "rejected"
                  ? "border-rose-500/35 bg-rose-500/15 text-rose-300"
                  : "border-amber-500/35 bg-amber-500/15 text-amber-300"
            }`}
          >
            <Clock size={11} />
            {myRsvp.approvalStatus === "approved"
              ? isAr
                ? "تم قبول العذر"
                : "Excuse Approved"
              : myRsvp.approvalStatus === "rejected"
                ? isAr
                  ? "تم رفض العذر"
                  : "Excuse Rejected"
                : isAr
                  ? "بانتظار موافقة الإدارة"
                  : "Pending Approval"}
          </span>
        )}
      </div>

      {myRsvp?.reason && !selectedDraft && (
        <p className="text-[11px] text-[var(--text-muted)]">
          {isAr ? `السبب المسجل: ${myRsvp.reason}` : `Submitted reason: ${myRsvp.reason}`}
        </p>
      )}

      {selectedDraft && (
        <form onSubmit={handleSubmitWithReason} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            placeholder={
              selectedDraft === "maybe"
                ? isAr
                  ? "اكتب سبب (ممكن)..."
                  : "Reason for maybe..."
                : isAr
                  ? "اكتب سبب عدم الحضور ليتم مراجعته من الإدارة..."
                  : "Reason for not attending..."
            }
            className="flex-1 min-w-[200px] rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#07080b] disabled:opacity-50 cursor-pointer"
            style={{ background: "var(--accent)" }}
          >
            <Send size={12} />
            {saving ? (isAr ? "جاري الإرسال..." : "Saving...") : isAr ? "إرسال" : "Submit"}
          </button>
        </form>
      )}

      {error && <p className="text-[11px] text-rose-300">{error}</p>}
    </div>
  );
}
