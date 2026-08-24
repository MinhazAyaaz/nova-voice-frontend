import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Booking, Inquiry, Records } from "./types";

/**
 * The agent appends to a JSON file next to `agent.py`. Point NOVA_RECORDS_FILE
 * somewhere else if the worker runs from a different directory.
 */
function recordsFile(): string {
  return (
    process.env.NOVA_RECORDS_FILE ??
    path.join(process.cwd(), "..", "nova-ai-worker", "bookings.json")
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** Newest first. The agent writes ISO-8601, which sorts correctly as text. */
function byNewest(a: { created_at: string }, b: { created_at: string }): number {
  return b.created_at.localeCompare(a.created_at);
}

export async function readRecords(): Promise<Records> {
  let raw: string;
  try {
    // The path is a runtime location outside this app (the worker's directory),
    // not a bundled asset. Without the ignore, Turbopack traces the entire
    // project into the server output just in case.
    raw = await readFile(/* turbopackIgnore: true */ recordsFile(), "utf8");
  } catch (error) {
    // The worker creates the file on its first run, so "missing" is the normal
    // state before any call has happened — not an error worth showing.
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { bookings: [], inquiries: [] };
    }
    return {
      bookings: [],
      inquiries: [],
      problem: `Could not read ${recordsFile()}: ${(error as Error).message}`,
    };
  }

  // A crashed worker can leave the file empty or half-written.
  if (raw.trim() === "") {
    return { bookings: [], inquiries: [] };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      bookings: [],
      inquiries: [],
      problem: `${recordsFile()} is not valid JSON.`,
    };
  }

  if (!Array.isArray(parsed)) {
    return {
      bookings: [],
      inquiries: [],
      problem: `${recordsFile()} should contain a JSON array.`,
    };
  }

  const bookings: Booking[] = [];
  const inquiries: Inquiry[] = [];

  for (const entry of parsed) {
    if (!isObject(entry)) continue;

    if (entry.type === "booking") {
      bookings.push({
        type: "booking",
        ref: asString(entry.ref),
        name: asString(entry.name),
        mobile: asString(entry.mobile),
        service: asString(entry.service),
        datetime: typeof entry.datetime === "string" ? entry.datetime : undefined,
        symptom: typeof entry.symptom === "string" ? entry.symptom : undefined,
        new_patient:
          typeof entry.new_patient === "boolean" ? entry.new_patient : undefined,
        urgent: entry.urgent === true,
        created_at: asString(entry.created_at),
      });
    } else if (entry.type === "message") {
      inquiries.push({
        type: "message",
        name: asString(entry.name),
        mobile: asString(entry.mobile),
        reason: asString(entry.reason),
        created_at: asString(entry.created_at),
      });
    }
  }

  bookings.sort(byNewest);
  inquiries.sort(byNewest);

  return { bookings, inquiries };
}
