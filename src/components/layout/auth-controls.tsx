"use client";

import { Show, SignInButton, useUser } from "@clerk/nextjs";
import { useEffect } from "react";
import { buttonClassNames } from "@/components/ui/button";

/**
 * Landing-page auth control. Signed out: a Sign in button. Signed in: nothing
 * is rendered yet — the user id is logged so the wiring can be verified.
 */
export function AuthControls() {
  const { isSignedIn, user } = useUser();

  useEffect(() => {
    if (isSignedIn && user) {
      console.log("Clerk user id:", user.id);
    }
    // Fire-and-forget: the route reads the session and upserts the user.
    void fetch("/api/users", { method: "POST" }).catch((error) => {
      console.error("Failed to sync user:", error);
    });
  }, [isSignedIn, user]);

  return (
    <Show when="signed-out">
      <SignInButton mode="modal">
        <button
          type="button"
          className={buttonClassNames("secondary", "px-3 py-1.5 text-xs")}
        >
          Sign in
        </button>
      </SignInButton>
    </Show>
  );
}
