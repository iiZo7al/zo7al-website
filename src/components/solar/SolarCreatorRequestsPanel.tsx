"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Inbox,
  Send,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  SOLAR_CREATOR_TARGET_ROLES,
  getCreatorTargetRoleLabel,
  type SolarCreatorRequest,
  type SolarCreatorRequestStatus,
  type SolarCreatorTargetRole,
} from "@/lib/data/solar-creator-requests";
import type { SolarCreatorRequestsState } from "@/lib/server/solar-member-status";

function getStatusBadge(status: SolarCreatorRequestStatus, isAr: boolean) {
  switch (status) {
    case "accepted":
      return {
        label: isAr ? "تم الاستلام / قيد التنفيذ" : "In Progress",
        cls: "bg-sky-500/15 text-sky-300 border-sky-500/30",
        Icon: Clock,
      };
    case "completed":
      return {
        label: isAr ? "مكتمل" : "Completed",
        cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
        Icon: CheckCircle2,
      };
    case "rejected":
      return {
        label: isAr ? "مرفوض" : "Rejected",
        cls: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        Icon: XCircle,
      };
    default:
      return {
        label: isAr ? "قيد الانتظار" : "Pending",
        cls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        Icon: Clock,
      };
  }
}

export default function SolarCreatorRequestsPanel({
  state,
  locale,
  onUpdated,
}: {
  state: SolarCreatorRequestsState;
  locale: string;
  onUpdated: () => void;
}) {
  const isAr = locale === "ar";

  const [targetRole, setTargetRole] = useState<SolarCreatorTargetRole>("designer");
  const [targetMemberId, setTargetMemberId] = useState("");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredTargetMembers = useMemo(
    () => state.targetMembers.filter((m) => m.role === targetRole),
    [state.targetMembers, targetRole],
  );

  if (!state.canSend && !state.productionRole) {
    return null;
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!title.trim()) {
      setFormError(isAr ? "يرجى كتابة عنوان الطلب." : "Please enter a request title.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/solar/creator-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetRole,
          targetMemberId: targetMemberId || undefined,
          title: title.trim(),
          details: details.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFormError(
          isAr ? "تعذر إرسال الطلب، حاول مرة أخرى." : "Failed to send request.",
        );
        return;
      }
      setTitle("");
      setDetails("");
      setTargetMemberId("");
      setFormSuccess(isAr ? "تم إرسال الطلب بنجاح!" : "Request sent successfully!");
      onUpdated();
    } catch {
      setFormError(isAr ? "حدث خطأ في الاتصال." : "Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(
        `/api/solar/creator-requests?id=${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      if (res.ok) {
        onUpdated();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateStatus = async (
    id: string,
    status: "accepted" | "completed" | "rejected",
  ) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/solar/creator-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          responseNote: noteDrafts[id] ?? "",
        }),
      });
      if (res.ok) {
        onUpdated();
      }
    } finally {
      setBusyId(null);
    }
  };

  const renderRequestCard = (req: SolarCreatorRequest, mode: "sent" | "incoming") => {
    const badge = getStatusBadge(req.status, isAr);
    const createdFormatted = new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Riyadh",
    }).format(new Date(req.createdAt));

    return (
      <article
        key={req.id}
        className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
              {req.title}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {mode === "sent" ? (
                <>
                  {isAr ? "موجه إلى: " : "To: "}
                  <strong className="text-[var(--text)]">
                    {getCreatorTargetRoleLabel(req.targetRole, locale)}
                    {req.targetMemberName ? ` — ${req.targetMemberName}` : ""}
                  </strong>
                </>
              ) : (
                <>
                  {isAr ? "من صانع المحتوى: " : "From Creator: "}
                  <strong className="text-[var(--text)]">{req.creatorName}</strong>
                </>
              )}
              {" · "}
              <span dir="ltr">{createdFormatted}</span>
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.cls}`}
          >
            <badge.Icon size={13} />
            {badge.label}
          </span>
        </div>

        {req.details && (
          <p className="text-xs text-[var(--text)] leading-relaxed whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            {req.details}
          </p>
        )}

        {req.handledByName && (
          <p className="text-xs text-[var(--text-muted)]">
            {isAr ? "المسؤول عن التنفيذ: " : "Handled by: "}
            <strong className="text-[var(--text)]">{req.handledByName}</strong>
          </p>
        )}

        {req.responseNote && (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text)]">
            {isAr ? `ملاحظة: ${req.responseNote}` : `Note: ${req.responseNote}`}
          </p>
        )}

        {mode === "sent" && req.status === "pending" && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleDelete(req.id)}
              disabled={busyId === req.id}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer"
            >
              <Trash2 size={13} />
              {isAr ? "إلغاء الطلب" : "Cancel Request"}
            </button>
          </div>
        )}

        {mode === "incoming" && (req.status === "pending" || req.status === "accepted") && (
          <div className="space-y-2.5 pt-1 border-t border-[var(--border)]">
            <input
              type="text"
              value={noteDrafts[req.id] ?? req.responseNote ?? ""}
              onChange={(e) =>
                setNoteDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))
              }
              placeholder={
                isAr ? "ملاحظة اختيارية لصانع المحتوى..." : "Optional note for the creator..."
              }
              maxLength={1000}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
            />
            <div className="flex flex-wrap items-center gap-2">
              {req.status === "pending" && (
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(req.id, "accepted")}
                  disabled={busyId === req.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/35 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 disabled:opacity-50 cursor-pointer"
                >
                  <Clock size={13} />
                  {isAr ? "استلام الطلب" : "Accept"}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleUpdateStatus(req.id, "completed")}
                disabled={busyId === req.id}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle2 size={13} />
                {isAr ? "تم الإنجاز" : "Mark Completed"}
              </button>
              <button
                type="button"
                onClick={() => handleUpdateStatus(req.id, "rejected")}
                disabled={busyId === req.id}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/25 disabled:opacity-50 cursor-pointer"
              >
                <XCircle size={13} />
                {isAr ? "رفض" : "Reject"}
              </button>
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-8">
      {state.canSend && (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent)]/15 text-[var(--accent)]">
              <Sparkles size={20} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[var(--text)]">
                {isAr ? "إرسال طلب لفريق الإنتاج" : "Send Request to Production Team"}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {isAr
                  ? "اطلب فكرة من كاتب الأفكار أو تصميماً من المصمم أو مونتاجاً من الممنتج."
                  : "Request an idea from writers, artwork from designers, or editing from video editors."}
              </p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  {isAr ? "القسم المطلوب *" : "Target Department *"}
                </span>
                <select
                  value={targetRole}
                  onChange={(e) => {
                    setTargetRole(e.target.value as SolarCreatorTargetRole);
                    setTargetMemberId("");
                  }}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  {SOLAR_CREATOR_TARGET_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {isAr ? r.labelAr : r.labelEn}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  {isAr ? "تحديد عضو معين (اختياري)" : "Specific Member (Optional)"}
                </span>
                <select
                  value={targetMemberId}
                  onChange={(e) => setTargetMemberId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="">
                    {isAr ? "الجميع في هذا القسم" : "Anyone in this department"}
                  </option>
                  {filteredTargetMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {isAr ? "عنوان الطلب *" : "Request Title *"}
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={160}
                placeholder={
                  isAr
                    ? "مثال: تصميم صورة مصغرة لفيديو التحدي"
                    : "e.g. Thumbnail for challenge video"
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                required
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {isAr ? "تفاصيل الطلب" : "Request Details"}
              </span>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
                maxLength={2000}
                placeholder={
                  isAr
                    ? "اشرح الفكرة أو المتطلبات والروابط المطلوبة..."
                    : "Describe the requirements, references, or links..."
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
            </label>

            {formError && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300">
                {formError}
              </p>
            )}
            {formSuccess && (
              <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
                {formSuccess}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60 cursor-pointer"
                style={{ background: "var(--accent)", color: "#07080B" }}
              >
                <Send size={15} />
                {submitting
                  ? isAr
                    ? "جاري الإرسال..."
                    : "Sending..."
                  : isAr
                    ? "إرسال الطلب"
                    : "Send Request"}
              </button>
            </div>
          </form>

          <div className="space-y-3 pt-2 border-t border-[var(--border)]">
            <h3 className="text-sm font-bold text-[var(--text)]">
              {isAr
                ? `طلباتي المرسلة (${state.sentRequests.length})`
                : `My Sent Requests (${state.sentRequests.length})`}
            </h3>
            {state.sentRequests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-6 text-center text-xs text-[var(--text-muted)]">
                {isAr ? "لم ترسل أي طلبات بعد." : "You haven't sent any requests yet."}
              </div>
            ) : (
              <div className="space-y-3">
                {state.sentRequests.map((req) => renderRequestCard(req, "sent"))}
              </div>
            )}
          </div>
        </section>
      )}

      {state.productionRole && (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent)]/15 text-[var(--accent)]">
              <Inbox size={20} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[var(--text)]">
                {isAr ? "الطلبات الواردة من صناع المحتوى" : "Incoming Creator Requests"}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {isAr
                  ? `الطلبات الموجهة لقسم (${getCreatorTargetRoleLabel(state.productionRole, locale)}).`
                  : `Requests sent to ${getCreatorTargetRoleLabel(state.productionRole, locale)}.`}
              </p>
            </div>
          </div>

          {state.incomingRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
              {isAr ? "لا توجد طلبات واردة حالياً." : "No incoming requests right now."}
            </div>
          ) : (
            <div className="space-y-3">
              {state.incomingRequests.map((req) => renderRequestCard(req, "incoming"))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
