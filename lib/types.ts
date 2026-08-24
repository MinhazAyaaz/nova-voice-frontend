/**
 * Shapes written by the Nova agent's function tools in `nova-ai-worker/agent.py`.
 *
 * The two booking tools do not write the same fields: `create_booking` writes
 * `datetime` and `new_patient`, while `book_emergency` writes `symptom` and no
 * appointment time at all. Everything that only one of them writes is optional.
 */

export type Booking = {
  type: "booking";
  ref: string;
  name: string;
  mobile: string;
  service: string;
  /** Routine bookings only — `book_emergency` does not record a time. */
  datetime?: string;
  /** Emergency bookings only. */
  symptom?: string;
  /** Routine bookings only. */
  new_patient?: boolean;
  urgent: boolean;
  created_at: string;
};

/** Written by `take_message` for anything out of the agent's scope. */
export type Inquiry = {
  type: "message";
  name: string;
  mobile: string;
  reason: string;
  created_at: string;
};

export type Records = {
  bookings: Booking[];
  inquiries: Inquiry[];
  /** Set when the store could not be read, so the UI can say why it is empty. */
  problem?: string;
};

export type ConnectionDetails = {
  serverUrl: string;
  token: string;
  roomName: string;
};
