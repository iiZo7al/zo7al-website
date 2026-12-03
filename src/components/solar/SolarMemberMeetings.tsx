"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Video,
  HelpCircle,
  XCircle,
  MessageSquare,
} from "lucide-react";
import { getMeetingAudienceLabel } from "@/lib/data/solar-meetings";
import type { SolarMemberMeetingItem } from "@/lib/server/solar-member-status";
import type { SolarMeetingAttendanceStatus } from "@/lib/data/solar-meetings";

function getMeetingTimingState(meeting: SolarMemberMeetingItem, isAr: boolean) {
  const now = Date.now();
  const startMs = meeting.scheduledAt ? Date.parse(meeting.scheduledAt) : null;
  const endMs = meeting.endsAt
    ? Date.parse(meeting.endsAt)
    : startMs !== null
      ? startMs + 60 * 60 * 1000
      : null;

  if (endMs !== null && now > endMs) {
    return {
      label: isAr ? "انتهى وقت الاجتماع" : "Ended",
      cls: "bg-zinc-500/20 text-zinc-300 border-zinc-500/35",
    };
  }
  if (startMs !== null && now >= startMs) {
    return {
      label: isAr ? "الاجتماع جاري الآن" : "Live Now",
      cls: "bg-rose-500 text-white border-rose-400 animate-pulse",
    };
  }
  return {
    label: isAr ? "اجتماع قادم" : "Upcoming Meeting",
    cls: "bg-rose-500/20 text-rose-200 border-rose-500/45",
  };
}

function getAttendanceLabel(status: SolarMeetingAttendanceStatus, isAr: boolean) {
  switch (status) {
    case "attending":
      return isAr ? "بجي" : "Attending";
    case "maybe":
      return isAr ? "يمكن أجي" : "Maybe";
    case "not_attending":
      return isAr ? "مقدر أجي" : "Not Attending";
  }
}

