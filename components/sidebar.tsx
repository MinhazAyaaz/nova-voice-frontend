"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type IconProps = { className?: string };

function PhoneIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14.5 3.5a6 6 0 0 1 6 6M14 7a2.5 2.5 0 0 1 2.5 2.5" />
      <path d="M4.6 4.2A1.9 1.9 0 0 1 6 3.5h2a1.5 1.5 0 0 1 1.5 1.3l.4 2.5a1.5 1.5 0 0 1-.8 1.6l-1 .5a10.5 10.5 0 0 0 5 5l.5-1a1.5 1.5 0 0 1 1.6-.8l2.5.4a1.5 1.5 0 0 1 1.3 1.5v2a1.9 1.9 0 0 1-2.1 1.9A16 16 0 0 1 4.6 4.2Z" />
    </svg>
  );
}

function CalendarIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

function MessageIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.5 12.5a7.5 7.5 0 0 1-7.5 7.5H9l-4.5 2.5.9-3.7A7.5 7.5 0 0 1 13 5h.2a7.5 7.5 0 0 1 7.3 7.5Z" />
      <path d="M9.5 12h7M9.5 15.5h4" />
    </svg>
  );
}

const NAV = [
  { href: "/", label: "Call Nova", hint: "Start a voice call", Icon: PhoneIcon },
  {
    href: "/bookings",
    label: "Bookings",
    hint: "Appointments taken by Nova",
    Icon: CalendarIcon,
  },
  {
    href: "/inquiries",
    label: "Inquiries",
    hint: "Messages for the practice manager",
    Icon: MessageIcon,
  },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 flex h-dvh w-16 shrink-0 flex-col border-r border-border bg-surface md:w-64"
    >
      <div className="flex h-16 items-center gap-3 px-3 md:px-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-sm font-semibold text-accent-fg">
          N
        </span>
        <span className="hidden min-w-0 flex-col md:flex">
          <span className="truncate text-sm font-semibold">Nova</span>
          <span className="truncate text-xs text-muted">Parkline Dental</span>
        </span>
      </div>

      <ul className="flex flex-1 flex-col gap-1 px-2 py-3 md:px-3">
        {NAV.map(({ href, label, hint, Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                title={label}
                className={`group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors md:px-3 ${
                  active
                    ? "bg-accent-soft text-accent"
                    : "text-muted hover:bg-surface-2 hover:text-fg"
                }`}
              >
                <Icon className="size-5 shrink-0" />
                <span className="hidden min-w-0 flex-col md:flex">
                  <span className="truncate text-sm font-medium">{label}</span>
                  <span
                    className={`truncate text-xs ${active ? "text-accent/70" : "text-muted"}`}
                  >
                    {hint}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="hidden border-t border-border px-5 py-4 text-xs leading-relaxed text-muted md:block">
        <p className="font-medium text-fg">7 Albion St, Harris Park</p>
        <p className="mt-1">Mon–Thu 8:30–17:30</p>
        <p>Fri 8:30–16:00 · Sat 9:00–13:00</p>
      </div>
    </nav>
  );
}
