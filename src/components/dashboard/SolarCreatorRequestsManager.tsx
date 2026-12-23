"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  getCreatorTargetRoleLabel,
  type SolarCreatorRequest,
} from "@/lib/data/solar-creator-requests";

export default function SolarCreatorRequestsManager({
  onExpired,
}: {
  onExpired: () => void;
}) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const [requests, setRequests] = useState<SolarCreatorRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/solar/creator-requests", { cache: "no-store" });
      if (res.status === 401) {
        onExpired();
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { requests?: SolarCreatorRequest[] };
        setRequests(Array.isArray(data.requests) ? data.requests : []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [onExpired]);

  useEffect(() => {
    queueMicrotask(() => void loadRequests());
  }, [loadRequests]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(
        `/api/admin/solar/creator-requests?id=${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      if (res.status === 401) {
        onExpired();
        return;
      }
      if (res.ok) {
        setRequests((prev) => prev.filter((r) => r.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  const filtered =
    statusFilter === "all"
      ? requests
      : requests.filter((r) => r.status === statusFilter);

  return (
    <section
      className="dash-panel card-glow rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-6"
      dir={dir}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent)]/15 text-[var(--accent)]">
            <Sparkles size={20} />
          </span>
          <div>
            <h2 className="text-xl font-bold text-[var(--text)]">
              {isAr ? "طلبات صناع المحتوى" : "Content Creator Requests"}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--text-muted)]">
              {isAr
                ? "عرض وإدارة وحذف الطلبات المرسلة من صناع المحتوى إلى كتّاب الأفكار والمصممين والممنتجين."
                : "View and delete requests sent by content creators to writers, designers, and editors."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-xs text-[var(--text)] outline-none"
          >
            <option value="all">{isAr ? "الكل" : "All"} ({requests.length})</option>
            <option value="pending">{isAr ? "قيد الانتظار" : "Pending"}</option>
            <option value="accepted">{isAr ? "قيد التنفيذ" : "In Progress"}</option>
            <option value="completed">{isAr ? "مكتمل" : "Completed"}</option>
            <option value="rejected">{isAr ? "مرفوض" : "Rejected"}</option>
          </select>

          <button
            type="button"
            onClick={loadRequests}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
          >
            <RefreshCw size={14} />
            {isAr ? "تحديث" : "Refresh"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
          {isAr ? "لا توجد طلبات حالياً." : "No creator requests found."}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => {
            const statusCfg =
              req.status === "completed"
                ? { label: isAr ? "مكتمل" : "Completed", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", Icon: CheckCircle2 }
                : req.status === "accepted"
                  ? { label: isAr ? "قيد التنفيذ" : "In Progress", cls: "bg-sky-500/15 text-sky-300 border-sky-500/30", Icon: Clock }
                  : req.status === "rejected"
                    ? { label: isAr ? "مرفوض" : "Rejected", cls: "bg-rose-500/15 text-rose-300 border-rose-500/30", Icon: XCircle }
                    : { label: isAr ? "قيد الانتظار" : "Pending", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30", Icon: Clock };

            const createdFormatted = new Intl.DateTimeFormat(locale, {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "Asia/Riyadh",
            }).format(new Date(req.createdAt));

            return (
              <article
                key={req.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[var(--text)]">{req.title}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusCfg.cls}`}
                    >
                      <statusCfg.Icon size={12} />
                      {statusCfg.label}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--text-muted)]">
                    {isAr ? "من: " : "From: "}
                    <strong className="text-[var(--text)]">{req.creatorName}</strong>
                    {" → "}
                    <strong className="text-[var(--accent)]">
                      {getCreatorTargetRoleLabel(req.targetRole, locale)}
                      {req.targetMemberName ? ` (${req.targetMemberName})` : ""}
                    </strong>
                    {" · "}
                    <span dir="ltr">{createdFormatted}</span>
                  </p>

                  {req.details && (
                    <p className="text-xs text-[var(--text-muted)] whitespace-pre-wrap leading-relaxed">
                      {req.details}
                    </p>
                  )}

                  {req.handledByName && (
                    <p className="text-xs text-[var(--text-muted)]">
                      {isAr ? "المسؤول: " : "Handled by: "}
                      <strong className="text-[var(--text)]">{req.handledByName}</strong>
                      {req.responseNote ? ` — ${req.responseNote}` : ""}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(req.id)}
                  disabled={deletingId === req.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 shrink-0 cursor-pointer"
                >
                  <Trash2 size={13} />
                  {isAr ? "حذف الطلب" : "Delete"}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
