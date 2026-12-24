import { MapPin, Navigation } from "lucide-react";
import {
  formatCoordinate,
  googleMapsDirectionsUrl,
  googleMapsSearchUrl,
} from "@/lib/maps";

export function OrderLocation({
  lat,
  lng,
  accuracy,
  showDirections = false,
}: {
  lat?: number | null;
  lng?: number | null;
  accuracy?: number | null;
  showDirections?: boolean;
}) {
  if (lat == null || lng == null) return null;

  return (
    <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <p className="flex items-start gap-2 text-sm">
        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <span>
          Vị trí GPS: {formatCoordinate(lat)}, {formatCoordinate(lng)}
          {accuracy != null ? (
            <span className="text-muted-foreground">
              {" "}
              · sai số khoảng {Math.round(accuracy)} m
            </span>
          ) : null}
        </span>
      </p>
      <div className="flex flex-wrap gap-2">
        <a
          href={googleMapsSearchUrl(lat, lng)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-medium text-primary shadow-sm md:min-h-9"
        >
          <MapPin className="size-4" aria-hidden />
          Mở Google Maps
        </a>
        {showDirections ? (
          <a
            href={googleMapsDirectionsUrl(lat, lng)}
            target="_blank"
            rel="noreferrer"
            className="brand-fill inline-flex min-h-11 items-center gap-1.5 rounded-2xl px-3 text-sm font-medium text-primary-foreground md:min-h-9"
          >
            <Navigation className="size-4" aria-hidden />
            Chỉ đường
          </a>
        ) : null}
      </div>
    </div>
  );
}
