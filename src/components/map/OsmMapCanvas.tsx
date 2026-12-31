import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import type { GeoPoint } from '@/src/types';
import { cn } from '@/src/utils/cn';

export interface OsmMapProps {
  center: { lat: number; lng: number };
  zoom?: number;
  selectable?: boolean;
  approximateRadiusMeters?: number;
  onSelectLocation?: (coords: { lat: number; lng: number }) => void;
  routePoints?: GeoPoint[];
  heightClassName?: string;
  className?: string;
}

function createPinIcon(color: string, size = 20): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(10,59,46,0.32);"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function OsmMapCanvas({
  center,
  zoom = 14,
  selectable = false,
  approximateRadiusMeters,
  onSelectLocation,
  routePoints,
  heightClassName = 'h-56',
  className,
}: OsmMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const startMarkerRef = useRef<L.Marker | null>(null);
  const endMarkerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectLocation);

  useEffect(() => {
    onSelectRef.current = onSelectLocation;
  }, [onSelectLocation]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
    }).addTo(map);

    map.on('click', (event: L.LeafletMouseEvent) => {
      if (selectable && onSelectRef.current) {
        onSelectRef.current({
          lat: Number(event.latlng.lat.toFixed(6)),
          lng: Number(event.latlng.lng.toFixed(6)),
        });
      }
    });

    mapRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
      polylineRef.current = null;
      startMarkerRef.current = null;
      endMarkerRef.current = null;
    };
  }, []);

  // Sync pin / approximate circle
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (approximateRadiusMeters && approximateRadiusMeters > 0) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      if (circleRef.current) {
        circleRef.current.setLatLng([center.lat, center.lng]);
        circleRef.current.setRadius(approximateRadiusMeters);
      } else {
        circleRef.current = L.circle([center.lat, center.lng], {
          radius: approximateRadiusMeters,
          color: '#5B7456',
          fillColor: '#738D6E',
          fillOpacity: 0.22,
          weight: 2,
        }).addTo(map);
      }
    } else if (!routePoints || routePoints.length === 0) {
      if (circleRef.current) {
        circleRef.current.remove();
        circleRef.current = null;
      }
      if (markerRef.current) {
        markerRef.current.setLatLng([center.lat, center.lng]);
      } else {
        markerRef.current = L.marker([center.lat, center.lng], {
          icon: createPinIcon('#FF7A1A', 22),
          draggable: selectable,
        }).addTo(map);
        if (selectable) {
          markerRef.current.on('dragend', () => {
            const pos = markerRef.current?.getLatLng();
            if (pos && onSelectRef.current) {
              onSelectRef.current({
                lat: Number(pos.lat.toFixed(6)),
                lng: Number(pos.lng.toFixed(6)),
              });
            }
          });
        }
      }
    }

    if (!routePoints || routePoints.length === 0) {
      map.panTo([center.lat, center.lng], { animate: true });
    }
  }, [center.lat, center.lng, approximateRadiusMeters, selectable, routePoints]);

  // Sync recorded route polyline
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!routePoints || routePoints.length === 0) {
      polylineRef.current?.remove();
      polylineRef.current = null;
      startMarkerRef.current?.remove();
      startMarkerRef.current = null;
      endMarkerRef.current?.remove();
      endMarkerRef.current = null;
      return;
    }

    const latLngs: L.LatLngExpression[] = routePoints.map((pt) => [pt.lat, pt.lng]);

    if (polylineRef.current) {
      polylineRef.current.setLatLngs(latLngs);
    } else {
      polylineRef.current = L.polyline(latLngs, {
        color: '#0A3B2E',
        weight: 5,
        opacity: 0.9,
        lineJoin: 'round',
        lineCap: 'round',
      }).addTo(map);
    }

    const first = routePoints[0];
    const last = routePoints[routePoints.length - 1];
    if (first) {
      if (startMarkerRef.current) {
        startMarkerRef.current.setLatLng([first.lat, first.lng]);
      } else {
        startMarkerRef.current = L.marker([first.lat, first.lng], {
          icon: createPinIcon('#738D6E', 16),
        }).addTo(map);
      }
    }
    if (last && routePoints.length > 1) {
      if (endMarkerRef.current) {
        endMarkerRef.current.setLatLng([last.lat, last.lng]);
      } else {
        endMarkerRef.current = L.marker([last.lat, last.lng], {
          icon: createPinIcon('#FF7A1A', 18),
        }).addTo(map);
      }
    }

    if (latLngs.length >= 2) {
      map.fitBounds(L.latLngBounds(latLngs), { padding: [28, 28], maxZoom: 17 });
    } else if (first) {
      map.setView([first.lat, first.lng], 16);
    }
  }, [routePoints]);

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-2xl border border-plum-800/12 dark:border-cream/15',
        heightClassName,
        className
      )}
    >
      <div ref={containerRef} className="h-full w-full z-0" />
    </div>
  );
}
