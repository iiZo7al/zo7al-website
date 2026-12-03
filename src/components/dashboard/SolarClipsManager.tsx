"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import {
  CalendarClock,
  Clapperboard,
  ExternalLink,
  Link2,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  CheckCircle2,
  HelpCircle,
  XCircle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  SOLAR_MEETING_AUDIENCES,
  getMeetingAudienceLabel,
  type SolarMeetingAudience,
} from "@/lib/data/solar-meetings";
import {
  SOLAR_TEAM_CLIPS_DEFAULT_URL,
  type SolarTeamClip,
  type SolarClipAttendanceStatus,
} from "@/lib/data/solar-clips";

export default function SolarClipsManager({
  onExpired,
}: {
  onExpired: () => void;
}) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const [clips, setClips] = useState<SolarTeamClip[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState<SolarMeetingAudience>("general");
  const [discordUrl, setDiscordUrl] = useState(SOLAR_TEAM_CLIPS_DEFAULT_URL);
  const [scheduledAt, setScheduledAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  const loadClips = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/solar/clips", { cache: "no-store" });
      if (res.status === 401) {
        onExpired();
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { clips?: SolarTeamClip[] };
        setClips(Array.isArray(data.clips) ? data.clips : []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [onExpired]);

  useEffect(() => {
    loadClips();
  }, [loadClips]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!title.trim()) {
      setError(isAr ? "يرجى إدخال عنوان المقطع / التوجيه." : "Please enter a title.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/solar/clips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          audience,
          discordUrl: discordUrl.trim() || SOLAR_TEAM_CLIPS_DEFAULT_URL,
          scheduledAt: scheduledAt || undefined,
          endsAt: endsAt || undefined,
        }),
      });
      if (res.status === 401) {
        onExpired();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(isAr ? "تعذر إضافة العنصر، تحقق من البيانات." : "Failed to create team clip.");
        return;
      }
      setTitle("");
      setDescription("");
      setScheduledAt("");
      setEndsAt("");
      setMessage(isAr ? "تمت إضافة مقطع الفريق بنجاح." : "Team clip added successfully.");
      await loadClips();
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
      const res = await fetch(`/api/admin/solar/clips?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        onExpired();
        return;
      }
      if (res.ok) {
        setClips((prev) => prev.filter((c) => c.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6" dir={dir}>
      <section className="dash-panel card-glow rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5 mb-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent)]/15 text-[var(--accent)]">
              <Clapperboard size={20} />
            </span>
            <div>
              <h2 className="text-xl font-bold text-[var(--text)]">
                {isAr ? "مقاطع الفريق" : "Team Clips"}
              </h2>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                {isAr
                  ? "أضف قسم مقاطع الفريق وحدد الفئة المستهدفة ليظهر لهم زر الدخول لقناة المقاطع."
                  : "Publish team clip announcements targeted to specific ranks with a Discord channel button."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadClips}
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
                {isAr ? "العنوان *" : "Title *"}
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isAr ? "مثال: إرسال مقاطع الفريق الأسبوعية" : "e.g. Submit Weekly Team Clips"}
                maxLength={160}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                required
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {isAr ? "الفئة المستهدفة *" : "Target Audience *"}
              </span>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as SolarMeetingAudience)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              >
                {SOLAR_MEETING_AUDIENCES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {isAr ? item.labelAr : item.labelEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <CalendarClock size={13} />
                {isAr ? "موعد التصوير (اختياري)" : "Shoot Date/Time (Optional)"}
              </span>
              <input
                type="datetime-local"
                dir="ltr"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <CalendarClock size={13} />
                {isAr ? "وقت الانتهاء (اختياري)" : "End Time (Optional)"}
              </span>
              <input
                type="datetime-local"
                dir="ltr"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1.5 md:col-span-2">
              <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <Link2 size={13} />
                {isAr ? "رابط الديسكورد" : "Discord Link"}
              </span>
              <input
                type="url"
                dir="ltr"
                value={discordUrl}
                onChange={(e) => setDiscordUrl(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              {isAr ? "التفاصيل / التعليمات (اختياري)" : "Details / Instructions (Optional)"}
            </span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={1500}
              placeholder={
                isAr
                  ? "اكتب تعليمات أو شروط مقاطع الفريق..."
                  : "Optional instructions or clip guidelines..."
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
                  : "Adding..."
                : isAr
                  ? "إضافة للقائمة"
                  : "Add Team Clip"}
            </button>
          </div>
        </form>
      </section>

      <section className="dash-panel rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-[var(--text)]">
          {isAr ? `قائمة مقاطع الفريق (${clips.length})` : `Team Clips List (${clips.length})`}
        </h3>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        ) : clips.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
            {isAr ? "لا توجد عناصر مضافة حالياً." : "No team clips added yet."}
          </div>
        ) : (
          <div className="space-y-3">
            {clips.map((clip) => {
              const attendance = clip.attendance ?? {};
              const attendingCount = Object.values(attendance).filter(s => s === "attending").length;
              const maybeCount = Object.values(attendance).filter(s => s === "maybe").length;
              const notAttendingCount = Object.values(attendance).filter(s => s === "not_attending").length;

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
                      <h4 className="text-base font-bold text-[var(--text)]">{clip.title}</h4>
                      <span className="inline-flex items-center rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/12 px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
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

                    <p className="text-[11px] text-[var(--text-muted)] truncate" dir="ltr">
                      {clip.discordUrl}
                    </p>

                    {Object.keys(attendance).length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border)]">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-400 px-2.5 py-0.5 text-[11px] font-semibold">
                          <CheckCircle2 size={11} />
                          {attendingCount}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-400 px-2.5 py-0.5 text-[11px] font-semibold">
                          <HelpCircle size={11} />
                          {maybeCount}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 text-rose-400 px-2.5 py-0.5 text-[11px] font-semibold">
                          <XCircle size={11} />
                          {notAttendingCount}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)] ml-auto">
                          {isAr ? "إجمالي الحضور:" : "Total:"} {Object.keys(attendance).length}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={clip.discordUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                    >
                      <ExternalLink size={13} />
                      {isAr ? "فتح الرابط" : "Open Link"}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(clip.id)}
                      disabled={deletingId === clip.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 size={13} />
                      {isAr ? "حذف" : "Delete"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
