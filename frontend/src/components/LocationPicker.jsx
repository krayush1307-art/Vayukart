import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";

// Custom blue location marker
const locationIcon = L.divIcon({
  className: "vayukart-location-marker",
  html: `
    <div style="
      width: 30px;
      height: 30px;
      background: #2563eb;
      border: 4px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 3px 12px rgba(0,0,0,0.3);
    "></div>
  `,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

const DEFAULT_POSITION = [20.5937, 78.9629];

async function getAddressFromCoordinates(lat, lon) {
  const response = await fetch(
  `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1&countrycodes=in&accept-language=en`, );

  if (!response.ok) {
    throw new Error("Unable to fetch address.");
  }

  const data = await response.json();

  return {
    lat,
    lon,
    displayName: data.display_name || "",
    address: data.address || {},
  };
}

function MapController({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, 16, {
        duration: 1,
      });
    }
  }, [position, map]);

  return null;
}

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

function LocationPicker({ onLocationSelect }) {
  const [position, setPosition] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedAddress, setSelectedAddress] = useState("");

  const selectLocation = async (lat, lon) => {
    setPosition([lat, lon]);
    setLoading(true);
    setError("");

    try {
      const result = await getAddressFromCoordinates(lat, lon);

      setSelectedAddress(result.displayName);

      onLocationSelect?.(result);
    } catch (err) {
      console.error("Location lookup failed:", err);
      setSelectedAddress("");
      setError(
        "Location selected, but address could not be fetched. Please enter your address manually.",
      );

      onLocationSelect?.({
        lat,
        lon,
        displayName: "",
        address: {},
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Your browser does not support GPS location.");
      return;
    }

    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (result) => {
        selectLocation(result.coords.latitude, result.coords.longitude);
      },
      (err) => {
        setLoading(false);

        if (err.code === 1) {
          setError("Location permission denied. Please allow location access.");
        } else if (err.code === 2) {
          setError("Your current location could not be detected.");
        } else {
          setError("Location request timed out. Please try again.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      },
    );
  };

  const handleSearch = async (event) => {
    event.preventDefault();

    if (!search.trim()) {
      setError("Please enter an address or area.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        format: "jsonv2",
        q: search.trim(),
        countrycodes: "in",
        limit: "1",
      });

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      );

      if (!response.ok) {
        throw new Error("Search failed.");
      }

      const results = await response.json();

      if (!results.length) {
        setError("No location found. Try another address.");
        setLoading(false);
        return;
      }

      const result = results[0];

      await selectLocation(Number(result.lat), Number(result.lon));
    } catch (err) {
      console.error("Address search failed:", err);
      setError("Unable to search location. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* SEARCH */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search area, city or address..."
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#0A1020] dark:text-white"
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          Search
        </button>
      </form>

      {/* GPS BUTTON */}
      <button
        type="button"
        onClick={handleCurrentLocation}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/5 px-4 py-3 text-sm font-semibold text-blue-500 transition hover:bg-blue-500/10 disabled:opacity-50"
      >
        <span>◎</span>
        Use My Current Location
      </button>

      {/* MAP */}
      <div className="relative z-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
        <MapContainer
          center={DEFAULT_POSITION}
          zoom={5}
          scrollWheelZoom={true}
          style={{
            height: "350px",
            width: "100%",
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapController position={position} />

          <MapClickHandler onSelect={selectLocation} />

          {position && (
            <Marker
              position={position}
              icon={locationIcon}
              draggable={true}
              eventHandlers={{
                dragend: (event) => {
                  const marker = event.target;
                  const coordinates = marker.getLatLng();

                  selectLocation(coordinates.lat, coordinates.lng);
                },
              }}
            />
          )}
        </MapContainer>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Tip: Map par click karo ya blue marker ko drag karke exact delivery
        location select karo.
      </p>

      {/* LOADING */}
      {loading && (
        <p className="text-sm font-medium text-blue-500">
          Finding your location...
        </p>
      )}

      {/* ERROR */}
      {error && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-500">
          {error}
        </p>
      )}

      {/* SELECTED ADDRESS */}
      {selectedAddress && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Selected Location
          </p>

          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
            {selectedAddress}
          </p>

          {position && (
            <p className="mt-2 text-xs text-slate-500">
              Latitude: {position[0].toFixed(6)}
              <br />
              Longitude: {position[1].toFixed(6)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default LocationPicker;
