"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { lookupOrderAction, type LookupOrderState } from "@/app/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function OrderLookupForm() {
  const router = useRouter();
  const [state, action, pending] = useActionState<LookupOrderState, FormData>(
    lookupOrderAction,
    null,
  );

  useEffect(() => {
    if (state?.ok) {
      router.push(
        `/don-hang/${encodeURIComponent(state.code)}?phone=${encodeURIComponent(state.phone)}`,
      );
    }
  }, [state, router]);

  return (
    <form action={action} className="glass space-y-3 rounded-[1.4rem] p-4">
      <div className="space-y-1">
        <label htmlFor="code" className="text-sm font-medium">
          Mã đơn
        </label>
        <Input id="code" name="code" required placeholder="DH-20261224-001" />
      </div>
      <div className="space-y-1">
        <label htmlFor="phone" className="text-sm font-medium">
          Số điện thoại
        </label>
        <Input id="phone" name="phone" required inputMode="tel" />
      </div>
      {state && !state.ok ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Đang tìm..." : "Xem đơn hàng"}
      </Button>
    </form>
  );
}
