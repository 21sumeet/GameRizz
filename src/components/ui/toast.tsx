"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/** An optional button shown inside a toast, e.g. "Sign in". */
export interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastItem {
  id: string;
  message: string;
  action?: ToastAction;
}

interface ToastContextValue {
  /** Shows a short message that removes itself after a few seconds. */
  showToast: (message: string, action?: ToastAction) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/** How long a toast stays on screen before it removes itself. */
const TOAST_DURATION_MS = 5000;

/**
 * Remembers the toasts that are currently visible and draws them, top right.
 * It sits high in the tree so any screen below it can call useToast().
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, action?: ToastAction) => {
      const id = crypto.randomUUID();

      setToasts((current) =>
        // If the visitor clicks repeatedly, keep one copy instead of stacking.
        current.some((toast) => toast.message === message)
          ? current
          : [...current, { id, message, action }],
      );

      // Every toast cleans up after itself, so callers never have to.
      window.setTimeout(() => dismiss(id), TOAST_DURATION_MS);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* aria-live tells screen readers to announce a message when it appears. */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-6 right-4 left-4 z-50 flex flex-col items-end gap-2 sm:right-6 sm:left-auto"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-theme border border-danger bg-surface px-4 py-3 text-sm text-foreground shadow-lg"
          >
            <span>{toast.message}</span>
            {toast.action ? (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  dismiss(toast.id);
                }}
                className="shrink-0 rounded-theme px-2 py-1 text-xs font-semibold text-primary transition hover:brightness-110"
              >
                {toast.action.label}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Lets any component show a toast. Throws if the provider is missing above it. */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside <ToastProvider>.");
  }
  return context;
}