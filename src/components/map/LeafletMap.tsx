// src/components/map/LeafletMap.tsx
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { VehicleStatus } from '../../types/vehicle';
import { MapPin } from 'lucide-react';

// Fix marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface LeafletMapProps {
  status: VehicleStatus | null;
}

const LeafletMap: React.FC<LeafletMapProps> = ({ status }) => {
  const defaultPosition: [number, number] = [10.8231, 106.6297]; // TP.HCM

  if (!status) {
    return (
      <div className="h-full flex items-center justify-center bg-[#F6F8FB] rounded-lg">
        <div className="text-center">
          <MapPin className="w-12 h-12 text-[#9CA3AF] mx-auto mb-2" />
          <p className="text-sm text-[#9CA3AF]">Chọn xe để xem vị trí</p>
        </div>
      </div>
    );
  }

  const position: [number, number] = [status.Y, status.X];

  return (
    <MapContainer
      center={position}
      zoom={15}
      style={{ height: '100%', width: '100%', minHeight: '500px' }}
      className="rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={position}>
        <Popup>
          <div className="text-sm">
            <p className="font-semibold">Vị trí xe</p>
            <p className="text-xs text-[#4B5563]">{status.Address}</p>
            <p className="text-xs text-[#4B5563]">Tốc độ: {status.Speed} km/h</p>
            <p className="text-xs text-[#4B5563]">GPS: {formatDate(status.GpsTime)}</p>
          </div>
        </Popup>
      </Marker>
    </MapContainer>
  );
};

export default LeafletMap;