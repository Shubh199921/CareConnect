import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { HealthcareFacility, Coordinates } from '@careconnect/shared';
import { Building2, Pill, Stethoscope, Microscope, MapPin, PhoneCall, ExternalLink } from 'lucide-react';
import { Badge } from '../common/Badge';

// Helper to pan/zoom map when center changes
const ChangeMapView: React.FC<{ center: Coordinates; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], zoom);
  }, [center, zoom, map]);
  return null;
};

// Custom SVG Icons for Leaflet
const createCategoryIcon = (type: string, isSelected: boolean) => {
  let bgColor = '#0f766e'; // Default Teal
  let letter = 'H';

  if (type === 'hospital') {
    bgColor = '#e11d48'; // Rose
    letter = 'H';
  } else if (type === 'pharmacy') {
    bgColor = '#059669'; // Green
    letter = 'Rx';
  } else if (type === 'clinic') {
    bgColor = '#0284c7'; // Blue
    letter = 'C';
  } else if (type === 'diagnostic_center') {
    bgColor = '#7c3aed'; // Purple
    letter = 'Lab';
  }

  const borderClass = isSelected ? 'border-4 border-amber-400 scale-125' : 'border-2 border-white shadow-md';

  return L.divIcon({
    className: 'custom-facility-pin',
    html: `
      <div style="background-color: ${bgColor};" class="w-8 h-8 rounded-full flex items-center justify-center text-white font-extrabold text-xs ${borderClass} transition-transform">
        ${letter}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
};

const userLocationIcon = L.divIcon({
  className: 'user-pin',
  html: `
    <div class="relative flex items-center justify-center w-6 h-6">
      <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
      <span class="relative inline-flex rounded-full h-4 w-4 bg-sky-600 border-2 border-white shadow"></span>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export interface FacilityMapProps {
  facilities: HealthcareFacility[];
  selectedFacility: HealthcareFacility | null;
  onSelectFacility: (facility: HealthcareFacility) => void;
  center: Coordinates;
  userLocation: Coordinates | null;
  zoom?: number;
}

export const FacilityMap: React.FC<FacilityMapProps> = ({
  facilities,
  selectedFacility,
  onSelectFacility,
  center,
  userLocation,
  zoom = 13,
}) => {
  return (
    <div className="w-full h-full min-h-[400px] rounded-2xl overflow-hidden border border-slate-200/80 shadow-soft relative z-10">
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <ChangeMapView center={center} zoom={zoom} />

        {/* OpenStreetMap Tile Layer */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* User Geolocation Marker */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
            <Popup>
              <div className="text-xs p-1">
                <p className="font-bold text-sky-800">Your Current Location</p>
                <p className="text-slate-500 text-[10px]">Distance sorted from here</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Facility Markers */}
        {facilities.map((facility) => {
          const isSelected = selectedFacility?.id === facility.id;
          return (
            <Marker
              key={facility.id}
              position={[facility.coordinates.lat, facility.coordinates.lng]}
              icon={createCategoryIcon(facility.type, isSelected)}
              eventHandlers={{
                click: () => onSelectFacility(facility),
              }}
            >
              <Popup>
                <div className="space-y-1.5 p-1 max-w-[200px] text-xs">
                  <div className="flex items-center justify-between gap-1">
                    <Badge variant={facility.isOpen24Hours ? 'green' : 'slate'} size="sm">
                      {facility.type.replace('_', ' ').toUpperCase()}
                    </Badge>
                    {facility.distanceKm !== undefined && (
                      <span className="font-bold text-brand-700 text-[11px]">
                        {facility.distanceKm} km
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900 line-clamp-1">{facility.name}</h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{facility.address}</p>
                  
                  <div className="pt-1 flex items-center justify-between border-t border-slate-100">
                    <button
                      onClick={() => onSelectFacility(facility)}
                      className="font-bold text-brand-700 hover:underline text-[11px]"
                    >
                      View Details
                    </button>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${facility.coordinates.lat},${facility.coordinates.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-500 hover:text-slate-800 text-[10px] flex items-center gap-0.5"
                    >
                      Directions <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
