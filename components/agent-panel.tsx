"use client";

import {
  BarVisualizer,
  useConnectionState,
  useLocalParticipant,
  useRoomContext,
  useVoiceAssistant,
} from "@livekit/components-react";
import { ConnectionState } from "livekit-client";
import { useEffect, useState } from "react";

import type { AgentState } from "@livekit/components-react";

const STATUS: Record<AgentState, string> = {
  disconnected: "Nova has left the call",
  connecting: "Connecting to Nova",
  "pre-connect-buffering": "Connecting to Nova",
  initializing: "Nova is waking up",
  failed: "Nova could not start",
  idle: "Waiting for you",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Nova is speaking",
};

/** Only these states mean audio is actually flowing both ways. */
const ACTIVE: ReadonlySet<AgentState> = new Set<AgentState>([
  "idle",
  "listening",
  "thinking",
  "speaking",
]);

function MicIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M12 3.5a2.75 2.75 0 0 1 2.75 2.75v5a2.75 2.75 0 0 1-5.5 0v-5A2.75 2.75 0 0 1 12 3.5Z" />
      <path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21" />
      {muted && <path d="M4 4l16 16" />}
    </svg>
  );
}

function HangUpIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M4.6 4.2A1.9 1.9 0 0 1 6 3.5h2a1.5 1.5 0 0 1 1.5 1.3l.4 2.5a1.5 1.5 0 0 1-.8 1.6l-1 .5a10.5 10.5 0 0 0 5 5l.5-1a1.5 1.5 0 0 1 1.6-.8l2.5.4a1.5 1.5 0 0 1 1.3 1.5v2a1.9 1.9 0 0 1-2.1 1.9A16 16 0 0 1 4.6 4.2Z" />
      <path d="M15.5 4.5l5 5m0-5l-5 5" />
    </svg>
  );
}

export function AgentPanel({ roomName }: { roomName: string }) {
  const room = useRoomContext();
  const { state, audioTrack, agent } = useVoiceAssistant();
  const connectionState = useConnectionState();
  const { isMicrophoneEnabled, localParticipant, lastMicrophoneError } =
    useLocalParticipant();
  const [waitedForAgent, setWaitedForAgent] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);

  const connected = connectionState === ConnectionState.Connected;

  // Publishing the mic normally unblocks playback too, but if the browser still
  // refuses we need to say so — otherwise the call is silent with no clue why.
  useEffect(() => {
    if (!connected) return;
    room.startAudio().then(
      () => setAudioBlocked(false),
      () => setAudioBlocked(true),
    );
  }, [connected, room]);

  // If nothing ever joins the room, the most likely cause is that the Python
  // worker isn't running — worth saying out loud rather than spinning forever.
  useEffect(() => {
    if (!connected || agent) return;
    const timer = setTimeout(() => setWaitedForAgent(true), 8000);
    return () => clearTimeout(timer);
  }, [connected, agent]);

  // Derived rather than stored, so it clears itself the moment Nova joins.
  const agentLate = waitedForAgent && connected && !agent;
  const active = ACTIVE.has(state);
  const label =
    connectionState === ConnectionState.Reconnecting
      ? "Reconnecting"
      : STATUS[state];

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-3">
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
            active
              ? "bg-success-soft text-success"
              : state === "failed"
                ? "bg-danger-soft text-danger"
                : "bg-surface-2 text-muted"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              active ? "bg-success" : state === "failed" ? "bg-danger" : "bg-muted"
            }`}
          />
          {label}
        </span>
        <p className="font-mono text-xs text-muted">{roomName}</p>
      </div>

      <div
        data-lk-theme="default"
        className="nova-visualizer flex h-28 w-full items-center justify-center"
      >
        <BarVisualizer state={state} track={audioTrack} barCount={7} />
      </div>

      {agentLate && (
        <p className="max-w-sm rounded-xl bg-warn-soft px-4 py-3 text-center text-sm text-warn">
          Nobody has joined this room yet. Check that the Nova worker is running
          — <span className="font-mono">python agent.py dev</span> in{" "}
          <span className="font-mono">nova-ai-worker</span>.
        </p>
      )}

      {audioBlocked && (
        <button
          type="button"
          onClick={() =>
            void room.startAudio().then(
              () => setAudioBlocked(false),
              () => setAudioBlocked(true),
            )
          }
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg"
        >
          Enable sound
        </button>
      )}

      {lastMicrophoneError && (
        <p className="max-w-sm rounded-xl bg-danger-soft px-4 py-3 text-center text-sm text-danger">
          Nova can&rsquo;t hear you: {lastMicrophoneError.message}. Allow
          microphone access for this site and start the call again.
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() =>
            void localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)
          }
          aria-pressed={!isMicrophoneEnabled}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
            isMicrophoneEnabled
              ? "border-border bg-surface text-fg hover:bg-surface-2"
              : "border-danger/40 bg-danger-soft text-danger"
          }`}
        >
          <MicIcon muted={!isMicrophoneEnabled} />
          {isMicrophoneEnabled ? "Mute" : "Unmute"}
        </button>

        <button
          type="button"
          disabled={leaving}
          onClick={() => {
            setLeaving(true);
            void room.disconnect();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-danger px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <HangUpIcon />
          {leaving ? "Ending…" : "End call"}
        </button>
      </div>
    </div>
  );
}
