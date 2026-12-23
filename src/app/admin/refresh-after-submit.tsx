"use client";

import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { useEffect, useRef } from "react";

/** Đặt trong form; khi submit xong (pending -> false) gọi router.refresh() để cập nhật data không reload trang. */
export function RefreshAfterSubmit({
  onComplete,
  refresh = true,
}: {
  onComplete?: () => void;
  refresh?: boolean;
}) {
  const router = useRouter();
  const { pending } = useFormStatus();
  const prev = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (prev.current && !pending) {
      if (refresh) router.refresh();
      onCompleteRef.current?.();
    }
    prev.current = pending;
  }, [pending, refresh, router]);

  return null;
}
