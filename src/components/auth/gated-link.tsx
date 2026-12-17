"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";

import { useAuthGuard } from "@/components/auth/use-auth-guard";

type LinkProps = ComponentProps<typeof Link>;

/**
 * A link to a feature that needs an account.
 *
 * Signed in           -> normal link, nothing extra happens.
 * Signed out          -> the click is stopped right here and a toast asks the
 *                        visitor to sign in. They never arrive on a page they
 *                        cannot use yet.
 * Clerk still loading -> we honestly do not know, so let the click through.
 *                        The destination page and the API re-check anyway.
 */
export function GatedLink({ onClick, ...props }: LinkProps) {
  const { requireAuth, isLoaded, isSignedIn } = useAuthGuard();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    // Someone else already dealt with this click, so leave it alone.
    if (event.defaultPrevented) return;

    if (isSignedIn) return;

    // Clerk is still waking up. Do not block a real visitor over a guess.
    if (!isLoaded) return;

    // The whole feature: stop the trip to /chat or /recommend, and show the
    // "Sign in to use this feature." toast on the landing page.
    event.preventDefault();
    requireAuth();
  }

  return <Link {...props} onClick={handleClick} />;
}