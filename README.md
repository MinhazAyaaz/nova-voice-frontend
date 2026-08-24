# Nova voice frontend

Next.js frontend for the Nova voice agent in [`../nova-ai-worker`](../nova-ai-worker).

- **`/`** — the call screen. Loads straight to a "Start call" button, then shows a
  live visualizer, mute, and end-call controls while you talk to Nova.
- **`/bookings`** — appointments Nova has confirmed.
- **`/inquiries`** — messages Nova took for the practice manager.

All three are reachable from the sidebar on the left.

## Setup

```bash
cp .env.local.example .env.local   # then fill in the three LIVEKIT_* values
npm install
npm run dev
```

The `LIVEKIT_*` credentials must belong to the **same LiveKit project** the
worker uses. The worker registers without an `agent_name`, so LiveKit's
automatic dispatch puts Nova into any new room in that project — the browser
creating a room is all it takes for her to join.

Start the worker alongside this app:

```bash
cd ../nova-ai-worker
python agent.py dev
```

If nothing joins the room within 8 seconds, the call screen says so — that
almost always means the worker isn't running.

## Where the data comes from

Nova's tools append to `nova-ai-worker/bookings.json`. This app reads that file
directly; set `NOVA_RECORDS_FILE` if the worker runs from somewhere else.

Two things about that file shape are worth knowing, because the UI depends on
them:

- `create_booking` writes `datetime` and `new_patient`; `book_emergency` writes
  neither, and adds `symptom` instead. Emergency bookings therefore show
  "Emergency slot — agreed on call" rather than a time.
- `take_message` entries have no `ref`.

Timestamps are written without a timezone, so they are parsed and displayed
exactly as recorded rather than being shifted into the viewer's offset.

The lists poll every 6 seconds (and on window focus), so records show up while a
call is still in progress.

## Notes

- Next.js 16 with Turbopack. Read the version-matched docs in
  `node_modules/next/dist/docs/` before changing framework-level code — see
  `AGENTS.md`.
- Access tokens are minted server-side in `app/api/connection-details/route.ts`
  with a 15-minute TTL and are never cached.
