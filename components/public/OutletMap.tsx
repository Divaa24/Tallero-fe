"use client";

import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Outlet } from "@/lib/types";

const marker = L.divIcon({
  className: "t-map-pin",
  html: '<span aria-hidden="true">T</span>',
  iconSize: [34, 42],
  iconAnchor: [17, 42],
});

function Focus({ outlet }: { outlet: Outlet }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([outlet.latitude, outlet.longitude], 13, { duration: 0.7 });
  }, [map, outlet]);
  return null;
}

export default function OutletMap({ outlets, selected }: { outlets: Outlet[]; selected: Outlet }) {
  const valid = outlets.filter((outlet) =>
    Number.isFinite(outlet.latitude) && Number.isFinite(outlet.longitude) &&
    !(outlet.latitude === 0 && outlet.longitude === 0)
  );
  if (!valid.length) return <p>Koordinat outlet belum tersedia.</p>;
  const center = valid.find((outlet) => outlet.id === selected.id) ?? valid[0];
  return (
    <div className="t-outlet-map" aria-label="Peta lokasi outlet">
      <MapContainer center={[center.latitude, center.longitude]} zoom={13} scrollWheelZoom={false}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Focus outlet={center} />
        {valid.map((outlet) => (
          <Marker key={outlet.id} position={[outlet.latitude, outlet.longitude]} icon={marker}>
            <Popup><strong>{outlet.name}</strong><br />{outlet.address}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
