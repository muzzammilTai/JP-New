import React, { useCallback, useMemo, useState } from "react";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";

const defaultCenter = { lat: 20.947, lng: 72.930 }; // Navsari approximate

const containerStyle = { width: "100%", height: "320px", borderRadius: "12px", overflow: "hidden" };

const mapOptions = {
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: false,
};

const MapPicker = ({ value, onChange }) => {
    const [center, setCenter] = useState(value || defaultCenter);

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
    });

    const handleMapClick = useCallback(
        (e) => {
            const latLng = e?.latLng?.toJSON?.();
            if (!latLng) return;
            onChange?.(latLng);
        },
        [onChange]
    );

    const handleUseMyLocation = useCallback(() => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition((pos) => {
            const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            setCenter(coords);
            onChange?.(coords);
        });
    }, [onChange]);

    const selected = useMemo(() => value, [value]);

    if (loadError) {
        return (
            <div className="p-3 rounded border text-sm text-red-600 bg-red-50">
                Failed to load map. Please check your Google Maps API key in .env
            </div>
        );
    }

    if (!isLoaded) {
        return <div className="p-3 rounded border text-sm bg-gray-50">Loading map…</div>;
    }

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                    {selected ? (
                        <span>Selected: {selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}</span>
                    ) : (
                        <span>Click on the map to drop a pin</span>
                    )}
                </div>
                <div className="space-x-2">
                    <button type="button" onClick={handleUseMyLocation} className="px-3 py-1.5 text-sm rounded-full border border-gray-300 bg-white hover:bg-gray-50">
                        Use my location
                    </button>
                    <button type="button" onClick={() => onChange?.(null)} className="px-3 py-1.5 text-sm rounded-full border border-gray-300 bg-white hover:bg-gray-50">
                        Clear
                    </button>
                </div>
            </div>
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={selected || center}
                zoom={selected ? 12 : 9}
                options={mapOptions}
                onClick={handleMapClick}
            >
                {selected && (
                    <Marker
                        position={selected}
                        draggable
                        onDragEnd={(e) => {
                            const latLng = e?.latLng?.toJSON?.();
                            if (!latLng) return;
                            onChange?.(latLng);
                        }}
                    />
                )}
            </GoogleMap>
        </div>
    );
};

export default MapPicker;
