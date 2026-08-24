import { AccessToken } from "livekit-server-sdk";

import type { ConnectionDetails } from "@/lib/types";

/**
 * Mints a short-lived join token for a fresh room.
 *
 * The Nova worker registers without an `agent_name`, so LiveKit's automatic
 * dispatch sends it into any new room in the project — creating the room by
 * joining it is all that is needed to get the agent on the call.
 */
export async function POST(): Promise<Response> {
  const serverUrl = process.env.LIVEKIT_URL;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;

  const missing = Object.entries({
    LIVEKIT_URL: serverUrl,
    LIVEKIT_API_KEY: apiKey,
    LIVEKIT_API_SECRET: apiSecret,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0 || !serverUrl || !apiKey || !apiSecret) {
    return Response.json(
      {
        error: `Missing ${missing.join(", ")}. Copy .env.local.example to .env.local and fill in your LiveKit project credentials.`,
      },
      { status: 500 },
    );
  }

  const roomName = `nova-call-${crypto.randomUUID().slice(0, 8)}`;
  const identity = `caller-${crypto.randomUUID().slice(0, 8)}`;

  const at = new AccessToken(apiKey, apiSecret, {
    identity,
    name: "Caller",
    // Long enough for a reception call, short enough to be worthless if leaked.
    ttl: "15m",
  });

  at.addGrant({
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
  });

  const details: ConnectionDetails = {
    serverUrl,
    token: await at.toJwt(),
    roomName,
  };

  // Never let a proxy or the browser hold on to a credential.
  return Response.json(details, {
    headers: { "Cache-Control": "no-store" },
  });
}
