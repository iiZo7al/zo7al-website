"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Video,
} from "lucide-react";
import { getMeetingAudienceLabel, type SolarRsvpStatus } from "@/lib/data/solar-meetings";
import type { SolarMemberMeetingItem } from "@/lib/server/solar-member-status";
import SolarRsvpControls from "./SolarRsvpControls";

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
  const [attendedLocal, setAttendedLocal] = useState<Record<string, boolean>>({});

  if (meetings.length === 0) {
    return null;
  }

  const handleJoinClick = (meeting: SolarMemberMeetingItem) => {
    setAttendedLocal((prev) => ({ ...prev, [meeting.id]: true }));
    fetch("/api/solar/meetings/attend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ meetingId: meeting.id }),
      keepalive: true,
    })
      .then((res) => {
        if (res.ok) onAttended();
      })
      .catch(() => {
        // ignore network error
      });
  };

  const handleRsvp = async (
    meetingId: string,
    status: SolarRsvpStatus,
    reason?: string,
  ): Promise<boolean> => {
    try {
      const res = await fetch("/api/solar/meetings/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId, status, reason }),
      });
      if (res.ok) {
        onAttended();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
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
          const isAttended = meeting.hasAttended || Boolean(attendedLocal[meeting.id]);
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
              </div>

              <a
                href={meeting.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleJoinClick(meeting)}
                className="inline-flex items-center gap-2 rounded-full bg-rose-500 hover:bg-rose-400 px-5 py-2.5 text-xs font-bold text-white transition-transform hover:scale-[1.02] active:scale-95 shrink-0"
              >
                <ExternalLink size={14} />
                {isAr ? "دخول الاجتماع" : "Join Meeting"}
              </a>

              <SolarRsvpControls
                myRsvp={meeting.myRsvp}
                isAr={isAr}
                onSubmit={(status, reason) => handleRsvp(meeting.id, status, reason)}
              />
            </article>
          );
        })}
      </div>
    </section>
  );
}
