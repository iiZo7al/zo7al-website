"use client";

import { useState } from "react";
import { Clapperboard, ExternalLink, CalendarClock, CheckCircle2, Clock, XCircle, HelpCircle } from "lucide-react";
import { getMeetingAudienceLabel } from "@/lib/data/solar-meetings";
import type { SolarTeamClip } from "@/lib/data/solar-clips";
import type { SolarClipAttendanceStatus } from "@/lib/data/solar-clips";

function getClipTimingState(clip: SolarTeamClip, isAr: boolean) {
  const now = Date.now();
  const startMs = clip.scheduledAt ? Date.parse(clip.scheduledAt) : null;
  const endMs = clip.endsAt
    ? Date.parse(clip.endsAt)
    : startMs !== null
      ? startMs + 60 * 60 * 1000
      : null;

  if (endMs !== null && now > endMs) {
    return {
      label: isAr ? "انتهى وقت التصوير" : "Ended",
      cls: "bg-zinc-500/20 text-zinc-300 border-zinc-500/35",
    };
  }
  if (startMs !== null && now >= startMs) {
    return {
      label: isAr ? "التصوير جارٍ الآن" : "Live Now",
      cls: "bg-rose-500 text-white border-rose-400 animate-pulse",
    };
  }
  if (startMs !== null) {
    return {
      label: isAr ? "تصوير قادم" : "Upcoming Shoot",
      cls: "bg-rose-500/20 text-rose-200 border-rose-500/45",
    };
  }
  return null;
}

function getAttendanceLabel(status: SolarClipAttendanceStatus, isAr: boolean) {
  switch (status) {
    case "attending":
      return isAr ? "بجي" : "Attending";
    case "maybe":
      return isAr ? "يمكن أجي" : "Maybe";
    case "not_attending":
      return isAr ? "مقدر أجي" : "Not Attending";
  }
}

export default function SolarMemberClips({
  clips,
  locale,
}: {
  clips: SolarTeamClip[];
  locale: string;
}) {
  const isAr = locale === "ar";
  const [attendedLocal, setAttendedLocal] = useState<Record<string, SolarClipAttendanceStatus>>({});

  if (clips.length === 0) {
    return null;
  }

  const handleAttendanceClick = (clip: SolarTeamClip, status: SolarClipAttendanceStatus) => {
    setAttendedLocal((prev) => ({ ...prev, [clip.id]: status }));
    fetch("/api/solar/clips/attend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clipId: clip.id, status }),
      keepalive: true,
    })
      .then((res) => {
        if (!res.ok) {
          setAttendedLocal((prev) => {
            const next = { ...prev };
            delete next[clip.id];
            return next;
          });
        }
      })
      .catch(() => {
        setAttendedLocal((prev) => {
          const next = { ...prev };
          delete next[clip.id];
          return next;
        });
      });
  };

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent)]/15 text-[var(--accent)]">
          <Clapperboard size={20} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-[var(--text)]">
            {isAr ? "مقاطع الفريق" : "Team Clips"}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {isAr
              ? "قنوات وتوجيهات مقاطع الفريق المخصصة لرتبتك."
              : "Team clip channels and guidelines for your rank."}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {clips.map((clip) => {
          const timing = getClipTimingState(clip, isAr);
          const userAttendance = attendedLocal[clip.id] ?? clip.attendance?.[clip.id];
          const isAttended = Boolean(userAttendance);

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
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {timing && (
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${timing.cls}`}>
                      {timing.label}
                    </span>
                  )}
                  <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
                    {clip.title}
                  </h3>
                  <span
                    className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      background: "color-mix(in srgb, var(--accent) 14%, transparent)",
                      color: "var(--accent)",
                      border: "1px solid color-mix(in srgb, var(--accent) 35%, transparent)",
                    }}
                  >
                    {getMeetingAudienceLabel(clip.audience, locale)}
                  </span>
                </div>

                {clip.description && (
                  <p className="text-xs text-[var(--text-muted)] whitespace-pre-wrap leading-relaxed">
                    {clip.description}
                  </p>
                )}

                {(formattedStart || formattedEnd) && (
                  <p className="text-xs font-medium text-[var(--accent)]/80 flex items-center gap-1.5">
                    <CalendarClock size={13} />
                    <span dir="ltr">
                      {formattedStart}
                      {formattedEnd ? ` → ${formattedEnd}` : ""}
                    </span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <a
                  href={clip.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-transform hover:scale-[1.02] active:scale-95 shrink-0"
                  style={{ background: "var(--accent)", color: "#07080B" }}
                >
                  <ExternalLink size={14} />
                  {isAr ? "دخول مقاطع الفريق" : "Open Team Clips"}
                </a>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAttendanceClick(clip, "attending")}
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
                    onClick={() => handleAttendanceClick(clip, "maybe")}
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
                    onClick={() => handleAttendanceClick(clip, "not_attending")}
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
  );
}
