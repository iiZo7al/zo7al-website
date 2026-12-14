"use client";

import { CalendarDays, Gamepad2, Trophy } from "lucide-react";
import type { SolarTournament } from "@/lib/data/solar-tournaments";

function getTournamentTimingState(tournament: SolarTournament, isAr: boolean) {
  const now = Date.now();
  const startMs = Date.parse(tournament.scheduledAt);
  const endMs = tournament.endsAt
    ? Date.parse(tournament.endsAt)
    : startMs + 3 * 60 * 60 * 1000;

  if (Number.isFinite(startMs) && now >= startMs && now <= endMs) {
    return {
      label: isAr ? "البطولة جارية الآن" : "Live Now",
      cls: "bg-amber-500 text-black border-amber-300 animate-pulse",
    };
  }
  return {
    label: isAr ? "بطولة قادمة" : "Upcoming Tournament",
    cls: "bg-amber-500/20 text-amber-200 border-amber-400/45",
  };
}

export default function SolarMemberTournaments({
  tournaments,
  locale,
}: {
  tournaments: SolarTournament[];
  locale: string;
}) {
  const isAr = locale === "ar";

  if (tournaments.length === 0) {
    return null;
  }

  return (
    <section className="rounded-3xl border border-amber-500/40 bg-amber-500/[0.05] p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/45 bg-amber-500/20 text-amber-300">
          <Trophy size={22} />
        </span>
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-amber-200">
            {isAr ? "البطولات القادمة للاعبين" : "Upcoming Player Tournaments"}
          </h2>
          <p className="text-xs text-amber-200/80 mt-0.5">
            {isAr
              ? "بطولات رسمية مخصصة للعبتك — الحضور والمشاركة إلزامية."
              : "Official tournaments for your game — attendance is mandatory."}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {tournaments.map((t) => {
          const timing = getTournamentTimingState(t, isAr);
          const formattedStart = new Intl.DateTimeFormat(locale, {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Riyadh",
          }).format(new Date(t.scheduledAt));
          const formattedEnd = t.endsAt
            ? new Intl.DateTimeFormat(locale, {
                timeStyle: "short",
                timeZone: "Asia/Riyadh",
              }).format(new Date(t.endsAt))
            : null;

          return (
            <article
              key={t.id}
              className="relative overflow-hidden rounded-2xl border border-amber-500/35 bg-[#0b0d14]"
            >
              <div
                className="absolute inset-0 bg-cover bg-center opacity-45"
                style={{ backgroundImage: `url(${t.backgroundUrl})` }}
              />
              <div className="relative z-10 p-5 sm:p-6 bg-gradient-to-t from-black/85 via-black/60 to-black/45 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${timing.cls}`}
                  >
                    {timing.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-black/50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                    <Gamepad2 size={12} />
                    {t.gameLabel}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-rose-400/40 bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-bold text-rose-200">
                    {isAr ? "حضور إلزامي" : "Mandatory"}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white">{t.title}</h3>

                <p className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  <span dir="ltr">
                    {formattedStart}
                    {formattedEnd ? ` → ${formattedEnd}` : ""}
                  </span>
                </p>

                {t.description && (
                  <p className="text-xs sm:text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed">
                    {t.description}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
