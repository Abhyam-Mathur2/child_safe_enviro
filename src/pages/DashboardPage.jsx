import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Loader2, Wind, Droplets, Sun, Activity, Thermometer, MapPin, Zap } from "lucide-react";
import MapComponent from "../components/MapComponent";
import { auth, db } from "../firebase";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import UserStats from "../components/Dashboard/UserStats";
import { awardXP, XP_ACTIONS } from "../lib/gamification";
import { motion, AnimatePresence } from "framer-motion";

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [coords, setCoords] = useState(null);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    // Listen to User Profile changes
    const user = auth.currentUser;
    if (user) {
      const unsub = onSnapshot(doc(db, "users", user.uid), (doc) => {
        if (doc.exists()) {
          setUserProfile(doc.data());
        }
      });
      return () => unsub();
    }
  }, []);

  useEffect(() => {
    // Get User Location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoords({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (err) => {
          console.error("Location access denied or error:", err);
          setError("Location access required for local data. Using default (London).");
          setCoords({ lat: 51.505, lon: -0.09 });
        }
      );
    } else {
      setError("Geolocation is not supported by this browser.");
      setCoords({ lat: 51.505, lon: -0.09 });
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!coords) return;
      try {
        setLoading(true);
        const result = await api.environment.getCurrent(coords.lat, coords.lon);
        setData(result);
        setError(null);
        
        // Award XP for checking environment
        const user = auth.currentUser;
        if (user) {
          await awardXP(user.uid, XP_ACTIONS.CHECK_AQI);
        }
      } catch (err) {
        setError("Failed to fetch environmental data.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [coords]);

  if (loading && !data) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center"
        >
          <Loader2 className="h-12 w-12 animate-spin text-indigo-600 mb-4" />
          <p className="text-gray-500 font-medium animate-pulse">Scanning environment...</p>
        </motion.div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center space-x-2 text-indigo-600 font-bold text-sm uppercase tracking-wider mb-2">
              <Activity size={16} />
              <span>Live Insights</span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
              Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">{userProfile?.firstName || "Guardian"}</span>
            </h1>
            <p className="mt-2 text-lg text-gray-500">Your personal safety dashboard is ready.</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center bg-white px-4 py-2 rounded-2xl shadow-sm border border-gray-100"
          >
            <MapPin className="text-rose-500 mr-2" size={20} />
            <span className="font-semibold text-gray-700">{userProfile?.city || "Local Area"}</span>
          </motion.div>
        </header>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid gap-8 lg:grid-cols-12"
        >
          {/* User Stats - Gamification */}
          <motion.div variants={itemVariants} className="lg:col-span-8">
            <UserStats user={userProfile} />
            
            {/* Map Section */}
            {coords && (
              <div className="mt-8 overflow-hidden rounded-3xl border border-gray-100 shadow-xl bg-white p-2">
                <div className="h-[400px] w-full rounded-2xl overflow-hidden relative">
                  <MapComponent lat={coords.lat} lon={coords.lon} />
                  <div className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-lg border border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">Your Location</p>
                    <p className="text-sm font-bold text-gray-900">Environmental Radar</p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Environmental Metrics */}
          <motion.div variants={itemVariants} className="lg:col-span-4 space-y-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <Zap className="mr-2 text-yellow-500 fill-yellow-500" size={20} />
              Daily Environment
            </h2>
            
            <AnimatePresence mode="wait">
              {data && (
                <div className="grid gap-4">
                  {/* AQI Card */}
                  <div className="group rounded-3xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-indigo-100 transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-teal-50 text-teal-600 group-hover:scale-110 transition-transform">
                        <Wind size={24} />
                      </div>
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${data.aqi <= 2 ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {data.aqi <= 2 ? "GOOD" : "MODERATE"}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Air Quality</p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <h3 className="text-4xl font-black text-gray-900">{data.aqi}</h3>
                      <span className="text-sm font-bold text-gray-400">AQI Index</span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-4 text-xs font-bold text-gray-500 border-t border-gray-50 pt-4">
                      <div className="flex justify-between"><span>PM2.5</span> <span className="text-gray-900">{data.pm25}</span></div>
                      <div className="flex justify-between"><span>PM10</span> <span className="text-gray-900">{data.pm10}</span></div>
                    </div>
                  </div>

                  {/* Weather Card */}
                  <div className="group rounded-3xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-blue-100 transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-blue-50 text-blue-600 group-hover:scale-110 transition-transform">
                        <Thermometer size={24} />
                      </div>
                      <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 uppercase">
                        {data.weather_condition}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Temperature</p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <h3 className="text-4xl font-black text-gray-900">{data.temperature}°C</h3>
                      <span className="text-sm font-bold text-gray-400">Humidity: {data.humidity}%</span>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs font-bold text-gray-500 border-t border-gray-50 pt-4">
                      <div className="flex items-center">
                        <Sun className="mr-1 text-orange-500" size={14} />
                        <span>UV Index</span>
                      </div>
                      <span className="text-gray-900">{data.uv_index || "Moderate"}</span>
                    </div>
                  </div>

                  {/* Water Quality */}
                  <div className="group rounded-3xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-cyan-100 transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 group-hover:scale-110 transition-transform">
                        <Droplets size={24} />
                      </div>
                      <div className="h-2 w-16 bg-green-200 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 w-[90%]" />
                      </div>
                    </div>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Water Safety</p>
                    <div className="mt-1">
                      <h3 className="text-2xl font-black text-gray-900">Highly Drinkable</h3>
                      <p className="text-sm text-gray-500 font-medium">Safe for consumption</p>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;

