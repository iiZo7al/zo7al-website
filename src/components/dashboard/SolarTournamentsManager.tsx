"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import {
  CalendarDays,
  Clock,
  Gamepad2,
  ImageIcon,
  Plus,
  RefreshCw,
  Trash2,
  Trophy,
  Upload,
} from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { SOLAR_MEMBER_GAMES } from "@/lib/data/solar-members";
import {
  getDefaultTournamentBackground,
  isTournamentEnded,
  type SolarTournament,
} from "@/lib/data/solar-tournaments";

function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function SolarTournamentsManager({
  onExpired,
}: {
  onExpired: () => void;
}) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const [tournaments, setTournaments] = useState<SolarTournament[]>([]);
  const [customGames, setCustomGames] = useState<{ id: string; label: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gameId, setGameId] = useState("fortnite");
  const [backgroundUrl, setBackgroundUrl] = useState(getDefaultTournamentBackground("fortnite"));
  const [customBgTouched, setCustomBgTouched] = useState(false);
  const [scheduledAt, setScheduledAt] = useState(() =>
    toLocalDateTimeInput(new Date(Date.now() + 2 * 60 * 60 * 1000)),
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(180);
  const [customEndsAt, setCustomEndsAt] = useState("");

  const gameOptions = useMemo(() => {
    const base = [
      { id: "all", label: isAr ? "كل الألعاب (جميع اللاعبين)" : "All Games (All Players)" },
      ...SOLAR_MEMBER_GAMES.map((g) => ({
        id: g.id,
        label: isAr ? g.optionLabel : g.id.toUpperCase(),
      })),
    ];
    for (const cg of customGames) {
      if (!base.some((b) => b.id === cg.id)) {
        base.push({ id: cg.id, label: cg.label });
      }
    }
    return base;
  }, [customGames, isAr]);

  // Kept in state so rendering stays pure; ticks so ended items move on their own.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, sRes] = await Promise.all([
        fetch("/api/admin/solar/tournaments", { cache: "no-store" }),
        fetch("/api/admin/solar/settings", { cache: "no-store" }),
      ]);
      if (tRes.status === 401 || sRes.status === 401) {
        onExpired();
        return;
      }
      if (tRes.ok) {
        const tData = (await tRes.json()) as { tournaments?: SolarTournament[] };
        setTournaments(Array.isArray(tData.tournaments) ? tData.tournaments : []);
      }
      if (sRes.ok) {
        const sData = (await sRes.json()) as {
          settings?: { customGames?: { id: string; label: string }[] };
        };
        if (Array.isArray(sData.settings?.customGames)) {
          setCustomGames(sData.settings.customGames);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [onExpired]);

  useEffect(() => {
    queueMicrotask(() => void loadAll());
  }, [loadAll]);

  const handleGameChange = (nextGameId: string) => {
    setGameId(nextGameId);
    if (!customBgTouched) {
      setBackgroundUrl(getDefaultTournamentBackground(nextGameId));
    }
  };

  const handleUploadBg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch("/api/solar/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        setError(isAr ? "تعذر رفع صورة الخلفية." : "Failed to upload background.");
        return;
      }
      setBackgroundUrl(data.url);
      setCustomBgTouched(true);
    } catch {
      setError(isAr ? "حدث خطأ أثناء رفع الصورة." : "Network error while uploading.");
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!title.trim()) {
      setError(isAr ? "يرجى إدخال اسم البطولة." : "Please enter a tournament name.");
      return;
    }
    if (!scheduledAt) {
      setError(isAr ? "يرجى تحديد موعد البطولة." : "Please select a tournament date and time.");
      return;
    }

    const startMs = Date.parse(scheduledAt);
    let resolvedEndsAt: string | undefined;
    if (durationMinutes === -1 && customEndsAt) {
      resolvedEndsAt = new Date(customEndsAt).toISOString();
    } else if (Number.isFinite(startMs)) {
      resolvedEndsAt = new Date(startMs + durationMinutes * 60 * 1000).toISOString();
    }

    const selectedGame = gameOptions.find((g) => g.id === gameId);

    setSaving(true);
    try {
      const res = await fetch("/api/admin/solar/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          gameId,
          gameLabel: selectedGame?.label ?? gameId,
          backgroundUrl: backgroundUrl.trim() || getDefaultTournamentBackground(gameId),
          scheduledAt: new Date(scheduledAt).toISOString(),
          endsAt: resolvedEndsAt,
        }),
      });
      if (res.status === 401) {
        onExpired();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(isAr ? "تعذر إضافة البطولة، تحقق من البيانات." : "Failed to create tournament.");
        return;
      }
      setTitle("");
      setDescription("");
      setCustomEndsAt("");
      setCustomBgTouched(false);
      setBackgroundUrl(getDefaultTournamentBackground(gameId));
      setMessage(isAr ? "تمت إضافة البطولة بنجاح وستظهر للاعبين." : "Tournament created successfully.");
      await loadAll();
    } catch {
      setError(isAr ? "حدث خطأ أثناء الاتصال بالخادم." : "Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/solar/tournaments?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        onExpired();
        return;
      }
      if (res.ok) {
        setTournaments((prev) => prev.filter((t) => t.id !== id));
      }
    } catch {
      setError(isAr ? "تعذر حذف البطولة." : "Failed to delete tournament.");
    } finally {
      setDeletingId(null);
    }
  };

  const activeTournaments = tournaments.filter((t) => !isTournamentEnded(t, now));
  const endedTournaments = tournaments.filter((t) => isTournamentEnded(t, now));

  const renderCard = (t: SolarTournament, ended: boolean) => {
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
        className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]"
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url(${t.backgroundUrl})` }}
        />
        <div className="relative z-10 p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4 bg-gradient-to-t from-black/75 via-black/45 to-black/35">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-base font-bold text-white">{t.title}</h4>
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)]/45 bg-[var(--accent)]/20 px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                <Gamepad2 size={12} />
                {t.gameLabel}
              </span>
              {ended && (
                <span className="inline-flex items-center rounded-full border border-zinc-500/35 bg-zinc-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-200">
                  {isAr ? "انتهت" : "Ended"}
                </span>
              )}
            </div>

            <p className="text-xs text-zinc-200 flex items-center gap-1.5">
              <CalendarDays size={13} />
              <span dir="ltr">
                {formattedStart}
                {formattedEnd ? ` → ${formattedEnd}` : ""}
              </span>
            </p>

            {t.description && (
              <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {t.description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleDelete(t.id)}
            disabled={deletingId === t.id}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Trash2 size={13} />
            {isAr ? "حذف" : "Delete"}
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6" dir={dir}>
      <section className="dash-panel card-glow rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5 mb-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-amber-500/15 text-amber-400">
              <Trophy size={20} />
            </span>
            <div>
              <h2 className="text-xl font-bold text-[var(--text)]">
                {isAr ? "بطولات اللاعبين (Solar Tournaments)" : "Player Tournaments"}
              </h2>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                {isAr
                  ? "أضف بطولة لأي لعبة من إعدادات التقديم لتظهر للاعبيها في /solar/members (حضور إلزامي بدون أزرار اعتذار)."
                  : "Schedule mandatory tournaments by game for players on /solar/members."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadAll()}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
          >
            <RefreshCw size={14} />
            {isAr ? "تحديث" : "Refresh"}
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {isAr ? "اسم البطولة *" : "Tournament Name *"}
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isAr ? "مثال: بطولة سولار الأسبوعية" : "e.g. Solar Weekly Cup"}
                maxLength={160}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                required
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {isAr ? "اللعبة المستهدفة *" : "Target Game *"}
              </span>
              <select
                value={gameId}
                onChange={(e) => handleGameChange(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              >
                {gameOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <CalendarDays size={13} />
                {isAr ? "موعد البطولة (التاريخ والساعة) *" : "Tournament Date & Time *"}
              </span>
              <input
                type="datetime-local"
                dir="ltr"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                required
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <Clock size={13} />
                {isAr ? "مدة البطولة" : "Duration"}
              </span>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              >
                <option value={60}>{isAr ? "ساعة واحدة" : "1 hour"}</option>
                <option value={120}>{isAr ? "ساعتان" : "2 hours"}</option>
                <option value={180}>{isAr ? "3 ساعات" : "3 hours"}</option>
                <option value={360}>{isAr ? "6 ساعات" : "6 hours"}</option>
                <option value={-1}>{isAr ? "وقت انتهاء مخصص" : "Custom end time"}</option>
              </select>
            </label>

            {durationMinutes === -1 && (
              <label className="block space-y-1.5 md:col-span-2">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  {isAr ? "وقت انتهاء البطولة" : "Tournament End Time"}
                </span>
                <input
                  type="datetime-local"
                  dir="ltr"
                  value={customEndsAt}
                  onChange={(e) => setCustomEndsAt(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </label>
            )}

            <div className="space-y-2 md:col-span-2">
              <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <ImageIcon size={13} />
                {isAr ? "صورة خلفية البطولة (تتغير تلقائياً حسب اللعبة)" : "Background Image"}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={backgroundUrl}
                  onChange={(e) => {
                    setBackgroundUrl(e.target.value);
                    setCustomBgTouched(true);
                  }}
                  placeholder="/assets/solar/tournaments/fortnite.jpg"
                  className="flex-1 min-w-[220px] rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer">
                  <Upload size={13} />
                  {uploading
                    ? isAr
                      ? "جاري الرفع..."
                      : "Uploading..."
                    : isAr
                      ? "رفع صورة"
                      : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadBg}
                    className="hidden"
                  />
                </label>
                {customBgTouched && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomBgTouched(false);
                      setBackgroundUrl(getDefaultTournamentBackground(gameId));
                    }}
                    className="rounded-xl border border-[var(--border)] px-3 py-2.5 text-xs text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {isAr ? "استعادة الافتراضي" : "Reset Default"}
                  </button>
                )}
              </div>
              {backgroundUrl && (
                <div className="relative h-28 w-full overflow-hidden rounded-xl border border-[var(--border)]">
                  <div
                    className="h-full w-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${backgroundUrl})` }}
                  />
                </div>
              )}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              {isAr ? "تفاصيل البطولة (الجوائز، الشروط، القوانين...)" : "Tournament Details"}
            </span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={1500}
              placeholder={
                isAr
                  ? "اكتب تفاصيل البطولة ونظام اللعب وما يلزم اللاعب معرفته..."
                  : "Write tournament rules, format, and notes..."
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            />
          </label>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
              {message}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-[#07080b] transition-transform hover:scale-[1.01] disabled:opacity-60 cursor-pointer"
              style={{ background: "var(--accent)" }}
            >
              <Plus size={16} />
              {saving
                ? isAr
                  ? "جاري الإضافة..."
                  : "Creating..."
                : isAr
                  ? "إضافة البطولة"
                  : "Create Tournament"}
            </button>
          </div>
        </form>
      </section>

      <section className="dash-panel rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-[var(--text)]">
          {isAr
            ? `البطولات الحالية والقادمة (${activeTournaments.length})`
            : `Active & Upcoming Tournaments (${activeTournaments.length})`}
        </h3>
        {loading ? (
          <Skeleton className="h-28 w-full rounded-2xl" />
        ) : activeTournaments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
            {isAr ? "لا توجد بطولات قادمة حالياً." : "No upcoming tournaments."}
          </div>
        ) : (
          <div className="space-y-3">{activeTournaments.map((t) => renderCard(t, false))}</div>
        )}
      </section>

      <section className="dash-panel rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-[var(--text)]">
          {isAr ? `انتهت (${endedTournaments.length})` : `Ended (${endedTournaments.length})`}
        </h3>
        {loading ? (
          <Skeleton className="h-24 w-full rounded-2xl" />
        ) : endedTournaments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
            {isAr ? "لا توجد بطولات منتهية بعد." : "No ended tournaments yet."}
          </div>
        ) : (
          <div className="space-y-3">{endedTournaments.map((t) => renderCard(t, true))}</div>
        )}
      </section>
    </div>
  );
}
