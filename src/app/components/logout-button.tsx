"use client";

import { useState, type ReactNode } from "react";

export function LogoutButton({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      className={className}
      disabled={pending}
      onClick={async () => {
        if (pending) return;
        setPending(true);
        try {
          await fetch("/api/auth/logout", { method: "POST" });
        } catch {
          // Still leave the page so a failed request does not trap the session UI.
        }
        window.location.assign("/");
      }}
    >
      {children}
    </button>
  );
}
