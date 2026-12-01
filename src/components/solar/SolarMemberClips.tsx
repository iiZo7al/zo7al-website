"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clapperboard,
  ExternalLink,
} from "lucide-react";
import { getMeetingAudienceLabel } from "@/lib/data/solar-meetings";
import type { SolarMemberClipItem } from "@/lib/server/solar-member-status";

function getClipTimingState(clip: SolarMemberClipItem, isAr: boolean) {
  const now = Date.now();
  const startMs = clip.scheduledAt ? Date.parse(clip.scheduledAt) : null;
  const endMs = clip.endsAt
    ? Date.parse(clip.endsAt)
    : startMs !== null
      ? startMs + 60 * 60 * 1000
      : null;

  if (endMs !== null && now > endMs) {
    return {
      label: isAr ? "انتهى موعد التصوير" : "Ended",
      cls: "bg-zinc-500/20 text-zinc-300 border-zinc-500/35",
    };
  }
  if (startMs !== null && now >= startMs) {
    return {
      label: isAr ? "التصوير جاري الآن" : "Filming Now",
      cls: "bg-rose-500 text-white border-rose-400 animate-pulse",
    };
  }
  if (startMs !== null) {
    return {
      label: isAr ? "موعد تصوير قادم" : "Upcoming Filming",
      cls: "bg-rose-500/20 text-rose-200 border-rose-500/45",
    };
  }
  return null;
}

export default function SolarMemberClips({
  clips,
  locale,
  onAttended,
}: {
  clips: SolarMemberClipItem[];
  locale: string;
  onAttended: () => void;
}) {
  const isAr = locale === "ar";
  const [attendedLocal, setAttendedLocal] = useState<Record<string, boolean>>({});

  if (clips.length === 0) {
    return null;
  }

  const handleJoinClick = (clip: SolarMemberClipItem) => {
    setAttendedLocal((prev) => ({ ...prev, [clip.id]: true }));
    fetch("/api/solar/clips/attend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clipId: clip.id }),
      keepalive: true,
    })
      .then((res) => {
        if (res.ok) onAttended();
      })
      .catch(() => {
        // ignore network error
      });
  };

  return (
    <section className="rounded-3xl border border-rose-500/45 bg-rose-500/[0.06] p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/20 text-rose-300">
          <Clapperboard size={20} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-rose-200">
            {isAr ? "مقاطع الفريق (مواعيد التصوير)" : "Team Clips (Filming Schedule)"}
          </h2>
          <p className="text-xs text-rose-200/80 mt-0.5 flex items-center gap-1.5">
            <AlertTriangle size={13} className="shrink-0 text-rose-300" />
            {isAr
              ? "ملاحظة: في حال عدم حضور موعد التصوير سيتم توجيه إنذار لك تلقائياً بسبب عدم الحضور."
              : "Notice: Failing to attend the scheduled filming session will automatically issue a warning."}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {clips.map((clip) => {
          const isAttended = clip.hasAttended || Boolean(attendedLocal[clip.id]);
          const timing = getClipTimingState(clip, isAr);

          const formattedStart = clip.scheduledAt
            ? new Intl.DateTimeFormat(locale, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Riyadh",
              }).format(new Date(clip.scheduledAt))
            : null;
          const formattedEnd = clip.endsAt
            ? new Intl.DateTimeFormat(locale, {
                timeStyle: "short",
                timeZone: "Asia/Riyadh",
              }).format(new Date(clip.endsAt))
            : null;

          return (
            <article
              key={clip.id}
              className="rounded-2xl border border-rose-500/30 bg-[var(--surface)]/95 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {timing && (
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${timing.cls}`}
                    >
                      {timing.label}
                    </span>
                  )}
                  <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
                    {clip.title}
                  </h3>
                  <span className="inline-flex items-center rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                    {getMeetingAudienceLabel(clip.audience, locale)}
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

                {clip.description && (
                  <p className="text-xs text-[var(--text-muted)] whitespace-pre-wrap leading-relaxed">
                    {clip.description}
                  </p>
                )}
              </div>

              <a
                href={clip.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleJoinClick(clip)}
                className="inline-flex items-center gap-2 rounded-full bg-rose-500 hover:bg-rose-400 px-5 py-2.5 text-xs font-bold text-white transition-transform hover:scale-[1.02] active:scale-95 shrink-0"
              >
                <ExternalLink size={14} />
                {isAr ? "دخول مقاطع الفريق" : "Open Team Clips"}
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}
