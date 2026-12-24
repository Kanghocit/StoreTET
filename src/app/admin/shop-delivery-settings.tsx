"use client";

import { useActionState, useState } from "react";
import { MapPin, Save } from "lucide-react";
import {
  saveShopSettingsAction,
  type ShopSettingsState,
} from "@/app/actions/shop-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatCoordinate, googleMapsSearchUrl } from "@/lib/maps";
import { formatVnd } from "@/lib/money";

type ShopLocation = {
  lat: number;
  lng: number;
  accuracy: number | null;
};

export function ShopDeliverySettings({
  shopLat,
  shopLng,
  locationAccuracy,
  freeDeliveryKm,
  overDistanceFee,
}: {
  shopLat: number | null;
  shopLng: number | null;
  locationAccuracy: number | null;
  freeDeliveryKm: number;
  overDistanceFee: number;
}) {
  const [location, setLocation] = useState<ShopLocation | null>(
    shopLat != null && shopLng != null
      ? { lat: shopLat, lng: shopLng, accuracy: locationAccuracy }
      : null,
  );
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [state, action, pending] = useActionState<ShopSettingsState, FormData>(
    saveShopSettingsAction,
    null,
  );

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationError("Trình duyệt này không hỗ trợ lấy vị trí.");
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
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Bạn chưa cho phép truy cập vị trí. Hãy bật định vị rồi thử lại."
            : "Không lấy được vị trí shop. Hãy thử lại.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-base font-semibold">Giao hàng</h2>
        <p className="text-sm text-muted-foreground">
          Lấy vị trí shop, đặt số km miễn phí và phí khi khách ở xa hơn.
        </p>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          {location ? (
            <>
              <input type="hidden" name="shopLat" value={location.lat} />
              <input type="hidden" name="shopLng" value={location.lng} />
              {location.accuracy != null ? (
                <input
                  type="hidden"
                  name="locationAccuracy"
                  value={location.accuracy}
                />
              ) : null}
            </>
          ) : null}

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="text-sm font-medium">Vị trí shop</p>
            <Button
              type="button"
              variant={location ? "outline" : "default"}
              className="w-full sm:w-auto"
              onClick={requestLocation}
              disabled={locating}
            >
              <MapPin aria-hidden />
              {locating
                ? "Đang lấy vị trí..."
                : location
                  ? "Lấy lại vị trí shop"
                  : "Lấy vị trí shop"}
            </Button>
            {location ? (
              <div className="space-y-1">
                <p className="text-sm">
                  {formatCoordinate(location.lat)}, {formatCoordinate(location.lng)}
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
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Chưa có vị trí shop. Cần lấy vị trí trước khi nhận đơn ship.
              </p>
            )}
            {locationError ? (
              <p className="text-sm text-destructive" role="alert">
                {locationError}
              </p>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="freeDeliveryKm" className="text-sm font-medium">
                Số km miễn phí ship
              </label>
              <Input
                id="freeDeliveryKm"
                name="freeDeliveryKm"
                type="number"
                inputMode="decimal"
                min="0.1"
                step="0.1"
                required
                defaultValue={freeDeliveryKm}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="overDistanceFee" className="text-sm font-medium">
                Phí khi vượt số km
              </label>
              <Input
                id="overDistanceFee"
                name="overDistanceFee"
                type="number"
                inputMode="numeric"
                min="0"
                step="1000"
                required
                defaultValue={overDistanceFee}
              />
              <p className="text-xs text-muted-foreground">
                Hiện tại: {formatVnd(overDistanceFee)} nếu xa hơn {freeDeliveryKm} km.
              </p>
            </div>
          </div>

          {state && !state.ok ? (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          ) : null}
          {state?.ok ? (
            <p className="text-sm text-muted-foreground">Đã lưu cấu hình giao hàng.</p>
          ) : null}

          <Button type="submit" disabled={pending || !location}>
            <Save aria-hidden />
            {pending ? "Đang lưu..." : "Lưu cấu hình giao hàng"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
