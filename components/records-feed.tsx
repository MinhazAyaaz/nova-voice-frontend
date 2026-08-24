"use client";

import { useCallback, useEffect, useState } from "react";

import { formatDateTime, formatShort, initials } from "@/lib/format";
import type { Booking, Inquiry, Records } from "@/lib/types";

const COPY = {
  bookings: {
    title: "Bookings",
    blurb: "Appointments Nova has taken, newest first.",
    empty: "No bookings yet. They appear here as soon as Nova confirms one.",
    unit: "booking",
  },
  inquiries: {
    title: "Inquiries",
    blurb:
      "Messages Nova took for the practice manager — fees, health funds, clinical advice and complaints.",
    empty: "No inquiries yet. Nova files anything out of her scope here.",
    unit: "inquiry",
  },
} as const;

function Avatar({ name }: { name: string }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold text-muted">
      {initials(name)}
    </span>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 truncate text-sm">{value}</dd>
    </div>
  );
}

function BookingRow({ booking }: { booking: Booking }) {
  // `book_emergency` records no appointment time — only `create_booking` does.
  const emergency = booking.datetime === undefined;

  return (
    <li className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start gap-4">
        <Avatar name={booking.name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-medium">{booking.name || "Unnamed caller"}</h3>
            {booking.urgent && (
              <span className="rounded-full bg-danger-soft px-2 py-0.5 text-xs font-medium text-danger">
                Urgent
              </span>
            )}
            {booking.new_patient === true && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
                New patient
              </span>
            )}
            {booking.new_patient === false && (
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-medium text-muted">
                Existing patient
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">{booking.service}</p>
        </div>
        {booking.ref && (
          <span className="shrink-0 rounded-lg bg-surface-2 px-2.5 py-1 font-mono text-xs text-muted">
            {booking.ref}
          </span>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-3">
        <Field
          label="Appointment"
          value={
            emergency
              ? "Emergency slot — agreed on call"
              : formatDateTime(booking.datetime as string)
          }
        />
        <Field label="Callback" value={booking.mobile || "—"} />
        <Field label="Taken" value={formatShort(booking.created_at)} />
      </dl>

      {booking.symptom && (
        <p className="mt-4 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          <span className="font-medium">Symptom: </span>
          {booking.symptom}
        </p>
      )}
    </li>
  );
}

function InquiryRow({ inquiry }: { inquiry: Inquiry }) {
  return (
    <li className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start gap-4">
        <Avatar name={inquiry.name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium">{inquiry.name || "Unnamed caller"}</h3>
          <p className="mt-0.5 text-sm text-muted">{inquiry.mobile || "No callback given"}</p>
        </div>
        <span className="shrink-0 text-xs text-muted">
          {formatShort(inquiry.created_at)}
        </span>
      </div>
      <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed">
        {inquiry.reason}
      </p>
    </li>
  );
}

export function RecordsFeed({
  kind,
  initial,
}: {
  kind: "bookings" | "inquiries";
  initial: Records;
}) {
  const [records, setRecords] = useState(initial);
  const [stale, setStale] = useState(false);
  const copy = COPY[kind];

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/records", { cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      setRecords((await response.json()) as Records);
      setStale(false);
    } catch {
      // A single failed poll is not worth interrupting the page for; flag it and
      // let the next tick recover.
      setStale(true);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => void refresh(), 6000);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  const items = kind === "bookings" ? records.bookings : records.inquiries;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">{copy.blurb}</p>
        </div>
        <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-muted">
          {items.length} {items.length === 1 ? copy.unit : `${copy.unit}s`}
        </span>
      </header>

      {records.problem && (
        <p className="mt-6 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">
          {records.problem}
        </p>
      )}

      {stale && (
        <p className="mt-6 rounded-xl bg-surface-2 px-4 py-3 text-sm text-muted">
          Couldn&rsquo;t reach the server for the latest records — showing the
          last successful read.
        </p>
      )}

      {items.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted">
          {copy.empty}
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {kind === "bookings"
            ? records.bookings.map((booking, index) => (
                <BookingRow
                  key={`${booking.ref}-${booking.created_at}-${index}`}
                  booking={booking}
                />
              ))
            : records.inquiries.map((inquiry, index) => (
                <InquiryRow
                  key={`${inquiry.created_at}-${index}`}
                  inquiry={inquiry}
                />
              ))}
        </ul>
      )}
    </div>
  );
}
