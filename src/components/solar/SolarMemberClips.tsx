"use client";

import { Clapperboard, ExternalLink } from "lucide-react";
import { getMeetingAudienceLabel } from "@/lib/data/solar-meetings";
import type { SolarTeamClip } from "@/lib/data/solar-clips";

export default function SolarMemberClips({
  clips,
  locale,
}: {
  clips: SolarTeamClip[];
  locale: string;
}) {
  const isAr = locale === "ar";

  if (clips.length === 0) {
    return null;
  }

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
        {clips.map((clip) => (
          <article
            key={clip.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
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
          </article>
        ))}
      </div>
    </section>
  );
}
