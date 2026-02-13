import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Wind, Loader2 } from "lucide-react";
import { auth } from "../firebase";
import { awardXP, XP_ACTIONS } from "../lib/gamification";

// Simple Card UI
const Card = ({ children, className = "" }) => (
  <div className={`bg-white p-6 md:p-8 rounded-xl shadow-md border ${className}`}>
    {children}
  </div>
);

// Simple Button UI
const Button = ({ children, onClick, disabled, className = "" }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 
      rounded-lg shadow-md transition flex justify-center items-center space-x-2 ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      } ${className}`}
  >
    {children}
  </button>
);

const WHO_LIMITS = {
  pm2_5: 15,
  pm10: 45,
  no2: 25,
  o3: 100,
  so2: 40,
};

const toast = {
  success: (msg) => console.log("SUCCESS:", msg),
  error: (msg) => console.error("ERROR:", msg),
};

function AirPollutionDataPage() {
  const [pollutionData, setPollutionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [coords, setCoords] = useState(null);

  const [locationStatus, setLocationStatus] = useState("red");
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);

  const OPEN_WEATHER_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

  // Initialize or update Google Map
  useEffect(() => {
    if (!coords || !window.google || !mapRef.current) return;

    if (!mapInstance.current) {
      mapInstance.current = new window.google.maps.Map(mapRef.current, {
        center: { lat: coords.latitude, lng: coords.longitude },
        zoom: 14,
      });
    } else {
      mapInstance.current.setCenter({
        lat: coords.latitude,
        lng: coords.longitude,
      });
    }

    if (markerRef.current) {
      markerRef.current.setMap(null);
    }

    markerRef.current = new window.google.maps.Marker({
      position: { lat: coords.latitude, lng: coords.longitude },
      map: mapInstance.current,
      title: "Your Location",
    });
  }, [coords]);

  // Fetch AQI
  const getPollutionData = () => {
    if (!OPEN_WEATHER_KEY) {
      toast.error("Missing VITE_OPENWEATHER_API_KEY in env");
      return;
    }
    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        setCoords(coords);
        setLocationStatus("green");

        const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${coords.latitude}&lon=${coords.longitude}&appid=${OPEN_WEATHER_KEY}`;

        const response = await fetch(url);
        const json = await response.json();

        const aqi = json.list[0].main.aqi;
        const comp = json.list[0].components;

        setPollutionData({
          aqi,
          components: comp,
          description: "Live AQI from OpenWeather",
        });

        // Award XP
        const user = auth.currentUser;
        if (user) {
          await awardXP(user.uid, XP_ACTIONS.CHECK_AQI);
        }

        toast.success("Fetched AQI successfully!");
        setLoading(false);
      },
      () => {
        toast.error("Location permission denied");
        setLocationStatus("red");
        setLoading(false);
      }
    );
  };

  // AQI color
  const getAqiColor = (aqi) => {
    switch (aqi) {
      case 1:
        return "text-green-600";
      case 2:
        return "text-yellow-600";
      case 3:
        return "text-orange-600";
      case 4:
        return "text-red-600";
      case 5:
        return "text-purple-600";
      default:
        return "text-gray-600";
    }
  };

  // WHO comparison blocks
  const renderPollutantComparison = () => {
    if (!pollutionData) return null;

    return (
      <div className="space-y-2 mt-4">
        {Object.keys(WHO_LIMITS).map((key) => (
          <div
            key={key}
            className="flex justify-between items-center p-3 bg-gray-50 border rounded-lg"
          >
            <div className="capitalize font-medium text-gray-800">
              {key.replace("_", ".")}
            </div>
            <div
              className={`font-bold ${
                pollutionData.components[key] > WHO_LIMITS[key]
                  ? "text-red-600"
                  : "text-green-600"
              }`}
            >
              {pollutionData.components[key]} µg/m³ (WHO: {WHO_LIMITS[key]})
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Location Status Indicator */}
      <div className="absolute top-4 right-4">
        <div
          className={`w-4 h-4 rounded-full ${
            locationStatus === "green" ? "bg-green-500" : "bg-red-500"
          }`}
        ></div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-10">
        <Card className="max-w-xl mx-auto">

          {/* Header */}
          <div className="flex items-center mb-6">
            <div className="p-3 rounded-xl bg-green-100 mr-3">
              <Wind className="w-6 h-6 text-green-600" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900">Air Quality</h2>
              <p className="text-sm text-gray-600">Real-time AQI</p>
            </div>
          </div>

          {/* Google Map */}
          {coords && (
            <div className="mb-6 h-56 rounded-lg overflow-hidden border bg-gray-200">
              <div ref={mapRef} className="w-full h-full" />
            </div>
          )}

          {/* Button */}
          <Button onClick={getPollutionData} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Fetching...
              </>
            ) : (
              "Get Current Air Quality"
            )}
          </Button>

          {/* AQI Display */}
          {pollutionData && (
            <>


              <p className="text-sm text-gray-700 mt-2">
                {pollutionData.description}
              </p>

              {/* Pollutants Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                {Object.entries(pollutionData.components).map(([key, value]) => (
                  <div key={key} className="p-3 bg-white border rounded-lg text-center">
                    <div className="text-xs text-gray-500">{key.toUpperCase()}</div>
                    <div className="text-xl font-bold text-gray-900">{value}</div>
                  </div>
                ))}
              </div>

              {/* WHO Comparison */}
              <div className="mt-6 pt-4 border-t">
                {renderPollutantComparison()}
              </div>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}

export default AirPollutionDataPage;
