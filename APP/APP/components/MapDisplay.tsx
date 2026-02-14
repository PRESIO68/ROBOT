
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Path, POI } from '../types';

interface MapDisplayProps {
  center: [number, number];
  robotPos: [number, number];
  path?: Path;
  activePOI?: POI;
  isEditing?: boolean;
  onMapClick?: (lat: number, lng: number) => void;
}

const MapDisplay: React.FC<MapDisplayProps> = ({ center, robotPos, path, activePOI, isEditing, onMapClick }) => {
  const mapRef = useRef<L.Map | null>(null);
  const robotMarkerRef = useRef<L.Marker | null>(null);
  const pathLineRef = useRef<L.Polyline | null>(null);
  const poiMarkersRef = useRef<L.Marker[]>([]);
  const waypointMarkersRef = useRef<L.CircleMarker[]>([]);
  const linkageLineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map('map-container', {
        zoomControl: false,
        attributionControl: false
      }).setView(center, 19);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 22
      }).addTo(mapRef.current);

      L.control.zoom({ position: 'topright' }).addTo(mapRef.current);

      mapRef.current.on('click', (e: L.LeafletMouseEvent) => {
        if (onMapClick) onMapClick(e.latlng.lat, e.latlng.lng);
      });
    }
  }, [center, onMapClick]);

  // Update robot position
  useEffect(() => {
    if (mapRef.current) {
      if (!robotMarkerRef.current) {
        const robotIcon = L.divIcon({
          className: 'custom-robot-icon',
          html: `<div class="relative"><div class="absolute inset-0 bg-blue-500 rounded-full blur-md opacity-50 animate-pulse"></div><div class="w-6 h-6 bg-blue-600 rounded-full border-2 border-white flex items-center justify-center shadow-lg relative z-10"><div class="w-1.5 h-1.5 bg-white rounded-full"></div></div></div>`,
          iconSize: [24, 24]
        });
        robotMarkerRef.current = L.marker(robotPos, { icon: robotIcon }).addTo(mapRef.current);
      } else {
        robotMarkerRef.current.setLatLng(robotPos);
      }
    }
  }, [robotPos]);

  // Render path, waypoints, and POIs
  useEffect(() => {
    if (!mapRef.current) return;

    if (pathLineRef.current) pathLineRef.current.remove();
    if (linkageLineRef.current) linkageLineRef.current.remove();
    waypointMarkersRef.current.forEach(m => m.remove());
    poiMarkersRef.current.forEach(m => m.remove());
    waypointMarkersRef.current = [];
    poiMarkersRef.current = [];

    if (path) {
      // Draw Path
      const points = path.waypoints.map(w => [w.lat, w.lng] as [number, number]);
      pathLineRef.current = L.polyline(points, { 
          color: '#3b82f6', weight: 2, dashArray: '5, 10', opacity: 0.5 
      }).addTo(mapRef.current);

      // Draw Waypoints
      path.waypoints.forEach((w, idx) => {
        const marker = L.circleMarker([w.lat, w.lng], {
          radius: 6, color: '#fff', weight: 1, fillColor: '#3b82f6', fillOpacity: 1
        }).addTo(mapRef.current!);
        marker.bindTooltip(`WP ${idx + 1}`, { direction: 'top' });
        waypointMarkersRef.current.push(marker);
      });

      // Draw POIs
      path.pois.forEach((p) => {
        const poiIcon = L.divIcon({
          className: 'poi-icon',
          html: `<div class="w-4 h-4 bg-amber-500 rotate-45 border border-white shadow-lg"></div>`,
          iconSize: [16, 16]
        });
        const marker = L.marker([p.lat, p.lng], { icon: poiIcon }).addTo(mapRef.current!);
        marker.bindTooltip(`POI: ${p.name}`, { direction: 'right' });
        poiMarkersRef.current.push(marker);
      });

      // Draw linkage to active POI
      if (activePOI) {
          linkageLineRef.current = L.polyline([robotPos, [activePOI.lat, activePOI.lng]], {
              color: '#f59e0b', weight: 1, dashArray: '2, 5', opacity: 0.8
          }).addTo(mapRef.current);
      }
    }
  }, [path, activePOI, robotPos]);

  return (
    <div className="w-full h-full">
      <div id="map-container" className="w-full h-full bg-slate-900" />
      <style>{`
        .custom-robot-icon { background: none; border: none; }
        .poi-icon { background: none; border: none; }
      `}</style>
    </div>
  );
};

export default MapDisplay;
