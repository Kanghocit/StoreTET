"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { lookupOrderAction, type LookupOrderState } from "@/app/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveRecentOrder } from "@/lib/recent-orders";

export function OrderLookupForm() {
  const router = useRouter();
  const [state, action, pending] = useActionState<LookupOrderState, FormData>(
    lookupOrderAction,
    null,
  );

  useEffect(() => {
    if (state?.ok) {
      saveRecentOrder({
        code: state.code,
        phone: state.phone,
        checkoutKey: state.checkoutKey,
        total: state.total,
        fulfillmentType: state.fulfillmentType,
      });
      const params = new URLSearchParams();
      if (state.phone) params.set("phone", state.phone);
      else if (state.checkoutKey) params.set("k", state.checkoutKey);
      const query = params.toString();
      router.push(
        `/don-hang/${encodeURIComponent(state.code)}${query ? `?${query}` : ""}`,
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
        <Input id="phone" name="phone" inputMode="tel" />
        <p className="text-xs text-muted-foreground">
          Đơn ship cần số điện thoại. Đơn nhận tại shop chỉ cần mã đơn.
        </p>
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
