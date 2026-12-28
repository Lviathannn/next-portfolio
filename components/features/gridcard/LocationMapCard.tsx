"use client";

import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { Locate, MapPin } from "lucide-react";
import { Map, MapMarker, MarkerContent, useMap } from "@/components/ui/map";
import { GridCard } from "./GridCard";

const MY_LOCATION = {
  label: "Banjaranyar, Ciamis",
  region: "Jawa Barat, Indonesia",
  latitude: -7.509568,
  longitude: 108.582619,
  zoom: 15,
};

function MapFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary/90 p-6 text-center text-white">
      <MapPin className="size-7 text-accent_primary" />
      <p className="text-sm font-semibold">{MY_LOCATION.label}</p>
      <p className="text-xs text-slate-400">{MY_LOCATION.region}</p>
    </div>
  );
}

class MapErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <MapFallback />;
    }
    return this.props.children;
  }
}

function ResetLocationControl() {
  const { map } = useMap();

  const handleResetLocation = () => {
    map?.flyTo({
      center: [MY_LOCATION.longitude, MY_LOCATION.latitude],
      zoom: MY_LOCATION.zoom,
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

export default function LocationMapCard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldRenderMap, setShouldRenderMap] = useState(false);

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
          <MapErrorBoundary>
            <Map
              center={[MY_LOCATION.longitude, MY_LOCATION.latitude]}
              zoom={MY_LOCATION.zoom}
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
                longitude={MY_LOCATION.longitude}
                latitude={MY_LOCATION.latitude}
              >
                <MarkerContent>
                  <div className="relative flex items-center justify-center">
                    <span className="absolute h-8 w-8 animate-ping rounded-full bg-accent_primary/50" />
                    <span className="relative h-4 w-4 rounded-full border-2 border-white bg-accent_primary shadow-lg" />
                  </div>
                </MarkerContent>
              </MapMarker>

              <ResetLocationControl />
            </Map>
          </MapErrorBoundary>
        ) : (
          <MapFallback />
        )}
      </div>
    </GridCard>
  );
}
