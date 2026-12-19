"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";

import { buttonClassNames } from "@/components/ui/button";

/** Trim long addresses so the nav never wraps. The full value stays in the menu. */
function shortenEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!domain || email.length <= 26) return email;

  return `${local.slice(0, 12)}…@${domain}`;
}

export function UserMenu() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const email = user?.primaryEmailAddress?.emailAddress ?? "Signed in";
  const initial = email.charAt(0).toUpperCase();

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Account menu for ${email}`}
        className={buttonClassNames("secondary", "px-3 py-1.5 text-xs")}
      >
        <span
          aria-hidden
          className="flex size-5 items-center justify-center rounded-full bg-primary text-[0.65rem] font-bold text-primary-foreground"
        >
          {initial}
        </span>
        <span className="hidden max-w-40 truncate text-muted sm:block">
          {shortenEmail(email)}
        </span>
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 w-56 rounded-theme border border-border bg-surface p-1.5 shadow-lg"
        >
          <p className="truncate px-2.5 py-1.5 text-xs text-muted">{email}</p>
          <button
            type="button"
            role="menuitem"
            onClick={() => void signOut({ redirectUrl: "/" })}
            className="w-full rounded-theme px-2.5 py-2 text-left text-xs font-semibold text-foreground transition hover:bg-background hover:text-primary"
          >
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}