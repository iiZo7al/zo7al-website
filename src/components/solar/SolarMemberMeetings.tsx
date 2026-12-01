"use client";

import { CalendarDays, ExternalLink, Video } from "lucide-react";
import {
  getMeetingAudienceLabel,
  type SolarMeeting,
} from "@/lib/data/solar-meetings";

export default function SolarMemberMeetings({
  meetings,
  locale,
}: {
  meetings: SolarMeeting[];
  locale: string;
}) {
  const isAr = locale === "ar";

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent)]/15 text-[var(--accent)]">
          <Video size={20} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-[var(--text)]">
            {isAr ? "الاجتماعات" : "Meetings"}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {isAr
              ? "الاجتماعات المخصصة لرتبتك أو العامة للجميع."
              : "Meetings scheduled for everyone or specifically for your rank."}
          </p>
        </div>
      </div>

      {meetings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
          {isAr ? "لا توجد اجتماعات حالياً لرتبتك." : "No meetings available for your rank right now."}
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map((meeting) => {
            const formattedDate = meeting.scheduledAt
              ? new Intl.DateTimeFormat(locale, {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Riyadh",
                }).format(new Date(meeting.scheduledAt))
              : null;

            return (
              <article
                key={meeting.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
                      {meeting.title}
                    </h3>
                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        background: "color-mix(in srgb, var(--accent) 14%, transparent)",
                        color: "var(--accent)",
                        border: "1px solid color-mix(in srgb, var(--accent) 35%, transparent)",
                      }}
                    >
                      {getMeetingAudienceLabel(meeting.audience, locale)}
                    </span>
                  </div>

                  {formattedDate && (
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                      <CalendarDays size={13} />
                      <span dir="ltr">{formattedDate}</span>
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
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-transform hover:scale-[1.02] active:scale-95 shrink-0"
                  style={{ background: "var(--accent)", color: "#07080B" }}
                >
                  <ExternalLink size={14} />
                  {isAr ? "دخول الاجتماع" : "Join Meeting"}
                </a>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
