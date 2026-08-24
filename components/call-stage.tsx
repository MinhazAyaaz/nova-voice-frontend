"use client";

import { LiveKitRoom, RoomAudioRenderer } from "@livekit/components-react";
import { useCallback, useState } from "react";

import type { ConnectionDetails } from "@/lib/types";

import { AgentPanel } from "./agent-panel";

type Phase =
  | { kind: "idle"; note?: string }
  | { kind: "connecting" }
  | { kind: "live"; details: ConnectionDetails }
  | { kind: "error"; message: string };

export function CallStage() {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });

  const startCall = useCallback(async () => {
    setPhase({ kind: "connecting" });
    try {
      const response = await fetch("/api/connection-details", {
        method: "POST",
      });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body?.error ?? `Request failed (${response.status})`);
      }
      setPhase({ kind: "live", details: body as ConnectionDetails });
    } catch (error) {
      setPhase({ kind: "error", message: (error as Error).message });
    }
  }, []);

  if (phase.kind === "live") {
    return (
      <LiveKitRoom
        serverUrl={phase.details.serverUrl}
        token={phase.details.token}
        connect
        audio
        video={false}
        // Nova's `end_call` tool deletes the room, so a normal goodbye also
        // lands here — treat it as the call simply being over.
        onDisconnected={() =>
          setPhase({ kind: "idle", note: "Call ended. Thanks for calling." })
        }
        onError={(error) => setPhase({ kind: "error", message: error.message })}
        className="grid min-h-dvh place-items-center px-6 py-12"
      >
        <RoomAudioRenderer />
        <AgentPanel roomName={phase.details.roomName} />
      </LiveKitRoom>
    );
  }

  return (
    <div className="grid min-h-dvh place-items-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div className="relative grid size-28 place-items-center">
          {phase.kind === "connecting" && (
            <span className="nova-pulse-ring absolute inset-0 rounded-full bg-accent/30" />
          )}
          <span className="relative grid size-28 place-items-center rounded-full bg-accent-soft text-3xl font-semibold text-accent">
            N
          </span>
        </div>

        <h1 className="mt-8 text-3xl font-semibold tracking-tight">
          Speak to Nova
        </h1>
        <p className="mt-3 text-balance text-muted">
          Nova is the voice receptionist for Parkline Dental. She can book a
          check-up, clean, or filling, handle a dental emergency, or take a
          message for the practice manager.
        </p>

        {phase.kind === "error" && (
          <p className="mt-6 w-full rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
            {phase.message}
          </p>
        )}

        {phase.kind === "idle" && phase.note && (
          <p className="mt-6 w-full rounded-xl bg-surface-2 px-4 py-3 text-sm text-muted">
            {phase.note}
          </p>
        )}

        <button
          type="button"
          onClick={() => void startCall()}
          disabled={phase.kind === "connecting"}
          className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-accent px-8 py-4 text-base font-semibold text-accent-fg shadow-lg shadow-accent/20 transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
            aria-hidden="true"
          >
            <path d="M4.6 4.2A1.9 1.9 0 0 1 6 3.5h2a1.5 1.5 0 0 1 1.5 1.3l.4 2.5a1.5 1.5 0 0 1-.8 1.6l-1 .5a10.5 10.5 0 0 0 5 5l.5-1a1.5 1.5 0 0 1 1.6-.8l2.5.4a1.5 1.5 0 0 1 1.3 1.5v2a1.9 1.9 0 0 1-2.1 1.9A16 16 0 0 1 4.6 4.2Z" />
          </svg>
          {phase.kind === "connecting"
            ? "Connecting…"
            : phase.kind === "error"
              ? "Try again"
              : "Start call"}
        </button>

        <p className="mt-4 text-xs text-muted">
          Your browser will ask for microphone access.
        </p>
      </div>
    </div>
  );
}
