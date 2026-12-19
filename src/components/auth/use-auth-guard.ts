"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import { useCallback } from "react";

import { useToast } from "@/components/ui/toast";
import { SIGN_IN_REQUIRED_MESSAGE } from "@/config/constants";

/**
 * Checks if "is this visitor allowed to use a feature that needs an account?".
 *
 * Ask it with requireAuth(). It replies true when the visitor is signed in.
 * When they are not, it shows a toast inviting them to sign in, then replies
 * false so the caller can stop.
 *
 * It also hands back the raw Clerk state. A click handler has to choose between
 * "block them" and "let them through", and it cannot do that unless it can tell
 * "signed out" apart from "still loading".
 */
export function useAuthGuard() {
  const { isLoaded, isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const { showToast } = useToast();

  const requireAuth = useCallback(() => {
    if (isSignedIn) return true;

    // Clerk is still waking up, so we genuinely do not know yet.
    // Say nothing rather than falsely telling someone they are signed out.
    if (!isLoaded) return false;

    showToast(SIGN_IN_REQUIRED_MESSAGE, {
      label: "Sign in",
      // Opens Clerk's sign-in pop-up straight from the toast button.
      onClick: () => openSignIn(),
    });
    return false;
  }, [isLoaded, isSignedIn, openSignIn, showToast]);

  return { requireAuth, isLoaded, isSignedIn: Boolean(isSignedIn) };
}