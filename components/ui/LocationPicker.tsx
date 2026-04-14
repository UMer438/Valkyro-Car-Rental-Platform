"use client";

import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents, ZoomControl } from "react-leaflet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, MapPin, Navigation } from "lucide-react";
import { toast } from "sonner";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon in React-Leaflet
const DefaultIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LocationPickerProps {
    onLocationSelect: (location: { address: string; lat: number; lng: number }) => void;
    onClose: () => void;
    initialLocation?: { lat: number; lng: number } | null;
}

// Default to Dubai
const DEFAULT_CENTER = {
    lat: 25.2048,
    lng: 55.2708
};

// Component to handle map clicks and marker movement
function MapEvents({ onLocationChange }: { onLocationChange: (lat: number, lng: number) => void }) {
    useMapEvents({
        click(e) {
            onLocationChange(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
}

// Component to re-center map when location changes
function MapRecenter({ lat, lng }: { lat: number, lng: number }) {
    const map = useMap();
    useEffect(() => {
        map.panTo([lat, lng]);
    }, [lat, lng, map]);
    return null;
}

export const LocationPicker = ({ onLocationSelect, onClose, initialLocation }: LocationPickerProps) => {
    const [markerPosition, setMarkerPosition] = useState(initialLocation || DEFAULT_CENTER);
    const [address, setAddress] = useState("");
    const [isLoadingAddress, setIsLoadingAddress] = useState(false);

    const isSearchResult = (value: unknown): value is { lat: string; lon: string } => {
        if (!value || typeof value !== "object") return false;
        const v = value as Record<string, unknown>;
        return typeof v.lat === "string" && typeof v.lon === "string";
    };

    // Geocoding function using Nominatim
    const fetchAddress = async (lat: number, lng: number) => {
        setIsLoadingAddress(true);
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
            );
            const data = await response.json();
            if (data && data.display_name) {
                // Shorten address for display (first 3 parts)
                const shortAddress = data.display_name.split(',').slice(0, 3).join(',');
                setAddress(shortAddress);
            } else {
                setAddress("Unknown location");
            }
        } catch (error) {
            console.error("Geocoding error:", error);
            setAddress("Could not determine address");
        } finally {
            setIsLoadingAddress(false);
        }
    };

    // Keep address in sync with marker
    useEffect(() => {
        fetchAddress(markerPosition.lat, markerPosition.lng);
    }, [markerPosition]);

    const handleCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const newPos = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    };
                    setMarkerPosition(newPos);
                    // MapRecenter component handles the panning
                },
                () => {
                    toast.error("Error: The Geolocation service failed.");
                }
            );
        } else {
            toast.error("Error: Your browser doesn't support geolocation.");
        }
    };

    const handleConfirm = () => {
        onLocationSelect({
            address,
            lat: markerPosition.lat,
            lng: markerPosition.lng
        });
        onClose();
    };

    return (
        <div className="flex flex-col h-[500px] w-full bg-slate-900 rounded-xl overflow-hidden relative">
            <MapContainer
                center={[markerPosition.lat, markerPosition.lng]}
                zoom={14}
                style={{ height: "100%", width: "100%" }}
                zoomControl={false}
            >
                {/* CartoDB Voyager Tiles - Faster & cleaner design */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    keepBuffer={4} // Keep more tiles loaded off-screen
                />

                <Marker position={[markerPosition.lat, markerPosition.lng]} />
                <ZoomControl position="bottomright" />

                <MapEvents onLocationChange={(lat, lng) => setMarkerPosition({ lat, lng })} />
                <MapRecenter lat={markerPosition.lat} lng={markerPosition.lng} />
            </MapContainer>

            {/* Top Bar: Address Search */}
            <div className="absolute top-4 left-4 right-4 z-[400] flex gap-2">
                <div className="flex-1 relative">
                    <Input
                        className="w-full bg-white/90 backdrop-blur text-slate-900 border-slate-200 shadow-lg pr-10"
                        placeholder="Search for a location..."
                        value={address}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddress(e.target.value)}
                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                            if (e.key === 'Enter') {
                                // Trigger geocoding for value
                                setIsLoadingAddress(true);
                                fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`)
                                    .then(res => res.json())
                                    .then((data: unknown) => {
                                        if (Array.isArray(data) && data.length > 0 && isSearchResult(data[0])) {
                                            const { lat, lon } = data[0];
                                            setMarkerPosition({ lat: parseFloat(lat), lng: parseFloat(lon) });
                                        } else {
                                            toast.error("Location not found");
                                        }
                                    })
                                    .catch(() => toast.error("Search failed"))
                                    .finally(() => setIsLoadingAddress(false));
                            }
                        }}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                        {isLoadingAddress ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                    </div>
                </div>
                <Button
                    className="w-10 h-10 p-0 bg-white text-slate-900 hover:bg-slate-200 shadow-lg"
                    onClick={handleCurrentLocation}
                    title="Use Current Location"
                >
                    <Navigation className="w-4 h-4" />
                </Button>
            </div>

            {/* Bottom Bar: Actions */}
            <div className="absolute bottom-4 left-4 right-4 z-[400]">
                <div className="flex gap-2">
                    <Button
                        variant="ghost"
                        className="flex-1 bg-slate-800/90 backdrop-blur text-white hover:bg-slate-700"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20"
                        onClick={handleConfirm}
                        disabled={isLoadingAddress || !address}
                    >
                        Confirm Location
                    </Button>
                </div>
            </div>
        </div>
    );
};