export default function SolarMemberMeetings({
  meetings,
  locale,
  onAttended,
}: {
  meetings: SolarMemberMeetingItem[];
  locale: string;
  onAttended: () => void;
}) {
  const isAr = locale === "ar";
  const [attendedLocal, setAttendedLocal] = useState<Record<string, SolarMeetingAttendanceStatus>>({});
  const [reasonModal, setReasonModal] = useState<{ meetingId: string; status: SolarMeetingAttendanceStatus } | null>(null);
  const [reasonText, setReasonText] = useState("");
  const [submittingReason, setSubmittingReason] = useState(false);

  if (meetings.length === 0) {
    return null;
  }

  const handleAttendanceClick = (meeting: SolarMemberMeetingItem, status: SolarMeetingAttendanceStatus) => {
    if (status === "attending") {
      // Direct submit for attending
      setAttendedLocal((prev) => ({ ...prev, [meeting.id]: "attending" }));
      fetch("/api/solar/meetings/attend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId: meeting.id, status: "attending" }),
        keepalive: true,
      })
        .then((res) => {
          if (res.ok) onAttended();
          else setAttendedLocal((prev) => { const next = { ...prev }; delete next[meeting.id]; return next; });
        })
        .catch(() => {
          setAttendedLocal((prev) => { const next = { ...prev }; delete next[meeting.id]; return next; });
        });
    } else {
      // Open reason modal for maybe/not_attending
      setReasonModal({ meetingId: meeting.id, status });
      setReasonText("");
    }
  };

  const handleReasonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reasonModal || !reasonText.trim()) return;
    setSubmittingReason(true);
    try {
      const res = await fetch("/api/solar/meetings/attend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingId: reasonModal.meetingId,
          status: reasonModal.status,
          reason: reasonText.trim(),
        }),
        keepalive: true,
      });
      if (res.ok) {
        setAttendedLocal((prev) => ({ ...prev, [reasonModal.meetingId]: reasonModal.status }));
        onAttended();
        setReasonModal(null);
        setReasonText("");
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error === "REASON_REQUIRED"
          ? (isAr ? "يرجى كتابة السبب." : "Please provide a reason.")
          : (isAr ? "حدث خطأ، حاول مرة أخرى." : "Error occurred, please try again."));
      }
    } catch {
      alert(isAr ? "حدث خطأ في الشبكة، حاول مرة أخرى." : "Network error, please try again.");
    } finally {
      setSubmittingReason(false);
    }
  };

  return (
    <>
      <section className="rounded-3xl border-2 border-rose-500/60 bg-rose-500/[0.09] p-6 sm:p-8 space-y-5 shadow-[0_0_32px_rgba(244,63,94,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/45 bg-rose-500/20 text-rose-300">
              <Video size={22} />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-rose-200">
                {isAr ? "اجتماعات قادمة ومطلوبة" : "Upcoming & Required Meetings"}
              </h2>
              <p className="text-xs text-rose-200/80 mt-0.5 flex items-center gap-1.5">
                <AlertTriangle size={13} className="shrink-0 text-rose-300" />
                {isAr
                  ? "ملاحظة: في حال عدم حضور الاجتماع سيتم توجيه إنذار لك تلقائياً بسبب عدم حضور الاجتماع."
                  : "Notice: Failing to attend a scheduled meeting will automatically issue a warning."}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {meetings.map((meeting) => {
            const userAttendance = attendedLocal[meeting.id] ?? meeting.attendance?.[meeting.id];
            const isAttended = Boolean(userAttendance);
            const timing = getMeetingTimingState(meeting, isAr);

            const formattedStart = meeting.scheduledAt
              ? new Intl.DateTimeFormat(locale, {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Riyadh",
                }).format(new Date(meeting.scheduledAt))
              : null;
            const formattedEnd = meeting.endsAt
              ? new Intl.DateTimeFormat(locale, {
                  timeStyle: "short",
                  timeZone: "Asia/Riyadh",
                }).format(new Date(meeting.endsAt))
              : null;

            return (
              <article
                key={meeting.id}
                className="rounded-2xl border border-rose-500/35 bg-[var(--surface)]/95 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${timing.cls}`}
                    >
                      {timing.label}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
                      {meeting.title}
                    </h3>
                    <span className="inline-flex items-center rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                      {getMeetingAudienceLabel(meeting.audience, locale)}
                    </span>
                    {isAttended && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 size={12} />
                        {isAr ? "تم تسجيل حضورك" : "Attendance Recorded"}
                      </span>
                    )}
                  </div>

                  {formattedStart && (
                    <p className="text-xs font-medium text-rose-200/90 flex items-center gap-1.5">
                      <CalendarDays size={13} />
                      <span dir="ltr">
                        {formattedStart}
                        {formattedEnd ? ` → ${formattedEnd}` : ""}
                      </span>
                    </p>
                  )}

                  {meeting.description && (
                    <p className="text-xs text-[var(--text-muted)] whitespace-pre-wrap leading-relaxed">
                      {meeting.description}
                    </p>
                  )}

                  {userAttendance && (
                    <p className="text-xs text-rose-200/80 flex items-center gap-1.5">
                      <MessageSquare size={12} />
                      <span>{isAr ? "ردك: " : "Your response: "}</span>
                      <strong>{getAttendanceLabel(userAttendance, isAr)}</strong>
                      {meeting.attendance?.[meeting.id]?.reason && (
                        <>
                          <span className="text-rose-200/60"> - </span>
                          <span>{meeting.attendance[meeting.id].reason}</span>
                        </>
                      )}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <a
                    href={meeting.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-rose-500 hover:bg-rose-400 px-5 py-2.5 text-xs font-bold text-white transition-transform hover:scale-[1.02] active:scale-95 shrink-0"
                  >
                    <ExternalLink size={14} />
                    {isAr ? "دخول الاجتماع" : "Join Meeting"}
                  </a>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAttendanceClick(meeting, "attending")}
                      disabled={userAttendance === "attending"}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all ${
                        userAttendance === "attending"
                          ? "bg-emerald-500 text-white"
                          : "border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-emerald-500"
                      }`}
                      title={isAr ? "بجي" : "Attending"}
                    >
                      <CheckCircle2 size={13} />
                      <span className="hidden sm:inline">{isAr ? "بجي" : "Attending"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAttendanceClick(meeting, "maybe")}
                      disabled={userAttendance === "maybe"}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all ${
                        userAttendance === "maybe"
                          ? "bg-amber-500 text-white"
                          : "border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-amber-500"
                      }`}
                      title={isAr ? "يمكن أجي" : "Maybe"}
                    >
                      <HelpCircle size={13} />
                      <span className="hidden sm:inline">{isAr ? "يمكن أجي" : "Maybe"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAttendanceClick(meeting, "not_attending")}
                      disabled={userAttendance === "not_attending"}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all ${
                        userAttendance === "not_attending"
                          ? "bg-rose-500 text-white"
                          : "border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-rose-500"
                      }`}
                      title={isAr ? "مقدر أجي" : "Not Attending"}
                    >
                      <XCircle size={13} />
                      <span className="hidden sm:inline">{isAr ? "مقدر أجي" : "Not Attending"}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {reasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => { setReasonModal(null); setReasonText(""); }}>
          <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                reasonModal.status === "maybe"
                  ? "border-amber-500/45 bg-amber-500/20 text-amber-400"
                  : "border-rose-500/45 bg-rose-500/20 text-rose-400"
              }`}>
                {reasonModal.status === "maybe" ? <HelpCircle size={22} /> : <XCircle size={22} />}
              </span>
              <div>
                <h3 className="text-lg font-bold text-[var(--text)]">
                  {isAr ? "سبب عدم الحضور" : "Reason for Not Attending"}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {isAr ? "يرجى توضيح السبب وسيتم مراجعته من الإدارة." : "Please explain the reason, it will be reviewed by management."}
                </p>
              </div>
            </div>

            <form onSubmit={handleReasonSubmit}>
              <textarea
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                rows={4}
                maxLength={500}
                placeholder={isAr ? "اكتب السبب هنا..." : "Write the reason here..."}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)] resize-none"
                required
                autoFocus
              />

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setReasonModal(null); setReasonText(""); }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submittingReason || !reasonText.trim()}
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold text-white transition-transform hover:scale-[1.01] disabled:opacity-60 cursor-pointer"
                  style={{ background: reasonModal.status === "maybe" ? "var(--accent)" : "rgb(244 63 94)" }}
                >
                  {submittingReason ? (isAr ? "جاري الإرسال..." : "Submitting...") : (isAr ? "إرسال السبب" : "Submit Reason")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
