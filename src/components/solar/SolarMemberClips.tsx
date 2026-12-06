"use client";

import { CalendarDays, Clapperboard, ExternalLink } from "lucide-react";
import { getMeetingAudienceLabel, type SolarRsvpStatus } from "@/lib/data/solar-meetings";
import type { SolarMemberClipItem } from "@/lib/server/solar-member-status";
import SolarRsvpControls from "./SolarRsvpControls";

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
      cls: "bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/35",
    };
  }
  return null;
}

export default function SolarMemberClips({
  clips,
  locale,
  onUpdated,
}: {
  clips: SolarMemberClipItem[];
  locale: string;
  onUpdated: () => void;
}) {
  const isAr = locale === "ar";

  if (clips.length === 0) {
    return null;
  }

  const handleRsvp = async (
    clipId: string,
    status: SolarRsvpStatus,
    reason?: string,
  ): Promise<boolean> => {
    try {
      const res = await fetch("/api/solar/clips/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clipId, status, reason }),
      });
      if (res.ok) {
        onUpdated();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent)]/15 text-[var(--accent)]">
          <Clapperboard size={20} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-[var(--text)]">
            {isAr ? "مقاطع الفريق (مواعيد التصوير)" : "Team Clips (Filming Schedule)"}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {isAr
              ? "مواعيد التصوير وقنوات مقاطع الفريق المخصصة لرتبتك."
              : "Team filming schedules and clip channels for your rank."}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {clips.map((clip) => {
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
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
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

                {formattedStart && (
                  <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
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
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-transform hover:scale-[1.02] active:scale-95 shrink-0"
                style={{ background: "var(--accent)", color: "#07080B" }}
              >
                <ExternalLink size={14} />
                {isAr ? "دخول مقاطع الفريق" : "Open Team Clips"}
              </a>

              <SolarRsvpControls
                myRsvp={clip.myRsvp}
                isAr={isAr}
                onSubmit={(status, reason) => handleRsvp(clip.id, status, reason)}
              />
            </article>
          );
        })}
      </div>
    </section>
  );
}
