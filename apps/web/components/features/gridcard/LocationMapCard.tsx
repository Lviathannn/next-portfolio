"use client";

import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { Locate, MapPin } from "lucide-react";
import { Map, MapMarker, MarkerContent, useMap } from "@/components/ui/map";
import { GridCard } from "./GridCard";

type LocationConfig = {
  label: string;
  region: string;
  latitude: number;
  longitude: number;
  zoom: number;
};

const DEFAULT_LOCATION: LocationConfig = {
  label: "Banjaranyar, Ciamis",
  region: "Jawa Barat, Indonesia",
  latitude: -7.509568,
  longitude: 108.582619,
  zoom: 15,
};

function MapFallback({ location }: { location: LocationConfig }) {
  return (
    <div className="bg-primary/90 flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-white">
      <MapPin className="text-accent_primary size-7" />
      <p className="text-sm font-semibold">{location.label}</p>
      <p className="text-xs text-slate-400">{location.region}</p>
    </div>
  );
}

class MapErrorBoundary extends Component<
  { children: ReactNode; location: LocationConfig },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <MapFallback location={this.props.location} />;
    }
    return this.props.children;
  }
}

function ResetLocationControl({ location }: { location: LocationConfig }) {
  const { map } = useMap();

  const handleResetLocation = () => {
    map?.flyTo({
      center: [location.longitude, location.latitude],
      zoom: location.zoom,
      bearing: 0,
      pitch: 0,
      duration: 1000,
    });
  };

  return (
    <div className="absolute right-2 bottom-10 z-10 flex flex-col gap-1.5">
      <div className="flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <button
          type="button"
          onClick={handleResetLocation}
          aria-label="Kembali ke lokasi awal"
          title="Kembali ke lokasi awal"
          className="flex size-8 items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Locate className="size-4" />
        </button>
      </div>
    </div>
  );
}

type LocationMapCardProps = {
  location?: {
    label?: string;
    region?: string;
    latitude?: string | number;
    longitude?: string | number;
  };
};

export default function LocationMapCard({ location }: LocationMapCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldRenderMap, setShouldRenderMap] = useState(false);

  const parsedLat = Number(location?.latitude);
  const parsedLng = Number(location?.longitude);

  const resolvedLocation: LocationConfig = {
    label: location?.label?.trim() || DEFAULT_LOCATION.label,
    region: location?.region?.trim() || DEFAULT_LOCATION.region,
    latitude:
      Number.isFinite(parsedLat) && location?.latitude !== undefined
        ? parsedLat
        : DEFAULT_LOCATION.latitude,
    longitude:
      Number.isFinite(parsedLng) && location?.longitude !== undefined
        ? parsedLng
        : DEFAULT_LOCATION.longitude,
    zoom: DEFAULT_LOCATION.zoom,
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldRenderMap) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRenderMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldRenderMap]);

  return (
    <GridCard className="relative h-full w-full">
      <div ref={containerRef} className="relative h-full w-full">
        {shouldRenderMap ? (
          <MapErrorBoundary location={resolvedLocation}>
            <Map
              center={[resolvedLocation.longitude, resolvedLocation.latitude]}
              zoom={resolvedLocation.zoom}
              scrollZoom={false}
              doubleClickZoom={false}
              boxZoom={false}
              touchZoomRotate={false}
              dragRotate={false}
              pitchWithRotate={false}
              pixelRatio={1.5}
              maxTileCacheSize={8}
              fadeDuration={0}
              canvasContextAttributes={{
                powerPreference: "low-power",
                antialias: false,
              }}
              className="h-full w-full"
            >
              <MapMarker
                longitude={resolvedLocation.longitude}
                latitude={resolvedLocation.latitude}
              >
                <MarkerContent>
                  <div className="relative flex items-center justify-center">
                    <span className="bg-accent_primary/50 absolute h-8 w-8 animate-ping rounded-full" />
                    <span className="bg-accent_primary relative h-4 w-4 rounded-full border-2 border-white shadow-lg" />
                  </div>
                </MarkerContent>
              </MapMarker>

              <ResetLocationControl location={resolvedLocation} />
            </Map>
          </MapErrorBoundary>
        ) : (
          <MapFallback location={resolvedLocation} />
        )}
      </div>
    </GridCard>
  );
}
