"use client";

import { Show, SignInButton, useUser } from "@clerk/nextjs";
import { useEffect } from "react";

import { UserMenu } from "@/components/layout/user-menu";
import { buttonClassNames } from "@/components/ui/button";

/**
 * Landing-page auth control. Signed out: a Sign in button. Signed in: an email
 * menu with a sign-out action. Also syncs the Clerk user into our DB.
 */
export function AuthControls() {
  const { user } = useUser();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;

    console.log("Clerk user id:", userId);

    // Fire-and-forget: the route reads the session and upserts the user.
    void fetch("/api/users", { method: "POST" }).catch((error) => {
      console.error("Failed to sync user:", error);
    });
  }, [userId]);

  return (
    <>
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

      <Show when="signed-in">
        <UserMenu />
      </Show>
    </>
  );
}