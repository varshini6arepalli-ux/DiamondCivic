

import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, LayersControl, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { CivicIssue, Coordinates, IssueStatus } from '../types';
import { MapSearch } from './MapSearch';
import { useLanguage } from '../contexts/LanguageContext';
import { Plus } from 'lucide-react';

// Fix for default Leaflet icons in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Pin Icon generator (Modern Rounded Pin)
const createPinIcon = (color: string, isTemp: boolean = false) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      ${isTemp ? '<text x="12" y="11" font-size="8" text-anchor="middle" fill="white" font-weight="bold">+</text>' : '<circle cx="12" cy="10" r="3" fill="white"></circle>'}
    </svg>
  `;
  return L.divIcon({
    className: 'custom-icon',
    html: `<div style="width: 36px; height: 36px; filter: drop-shadow(0 4px 3px rgb(0 0 0 / 0.2)); transform: scale(${isTemp ? 1.1 : 1}); transition: transform 0.2s;">${svg}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
  });
};

const getIconForStatus = (status: IssueStatus) => {
  switch (status) {
    case IssueStatus.RESOLVED: return createPinIcon('#10b981'); // Emerald
    case IssueStatus.IN_PROGRESS: return createPinIcon('#f59e0b'); // Amber
    default: return createPinIcon('#ef4444'); // Red
  }
};

const LocationMarker = () => {
  const [position, setPosition] = React.useState<L.LatLng | null>(null);
  const map = useMapEvents({
    locationfound(e) {
      setPosition(e.latlng);
      map.flyTo(e.latlng, 15, {
        animate: true,
        duration: 1.5
      });
    },
  });

  useEffect(() => {
    map.locate();
  }, [map]);

  return position === null ? null : (
    <Marker position={position} icon={createPinIcon('#2563eb')}>
      <Popup>You are here</Popup>
    </Marker>
  );
};

// Component to handle map clicks and drop a temporary pin
const MapClickHandler = ({ onLocationSelect }: { onLocationSelect: (coords: Coordinates) => void }) => {
  useMapEvents({
    click(e) {
      onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
};

// Temporary Pin Component that opens its popup automatically
const TempMarker = ({ position, onReport }: { position: Coordinates, onReport: () => void }) => {
  const markerRef = useRef<L.Marker>(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.openPopup();
    }
  }, [position]);

  return (
    <Marker 
      ref={markerRef} 
      position={[position.lat, position.lng]} 
      icon={createPinIcon('#3b82f6', true)} // Blue pin with plus sign
      zIndexOffset={1000}
    >
      <Popup closeButton={false} offset={[0, -10]} className="modern-popup">
        <div className="p-1 text-center min-w-[140px]">
           <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">{t('selectedLocation')}</p>
           <button 
             onClick={(e) => {
               e.stopPropagation();
               onReport();
             }}
             className="w-full bg-blue-600 text-white text-sm font-semibold py-2 px-3 rounded-md shadow-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5"
           >
             <Plus className="w-4 h-4" />
             {t('reportHere')}
           </button>
        </div>
      </Popup>
    </Marker>
  );
};

interface MapControllerProps {
  issues: CivicIssue[];
  onMapClick: (coords: Coordinates) => void; // This actually opens the modal now
  onIssueClick: (issue: CivicIssue) => void;
}

export const MapController: React.FC<MapControllerProps> = ({ issues, onMapClick, onIssueClick }) => {
  const { t } = useLanguage();
  const [tempLocation, setTempLocation] = useState<Coordinates | null>(null);

  // When a user selects a location (click), we set the temp location
  const handleLocationSelect = (coords: Coordinates) => {
    setTempLocation(coords);
  };

  // When user confirms report, we call the parent handler and clear temp
  const handleConfirmReport = () => {
    if (tempLocation) {
      onMapClick(tempLocation);
      setTempLocation(null);
    }
  };

  return (
    <MapContainer 
      center={[40.7128, -74.0060]} // Default NY
      zoom={13} 
      style={{ height: '100%', width: '100%', background: '#f8fafc' }}
      zoomControl={false} // We add custom control below
      preferCanvas={true} // Improve rendering performance
      wheelDebounceTime={150} // Smoother scroll zoom
      maxZoom={19}
      minZoom={3}
    >
      {/* Layer Control to switch between Street and Satellite */}
      <LayersControl position="bottomright">
        <LayersControl.BaseLayer checked name={t('streetMap')}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            maxZoom={20}
          />
        </LayersControl.BaseLayer>

        <LayersControl.BaseLayer name={t('satelliteMap')}>
           <TileLayer
             attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
             url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
             maxZoom={19}
           />
        </LayersControl.BaseLayer>
      </LayersControl>

      {/* Custom Zoom Control Position (Like Google Maps) */}
      <ZoomControl position="bottomright" />
      
      {/* Search Component inside Map Context */}
      <MapSearch />
      
      <LocationMarker />
      
      {/* Handle clicks to drop pin */}
      <MapClickHandler onLocationSelect={handleLocationSelect} />
      
      {/* Render Temporary "Drop Pin" if exists */}
      {tempLocation && (
        <TempMarker 
          position={tempLocation} 
          onReport={handleConfirmReport} 
        />
      )}
      
      {issues.map((issue) => (
        <Marker 
          key={issue.id} 
          position={[issue.location.lat, issue.location.lng]}
          icon={getIconForStatus(issue.status)}
          eventHandlers={{
            click: () => onIssueClick(issue)
          }}
        >
          <Popup className="modern-popup">
             <div className="p-1">
               <h3 className="font-bold text-gray-900">{issue.title}</h3>
               <p className="text-xs text-gray-500 mb-1">{t(issue.category)}</p>
               <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                 issue.status === IssueStatus.RESOLVED ? 'bg-emerald-100 text-emerald-800' :
                 issue.status === IssueStatus.IN_PROGRESS ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
               }`}>
                 {t(issue.status)}
               </span>
             </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};