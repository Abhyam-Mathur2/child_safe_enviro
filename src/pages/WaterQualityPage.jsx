import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import waterData from "../data/waterQuality.json";
import { ArrowLeft, Droplets } from "lucide-react";
import { awardXP, XP_ACTIONS } from "../lib/gamification";

const WaterQualityPage = () => {
  const navigate = useNavigate();

  const [selectedCity, setSelectedCity] = useState("");
  const [waterQuality, setWaterQuality] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);


  useEffect(() => {
    const loadUserCity = async () => {
      const user = auth.currentUser;

      if (!user) return navigate("/auth");

      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const userCity = snap.data().city || "";
        setSelectedCity(userCity);

        const found = waterData.cities.find(
          (c) => c.name.toLowerCase() === userCity.toLowerCase()
        );

        if (found) setWaterQuality(found.waterQuality);
      }
    };

    loadUserCity();
  }, [navigate]);


  const filteredCities = waterData.cities.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );


  const handleCitySelect = async (city) => {
    setSelectedCity(city);
    setSearchTerm("");
    setShowDropdown(false);

    const found = waterData.cities.find((c) => c.name === city);
    if (found) {
      setWaterQuality(found.waterQuality);
      
      // Award XP
      const user = auth.currentUser;
      if (user) {
        await awardXP(user.uid, XP_ACTIONS.CHECK_WATER);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="p-2 rounded hover:bg-gray-200"
          >
            <ArrowLeft className="w-5 h-5 text-black" />
          </button>
          <h1 className="text-xl font-semibold text-black">Water Quality</h1>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white shadow-lg border rounded-xl p-6">

          {/* Title Section */}
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-blue-200 rounded-xl flex items-center justify-center mr-3">
              <Droplets className="w-6 h-6 text-blue-700" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-black">Select Your City</h2>
              <p className="text-gray-700 text-sm">
                Search or choose from the list
              </p>
            </div>
          </div>

          {/* Search + Dropdown */}
          <div className="mb-4 relative">
            <label className="text-sm font-medium text-black">City</label>

            <input
              type="text"
              placeholder={selectedCity || "Start typing..."}
              className="w-full h-12 mt-2 border border-gray-400 rounded-lg px-4
                         bg-white text-black shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
            />

            {/* Filtered Results Dropdown */}
            {showDropdown && searchTerm && (
              <div className="absolute w-full bg-white border border-gray-300 rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto z-20">
                {filteredCities.length > 0 ? (
                  filteredCities.map((city) => (
                    <div
                      key={city.name}
                      onClick={() => handleCitySelect(city.name)}
                      className="px-4 py-3 cursor-pointer hover:bg-gray-200 text-black"
                    >
                      {city.name}, {city.state}
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-3 text-gray-600">No matching results</div>
                )}
              </div>
            )}
          </div>

          {/* Water Data Display */}
          {waterQuality && (
            <div className="mt-6 space-y-6 border-t pt-6">

              {/* Rating */}
              <div className="bg-blue-100 p-4 rounded-lg">
                <div className="text-sm text-black">Overall Rating</div>
                <div
                  className={`text-3xl font-extrabold mt-1 ${
                    waterQuality.rating.includes("Poor")
                      ? "text-red-700"
                      : "text-blue-700"
                  }`}
                >
                  {waterQuality.rating}
                </div>
              </div>

              <p className="text-black text-sm">{waterQuality.description}</p>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-100 p-4 rounded-lg border">
                  <p className="text-xs text-gray-700">pH Level</p>
                  <p className="text-xl font-semibold text-black">
                    {waterQuality.ph}
                  </p>
                </div>

                <div className="bg-gray-100 p-4 rounded-lg border">
                  <p className="text-xs text-gray-700">TDS (ppm)</p>
                  <p className="text-xl font-semibold text-black">
                    {waterQuality.tds}
                  </p>
                </div>

                <div className="bg-gray-100 p-4 rounded-lg border">
                  <p className="text-xs text-gray-700">Hardness (mg/L)</p>
                  <p className="text-xl font-semibold text-black">
                    {waterQuality.hardness}
                  </p>
                </div>

                <div className="bg-gray-100 p-4 rounded-lg border">
                  <p className="text-xs text-gray-700">Chlorine (mg/L)</p>
                  <p className="text-xl font-semibold text-black">
                    {waterQuality.chlorine}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Default Info */}
          {!selectedCity && !searchTerm && (
            <div className="mt-6 bg-gray-200 p-4 text-center text-black rounded-lg">
              Start typing to search for any city's water-quality report.
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default WaterQualityPage;
