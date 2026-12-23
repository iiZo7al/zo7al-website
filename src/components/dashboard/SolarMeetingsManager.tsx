"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  Link2,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
  Users,
  Video,
} from "lucide-react";
import DetailsDialog from "@/components/ui/DetailsDialog";
import { Skeleton } from "@/components/ui/Skeleton";
import SolarEventRsvpList from "./SolarEventRsvpList";
import type { SolarMember } from "@/lib/data/solar-members";
import { translateSolarRank } from "@/lib/data/solar-i18n";
import {
  SOLAR_MEETING_AUDIENCES,
  doesRankMatchMeetingAudience,
  getDefaultMeetingDiscordUrl,
  getMeetingAudienceLabel,
  isMeetingEnded,
  type SolarMeeting,
  type SolarMeetingAudience,
} from "@/lib/data/solar-meetings";

function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function SolarMeetingsManager({
  onExpired,
}: {
  onExpired: () => void;
}) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const [meetings, setMeetings] = useState<SolarMeeting[]>([]);
  const [members, setMembers] = useState<SolarMember[]>([]);
  const [customAdminLabels, setCustomAdminLabels] = useState<string[]>([]);
  const [attendanceMeeting, setAttendanceMeeting] = useState<SolarMeeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState<SolarMeetingAudience>("general");
  const [discordUrl, setDiscordUrl] = useState(getDefaultMeetingDiscordUrl("general"));
  const [scheduledAt, setScheduledAt] = useState(() => toLocalDateTimeInput(new Date(Date.now() + 30 * 60 * 1000)));
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [customEndsAt, setCustomEndsAt] = useState("");

  // Kept in state so rendering stays pure; ticks so ended items move on their own.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const loadMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const [res, membersRes, settingsRes] = await Promise.all([
        fetch("/api/admin/solar/meetings", { cache: "no-store" }),
        fetch("/api/admin/solar/members", { cache: "no-store" }),
        fetch("/api/admin/solar/settings", { cache: "no-store" }),
      ]);
      if (res.status === 401 || membersRes.status === 401 || settingsRes.status === 401) {
        onExpired();
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { meetings?: SolarMeeting[] };
        setMeetings(Array.isArray(data.meetings) ? data.meetings : []);
      }
      if (membersRes.ok) {
        const mData = (await membersRes.json()) as { members?: SolarMember[] };
        setMembers(Array.isArray(mData.members) ? mData.members : []);
      }
      if (settingsRes.ok) {
        const sData = (await settingsRes.json()) as {
          settings?: { customAdminSubTypes?: { label: string }[] };
        };
        const labels = Array.isArray(sData.settings?.customAdminSubTypes)
          ? sData.settings.customAdminSubTypes.map((s) => s.label)
          : [];
        setCustomAdminLabels(labels);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [onExpired]);

  useEffect(() => {
    queueMicrotask(() => void loadMeetings());
  }, [loadMeetings]);

  const handleAudienceChange = (nextAudience: SolarMeetingAudience) => {
    setAudience(nextAudience);
    setDiscordUrl(getDefaultMeetingDiscordUrl(nextAudience));
  };

  const setTodayTime = (hoursFromNow: number) => {
    const d = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
    setScheduledAt(toLocalDateTimeInput(d));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!title.trim()) {
      setError(isAr ? "يرجى إدخال عنوان الاجتماع." : "Please enter a meeting title.");
      return;
    }

    let resolvedEndsAt: string | undefined;
    if (scheduledAt) {
      if (durationMinutes === -1 && customEndsAt) {
        resolvedEndsAt = new Date(customEndsAt).toISOString();
      } else {
        const startMs = Date.parse(scheduledAt);
        if (Number.isFinite(startMs)) {
          resolvedEndsAt = new Date(startMs + durationMinutes * 60 * 1000).toISOString();
        }
      }
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/solar/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          audience,
          discordUrl: discordUrl.trim(),
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
          endsAt: resolvedEndsAt,
        }),
      });
      if (res.status === 401) {
        onExpired();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(isAr ? "تعذر إنشاء الاجتماع، تحقق من البيانات." : "Failed to create meeting.");
        return;
      }
      setTitle("");
      setDescription("");
      setCustomEndsAt("");
      setMessage(isAr ? "تمت إضافة الاجتماع بنجاح." : "Meeting created successfully.");
      await loadMeetings();
    } catch {
      setError(isAr ? "حدث خطأ أثناء الاتصال بالخادم." : "Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/solar/meetings?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        onExpired();
        return;
      }
      if (res.ok) {
        setMeetings((prev) => prev.filter((m) => m.id !== id));
      }
    } catch {
      setError(isAr ? "تعذر حذف الاجتماع." : "Failed to delete meeting.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleReviewRsvp = async (
    meetingId: string,
    userId: string,
    approvalStatus: "approved" | "rejected",
  ) => {
    const res = await fetch("/api/admin/solar/meetings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ meetingId, userId, approvalStatus }),
    });
    if (res.status === 401) {
      onExpired();
      return;
    }
    if (res.ok) {
      await loadMeetings();
    }
  };

  return (
    <div className="space-y-6" dir={dir}>
      <section className="dash-panel card-glow rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5 mb-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-rose-500/15 text-rose-400">
              <Video size={20} />
            </span>
            <div>
              <h2 className="text-xl font-bold text-[var(--text)]">
                {isAr ? "إدارة اجتماعات كلان Solar" : "Solar Clan Meetings"}
              </h2>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                {isAr
                  ? "حدد وقت الاجتماع اليوم والفئة المستهدفة. أي عضو يتغيب بعد انتهاء الوقت يصله إنذار تلقائي بعدم الحضور."
                  : "Schedule meetings by audience. Absent members automatically receive a warning when the meeting ends."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadMeetings}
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
                {isAr ? "عنوان الاجتماع *" : "Meeting Title *"}
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isAr ? "مثال: اجتماع صناع المحتوى اليوم" : "e.g. Today's Creators Sync"}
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
                onChange={(e) => handleAudienceChange(e.target.value as SolarMeetingAudience)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              >
                {SOLAR_MEETING_AUDIENCES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {isAr ? item.labelAr : item.labelEn}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                  <CalendarDays size={13} />
                  {isAr ? "بداية الاجتماع (اليوم / الوقت)" : "Meeting Start Time"}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTodayTime(0.5)}
                    className="rounded-lg border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {isAr ? "بعد 30 د" : "+30m"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTodayTime(1)}
                    className="rounded-lg border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {isAr ? "بعد ساعة" : "+1h"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTodayTime(3)}
                    className="rounded-lg border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {isAr ? "بعد 3 س" : "+3h"}
                  </button>
                </div>
              </div>
              <input
                type="datetime-local"
                dir="ltr"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <Clock size={13} />
                {isAr ? "مدة الاجتماع (لتفعيل الإنذار التلقائي بعد الانتهاء)" : "Duration (Auto-Warning Cutoff)"}
              </span>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              >
                <option value={15}>{isAr ? "15 دقيقة" : "15 minutes"}</option>
                <option value={30}>{isAr ? "30 دقيقة" : "30 minutes"}</option>
                <option value={60}>{isAr ? "ساعة واحدة" : "1 hour"}</option>
                <option value={120}>{isAr ? "ساعتان" : "2 hours"}</option>
                <option value={-1}>{isAr ? "وقت انتهاء مخصص" : "Custom end time"}</option>
              </select>
            </label>

            {durationMinutes === -1 && (
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  {isAr ? "وقت انتهاء الاجتماع" : "Meeting End Time"}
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
              {isAr ? "تفاصيل / محاور الاجتماع (اختياري)" : "Details / Agenda (Optional)"}
            </span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={1500}
              placeholder={
                isAr
                  ? "اكتب ملاحظات أو محاور الاجتماع..."
                  : "Optional notes or meeting agenda..."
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
                  ? "إضافة الاجتماع"
                  : "Create Meeting"}
            </button>
          </div>
        </form>
      </section>

      {(() => {
        const activeMeetings = meetings.filter((m) => !isMeetingEnded(m, now));
        const endedMeetings = meetings.filter((m) => isMeetingEnded(m, now));

        const renderMeetingCard = (meeting: SolarMeeting, ended: boolean) => {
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
          const attendedCount = meeting.attendedMemberIds?.length ?? 0;

          return (
            <article
              key={meeting.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-[var(--text)]">{meeting.title}</h4>
                  <span className="inline-flex items-center rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                    {getMeetingAudienceLabel(meeting.audience, locale)}
                  </span>
                  {ended && (
                    <span className="inline-flex items-center rounded-full border border-zinc-500/35 bg-zinc-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
                      {isAr ? "انتهى" : "Ended"}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                    <Users size={11} />
                    {isAr ? `الحضور: ${attendedCount}` : `Attended: ${attendedCount}`}
                  </span>
                  {meeting.autoWarnProcessed && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      <ShieldAlert size={11} />
                      {isAr
                        ? `تم إنذار المتغيبين (${meeting.warnedCount ?? 0})`
                        : `Auto-warned (${meeting.warnedCount ?? 0})`}
                    </span>
                  )}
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

                {meeting.description && (
                  <p className="text-xs text-[var(--text-muted)] whitespace-pre-wrap leading-relaxed">
                    {meeting.description}
                  </p>
                )}

                <p className="text-[11px] text-[var(--text-muted)] truncate" dir="ltr">
                  {meeting.discordUrl}
                </p>

                <SolarEventRsvpList
                  rsvps={meeting.rsvps ?? []}
                  isAr={isAr}
                  onReview={(userId, approvalStatus) =>
                    handleReviewRsvp(meeting.id, userId, approvalStatus)
                  }
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setAttendanceMeeting(meeting)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/20 cursor-pointer"
                >
                  <Users size={13} />
                  {isAr ? "الي جو والي ما جو" : "Attendance"}
                </button>
                <a
                  href={meeting.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                >
                  <ExternalLink size={13} />
                  {isAr ? "فتح الرابط" : "Open Link"}
                </a>
                <button
                  type="button"
                  onClick={() => handleDelete(meeting.id)}
                  disabled={deletingId === meeting.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 size={13} />
                  {isAr ? "حذف الاجتماع" : "Delete"}
                </button>
              </div>
            </article>
          );
        };

        return (
          <>
            <section className="dash-panel rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-4">
              <h3 className="text-lg font-bold text-[var(--text)]">
                {isAr
                  ? `الاجتماعات الحالية والقادمة (${activeMeetings.length})`
                  : `Active & Upcoming Meetings (${activeMeetings.length})`}
              </h3>

              {loading ? (
                <div className="space-y-3">
                  <Skeleton className="h-24 w-full rounded-2xl" />
                  <Skeleton className="h-24 w-full rounded-2xl" />
                </div>
              ) : activeMeetings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
                  {isAr ? "لا توجد اجتماعات حالية أو قادمة." : "No active or upcoming meetings."}
                </div>
              ) : (
                <div className="space-y-3">
                  {activeMeetings.map((m) => renderMeetingCard(m, false))}
                </div>
              )}
            </section>

            <section className="dash-panel rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-4">
              <h3 className="text-lg font-bold text-[var(--text)]">
                {isAr ? `انتهت (${endedMeetings.length})` : `Ended (${endedMeetings.length})`}
              </h3>

              {loading ? (
                <Skeleton className="h-24 w-full rounded-2xl" />
              ) : endedMeetings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
                  {isAr ? "لا توجد اجتماعات منتهية بعد." : "No ended meetings yet."}
                </div>
              ) : (
                <div className="space-y-3">
                  {endedMeetings.map((m) => renderMeetingCard(m, true))}
                </div>
              )}
            </section>
          </>
        );
      })()}

      {attendanceMeeting && (() => {
        const attendedMemberIds = new Set(attendanceMeeting.attendedMemberIds ?? []);
        const attendedUserIds = new Set(attendanceMeeting.attendedUserIds ?? []);
        const warnedUserIds = new Set(attendanceMeeting.warnedUserIds ?? []);
        const rsvpByUser = new Map((attendanceMeeting.rsvps ?? []).map((r) => [r.userId, r]));

        const targetMembers = members.filter((member) =>
          doesRankMatchMeetingAudience(member.rank, attendanceMeeting.audience, customAdminLabels),
        );

        const attendedList = members.filter(
          (member) =>
            attendedMemberIds.has(member.id) ||
            (member.userId ? attendedUserIds.has(member.userId) : false),
        );

        const absentList = targetMembers.filter(
          (member) =>
            !attendedMemberIds.has(member.id) &&
            !(member.userId && attendedUserIds.has(member.userId)),
        );

        return (
          <DetailsDialog
            title={
              isAr
                ? `الحضور والغياب · ${attendanceMeeting.title}`
                : `Attendance · ${attendanceMeeting.title}`
            }
            onClose={() => setAttendanceMeeting(null)}
          >
            <div className="space-y-5" dir={dir}>
              <div className="space-y-2.5">
                <h4 className="flex items-center gap-2 text-sm font-bold text-emerald-400">
                  <UserCheck size={16} />
                  {isAr ? `الي جو (${attendedList.length})` : `Attended (${attendedList.length})`}
                </h4>
                {attendedList.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)]">
                    {isAr ? "لم يحضر أي عضو." : "No members attended."}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {attendedList.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-[var(--text)] truncate">{member.name}</p>
                          <p className="text-[11px] text-[var(--text-muted)] truncate">
                            {translateSolarRank(member.rank, locale)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 shrink-0">
                          <CheckCircle2 size={11} />
                          {isAr ? "حضر" : "Attended"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <h4 className="flex items-center gap-2 text-sm font-bold text-rose-400">
                  <UserX size={16} />
                  {isAr ? `الي ما جو (${absentList.length})` : `Absent (${absentList.length})`}
                </h4>
                {absentList.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)]">
                    {isAr ? "الكل حضر!" : "Everyone attended!"}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {absentList.map((member) => {
                      const rsvp = member.userId ? rsvpByUser.get(member.userId) : undefined;
                      const isExcused =
                        rsvp?.status === "not_attending" && rsvp.approvalStatus === "approved";
                      const isWarned = member.userId ? warnedUserIds.has(member.userId) : false;

                      return (
                        <div
                          key={member.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[var(--text)] truncate">{member.name}</p>
                            <p className="text-[11px] text-[var(--text-muted)] truncate">
                              {translateSolarRank(member.rank, locale)}
                            </p>
                          </div>
                          {isExcused ? (
                            <span className="inline-flex items-center rounded-full border border-sky-500/35 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300 shrink-0">
                              {isAr ? "معذور" : "Excused"}
                            </span>
                          ) : isWarned ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 shrink-0">
                              <ShieldAlert size={11} />
                              {isAr ? "متغيب · تم إنذاره" : "Absent · Warned"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300 shrink-0">
                              {isAr ? "ما حضر" : "Absent"}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </DetailsDialog>
        );
      })()}
    </div>
  );
}
