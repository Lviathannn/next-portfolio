"use client";

import { Locate } from "lucide-react";
import { Map, MapMarker, MarkerContent, useMap } from "@/components/ui/map";
import { GridCard } from "./GridCard";

const MY_LOCATION = {
  label: "Banjaranyar, Ciamis",
  region: "Jawa Barat, Indonesia",
  latitude: -7.509568,
  longitude: 108.582619,
  zoom: 15,
};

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
    <div className="absolute bottom-10 right-2 z-10 flex flex-col gap-1.5">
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
  return (
    <GridCard className="min-h-75 relative sm:col-start-4 sm:col-end-6">
      <Map
        center={[MY_LOCATION.longitude, MY_LOCATION.latitude]}
        zoom={MY_LOCATION.zoom}
        doubleClickZoom={false}
        touchZoomRotate={false}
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
    </GridCard>
  );
}
