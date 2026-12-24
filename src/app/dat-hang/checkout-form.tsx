"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { createOrderAction, type CreateOrderState } from "@/app/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductImage } from "@/components/product-image";
import { formatVnd } from "@/lib/money";
import { cartTotal, readCart, writeCart } from "@/lib/cart-storage";
import { saveRecentOrder } from "@/lib/recent-orders";
import {
  distanceKm,
  formatCoordinate,
  formatKm,
  googleMapsSearchUrl,
  shippingFeeForDistance,
} from "@/lib/maps";
import type { CartLine } from "@/lib/shop-types";

type SharedLocation = {
  lat: number;
  lng: number;
  accuracy: number | null;
};

export function CheckoutForm({
  shopLat,
  shopLng,
  freeDeliveryKm,
  overDistanceFee,
}: {
  shopLat: number | null;
  shopLng: number | null;
  freeDeliveryKm: number;
  overDistanceFee: number;
}) {
  const router = useRouter();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [fulfillmentType, setFulfillmentType] = useState<"PICKUP" | "DELIVERY">(
    "PICKUP",
  );
  const [location, setLocation] = useState<SharedLocation | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [checkoutKey, setCheckoutKey] = useState("");
  const submitLock = useRef(false);
  const [state, action, pending] = useActionState<CreateOrderState, FormData>(
    createOrderAction,
    null,
  );
  const submitting = pending || Boolean(state?.ok);

  useEffect(() => {
    setCart(readCart());
    const stored = sessionStorage.getItem("KStore-checkout-key");
    const nextKey = stored || crypto.randomUUID();
    sessionStorage.setItem("KStore-checkout-key", nextKey);
    setCheckoutKey(nextKey);
    setReady(true);
  }, []);

  useEffect(() => {
    if (state?.ok) {
      writeCart([]);
      sessionStorage.removeItem("KStore-checkout-key");
      saveRecentOrder({
        code: state.code,
        phone: state.phone,
        checkoutKey: state.checkoutKey,
        total: state.total,
        fulfillmentType,
      });
      const params = new URLSearchParams();
      if (state.phone) params.set("phone", state.phone);
      else if (state.checkoutKey) params.set("k", state.checkoutKey);
      const query = params.toString();
      router.push(
        `/don-hang/${encodeURIComponent(state.code)}${query ? `?${query}` : ""}`,
      );
      return;
    }
    if (state && !state.ok) submitLock.current = false;
  }, [state, router, fulfillmentType]);

  const subtotal = useMemo(() => cartTotal(cart), [cart]);
  const itemsJson = JSON.stringify(
    cart.map((item) => ({ kind: item.kind, id: item.id, qty: item.qty })),
  );
  const shopReady = shopLat != null && shopLng != null;
  const deliveryDistance =
    fulfillmentType === "DELIVERY" &&
    location &&
    shopLat != null &&
    shopLng != null
      ? distanceKm(shopLat, shopLng, location.lat, location.lng)
      : null;
  const shippingFee =
    deliveryDistance != null
      ? shippingFeeForDistance(
          deliveryDistance,
          freeDeliveryKm,
          overDistanceFee,
        )
      : 0;
  const total = subtotal + shippingFee;

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationError("Trình duyệt này không hỗ trợ gửi vị trí.");
      return;
    }

    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Number.isFinite(position.coords.accuracy)
            ? position.coords.accuracy
            : null,
        });
        setLocating(false);
      },
      (error) => {
        setLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(
            "Bạn chưa cho phép truy cập vị trí. Hãy bật định vị rồi thử lại.",
          );
          return;
        }
        setLocationError(
          "Không lấy được vị trí hiện tại. Hãy thử lại ở nơi thoáng hơn.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  if (!ready) {
    return (
      <p className="text-sm text-muted-foreground">Đang tải giỏ hàng...</p>
    );
  }

  if (cart.length === 0 && !state?.ok) {
    return (
      <div className="glass space-y-3 rounded-[1.4rem] p-4">
        <p className="text-sm text-muted-foreground">Giỏ hàng đang trống.</p>
        <Button asChild>
          <Link href="/">Về cửa hàng</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      action={action}
      className="space-y-4"
      onSubmit={(event) => {
        if (submitLock.current || submitting) {
          event.preventDefault();
          return;
        }
        if (fulfillmentType === "DELIVERY" && locating) {
          event.preventDefault();
          setLocationError("Đang lấy vị trí, vui lòng đợi một chút.");
          return;
        }
        submitLock.current = true;
      }}
    >
      <input type="hidden" name="items" value={itemsJson} />
      <input type="hidden" name="checkoutKey" value={checkoutKey} />
      <input type="hidden" name="fulfillmentType" value={fulfillmentType} />
      {location ? (
        <>
          <input type="hidden" name="customerLat" value={location.lat} />
          <input type="hidden" name="customerLng" value={location.lng} />
          {location.accuracy != null ? (
            <input
              type="hidden"
              name="locationAccuracy"
              value={location.accuracy}
            />
          ) : null}
        </>
      ) : null}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company">Công ty</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <section className="glass space-y-3 rounded-[1.4rem] p-4">
        <h2 className="text-base font-semibold">Giỏ hàng</h2>
        {cart.map((item) => (
          <div
            key={`${item.kind}:${item.id}`}
            className="flex items-start gap-3"
          >
            <ProductImage src={item.imageUrl} alt={item.name} size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{item.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatVnd(item.price)} × {item.qty}
              </p>
            </div>
            <p className="text-sm font-semibold">
              {formatVnd(item.price * item.qty)}
            </p>
          </div>
        ))}
        {fulfillmentType === "DELIVERY" ? (
          <div className="space-y-2 border-t border-white/50 pt-3 text-sm">
            <div className="flex items-center justify-between">
              <span>Tạm tính</span>
              <span>{formatVnd(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>
                Phí ship
                {deliveryDistance != null
                  ? ` · ${formatKm(deliveryDistance)}`
                  : ""}
              </span>
              <span>
                {deliveryDistance == null
                  ? "Chưa tính"
                  : shippingFee > 0
                    ? formatVnd(shippingFee)
                    : "Miễn phí"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {location
                ? `Miễn phí trong ${freeDeliveryKm} km. Xa hơn sẽ tính ${formatVnd(overDistanceFee)}.`
                : "Gửi vị trí Google Maps nếu muốn shop tính khoảng cách và phí ship. Không gửi vẫn đặt được."}
            </p>
          </div>
        ) : null}
        <div className="flex items-center justify-between border-t border-white/50 pt-3 font-semibold">
          <span>Tổng tiền</span>
          <span className="text-cta">{formatVnd(total)}</span>
        </div>
      </section>

      <section className="glass space-y-3 rounded-[1.4rem] p-4">
        <h2 className="text-base font-semibold">Thông tin nhận hàng</h2>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Hình thức nhận hàng</legend>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="radio"
              name="fulfillmentChoice"
              checked={fulfillmentType === "PICKUP"}
              onChange={() => {
                setFulfillmentType("PICKUP");
                setLocation(null);
                setLocationError(null);
              }}
            />
            Nhận tại shop
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="radio"
              name="fulfillmentChoice"
              checked={fulfillmentType === "DELIVERY"}
              onChange={() => setFulfillmentType("DELIVERY")}
            />
            Ship tận nhà
          </label>
        </fieldset>
        {fulfillmentType === "PICKUP" ? (
          <p className="text-sm text-muted-foreground">
            Nhận tại shop không cần nhập tên và số điện thoại.
          </p>
        ) : null}
        {fulfillmentType === "DELIVERY" ? (
          <>
            <div className="space-y-1">
              <label htmlFor="customerName" className="text-sm font-medium">
                Tên khách{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </label>
              <Input
                id="customerName"
                name="customerName"
                required
                autoComplete="name"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="customerPhone" className="text-sm font-medium">
                Số điện thoại{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </label>
              <Input
                id="customerPhone"
                name="customerPhone"
                required
                inputMode="tel"
                autoComplete="tel"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="customerAddress" className="text-sm font-medium">
                Địa chỉ giao hàng{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </label>
              <Input
                id="customerAddress"
                name="customerAddress"
                required
                autoComplete="street-address"
              />
            </div>
            <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <p className="text-sm font-medium">
                Vị trí Google Maps (không bắt buộc)
              </p>
              <p className="text-sm text-muted-foreground">
                Có thể gửi vị trí hiện tại để shop mở Google Maps và tính phí
                nếu xa hơn {freeDeliveryKm} km.
              </p>
              {!shopReady ? (
                <p className="text-sm text-muted-foreground">
                  Shop chưa lưu vị trí nên chưa tính được phí theo km. Vẫn đặt
                  hàng được.
                </p>
              ) : null}
              <Button
                type="button"
                variant={location ? "outline" : "default"}
                className="w-full"
                onClick={requestLocation}
                disabled={locating}
              >
                <MapPin aria-hidden />
                {locating
                  ? "Đang lấy vị trí..."
                  : location
                    ? "Lấy lại vị trí"
                    : "Gửi vị trí hiện tại"}
              </Button>
              {location ? (
                <div className="space-y-2">
                  <p className="text-sm">
                    Đã lấy vị trí: {formatCoordinate(location.lat)},{" "}
                    {formatCoordinate(location.lng)}
                    {location.accuracy != null
                      ? ` · sai số khoảng ${Math.round(location.accuracy)} m`
                      : ""}
                  </p>
                  <a
                    href={googleMapsSearchUrl(location.lat, location.lng)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline md:min-h-9"
                  >
                    Xem trên Google Maps
                  </a>
                  <button
                    type="button"
                    className="block text-sm text-muted-foreground transition-all duration-150 hover:underline active:scale-95 active:brightness-95"
                    onClick={() => {
                      setLocation(null);
                      setLocationError(null);
                    }}
                  >
                    Bỏ vị trí
                  </button>
                </div>
              ) : null}
              {locationError ? (
                <p className="text-sm text-destructive" role="alert">
                  {locationError}
                </p>
              ) : null}
            </div>
          </>
        ) : null}
        <div className="space-y-1">
          <label htmlFor="note" className="text-sm font-medium">
            Ghi chú
          </label>
          <Input id="note" name="note" />
        </div>
      </section>

      {state && !state.ok ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      {state?.ok ? (
        <p className="text-sm text-muted-foreground">
          Đặt hàng thành công. Mã đơn {state.code}.
        </p>
      ) : null}

      <Button
        type="submit"
        variant="cta"
        className="w-full"
        disabled={submitting || !checkoutKey}
      >
        {submitting ? "Đang gửi đơn..." : "Xác nhận đặt hàng"}
      </Button>
    </form>
  );
}
