import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Maximize2, MapPin as MapPinIcon } from 'lucide-react';



// Custom Green Map Pin
const GreenIcon = L.divIcon({
    className: 'custom-map-pin',
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#10B981" stroke="#064E3B" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full filter drop-shadow-md">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3" fill="white"></circle>
  </svg>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
});

L.Marker.prototype.options.icon = GreenIcon;

interface MapProps {
    center: [number, number];
    markers?: Array<{
        id: string;
        latitude: number;
        longitude: number;
        name: string;
        price?: number;
    }>;
    onLocationSelect?: (lat: number, lng: number) => void;
    onMarkerClick?: (id: string) => void;
}

function ChangeView({ center }: { center: [number, number] }) {
    const map = useMap();
    React.useEffect(() => {
        console.log('[Map] ChangeView - centering map to:', center);
        map.setView(center, map.getZoom());
    }, [center, map]);
    return null;
}

function DoubleClickHandler({
    onLocationSelect,
    selectedPosition,
    setSelectedPosition
}: {
    onLocationSelect?: (lat: number, lng: number) => void;
    selectedPosition: [number, number] | null;
    setSelectedPosition: (pos: [number, number]) => void;
}) {
    useMapEvents({
        dblclick(e) {
            console.log('[Map] Double-click detected at:', e.latlng.lat, e.latlng.lng);
            if (onLocationSelect) {
                const newPos: [number, number] = [e.latlng.lat, e.latlng.lng];
                setSelectedPosition(newPos);
                onLocationSelect(e.latlng.lat, e.latlng.lng);
                console.log('[Map] Location updated to:', newPos);
            } else {
                console.warn('[Map] Double-click detected but onLocationSelect is not defined');
            }
        },
    });

    // Show marker at selected position
    return selectedPosition ? (
        <Marker position={selectedPosition}>
            <Popup>
                <div className="text-center">
                    <p className="font-bold text-green-600 flex items-center gap-1 justify-center">
                        <MapPinIcon size={14} />
                        Your Location
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                        Lat: {selectedPosition[0].toFixed(6)}<br />
                        Lng: {selectedPosition[1].toFixed(6)}
                    </p>
                    <p className="text-xs text-emerald-600 mt-1">Double-click to move</p>
                </div>
            </Popup>
        </Marker>
    ) : null;
}

function FullscreenControl() {
    const map = useMap();

    const toggleFullscreen = () => {
        const container = map.getContainer();
        if (!document.fullscreenElement) {
            container.requestFullscreen().catch((err) => {
                console.error('Error attempting to enable fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    };

    return (
        <div className="leaflet-top leaflet-left" style={{ marginTop: '10px', marginLeft: '10px' }}>
            <div className="leaflet-control leaflet-bar">
                <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="bg-white hover:bg-gray-100 p-2 border-b border-gray-300 cursor-pointer"
                    style={{ width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    title="Toggle Fullscreen"
                >
                    <Maximize2 size={16} />
                </button>
            </div>
        </div>
    );
}

const Map: React.FC<MapProps> = ({ center, markers = [], onLocationSelect, onMarkerClick }) => {
    const [selectedPosition, setSelectedPosition] = useState<[number, number] | null>(center);

    // Update selected position when center changes (e.g., from GPS)
    React.useEffect(() => {
        console.log('[Map] Center changed to:', center);
        setSelectedPosition(center);
    }, [center]);

    console.log('[Map] Rendering with onLocationSelect:', !!onLocationSelect);

    return (
        <div className="relative w-full h-full">
            {onLocationSelect && (
                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-lg shadow-lg z-[1000] text-sm font-semibold">
                    <p className="flex items-center gap-2">
                        <MapPinIcon size={16} />
                        Double-click on map to place pin
                    </p>
                </div>
            )}

            <MapContainer
                center={center}
                zoom={13}
                className="h-full w-full"
                zoomControl={false}
                scrollWheelZoom={true}
                doubleClickZoom={false} // Disable double-click zoom to use for pin placement
            >
                {/* Google Maps-style tiles from CARTO */}
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    subdomains="abcd"
                    maxZoom={20}
                />

                {/* Add zoom control in top-right corner (Google Maps style) */}
                <ZoomControl position="topright" />

                {/* Add fullscreen control */}
                <FullscreenControl />

                <ChangeView center={center} />

                {/* Double-click to place pin */}
                {onLocationSelect && (
                    <DoubleClickHandler
                        onLocationSelect={onLocationSelect}
                        selectedPosition={selectedPosition}
                        setSelectedPosition={setSelectedPosition}
                    />
                )}

                {/* Display store markers */}
                {markers.map((m) => (
                    <Marker key={m.id} position={[m.latitude, m.longitude]}>
                        <Popup>
                            <div className="p-2">
                                <p className="font-bold">{m.name}</p>
                                {m.price && <p className="text-emerald-600 font-bold">${m.price}</p>}
                                {onMarkerClick && (
                                    <button
                                        onClick={() => onMarkerClick(m.id)}
                                        className="text-emerald-500 text-xs mt-1 hover:underline"
                                    >
                                        Details
                                    </button>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};

export default Map;
