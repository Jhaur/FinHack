import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon issue with bundlers
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Location coordinates lookup for Malaysian areas
const LOCATION_COORDS = {
  "Leisure Farm, Gelang Patah": [1.4435, 103.6320],
  "Senai Idaman, Senai": [1.5970, 103.6680],
  "Mont Kiara, Kuala Lumpur": [3.1710, 101.6510],
  "Damansara Heights, Kuala Lumpur": [3.1530, 101.6570],
  "Desa Pandan, Kuala Lumpur": [3.1380, 101.7350],
  "Bandar Bukit Tinggi, Klang": [3.0050, 101.4530],
  "Kota Kemuning, Shah Alam": [3.0020, 101.5430],
  "Bangsar, Kuala Lumpur": [3.1290, 101.6720],
  "Eco Botanic, Iskandar Puteri": [1.4850, 103.6250],
  "Setia Alam, Shah Alam": [3.1100, 101.4640],
  "Taman Wira, Shah Alam": [3.0730, 101.5190],
  "Bukit Bintang, Kuala Lumpur": [3.1466, 101.7108],
};

export default function PropertyMap({ location, propertyName, state }) {
  const coords = LOCATION_COORDS[location];

  if (!coords) {
    return (
      <div className="glass-medium rounded-xl p-8 flex flex-col items-center justify-center text-center">
        <p className="text-sm text-gray-500 font-medium">Map not available for this location</p>
        <p className="text-xs text-gray-400 mt-1">{location}, {state}</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden border border-gray-200" style={{ height: 300 }}>
      <MapContainer center={coords} zoom={15} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={coords} icon={defaultIcon}>
          <Popup>
            <strong>{propertyName}</strong><br />
            {location}, {state}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
