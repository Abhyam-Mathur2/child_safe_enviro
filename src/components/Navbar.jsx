// src/components/Navbar.jsx
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Heart, ArrowLeft, LogOut, ArrowRight, TrendingUp } from "lucide-react";

import { auth, db } from "../firebase";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { Star } from "lucide-react";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [isPremium, setIsPremium] = useState(false);
  const [checkingSub, setCheckingSub] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    let unsub = () => {};
    const user = auth.currentUser;
    if (user) {
      unsub = onSnapshot(doc(db, "users", user.uid), (doc) => {
        if (doc.exists()) {
          const data = doc.data();
          setUserProfile(data);
          const premium =
            data.subscriptionActive === true &&
            data.subscriptionStatus === true;
          setIsPremium(premium);
        }
        setCheckingSub(false);
      });
    } else {
      setCheckingSub(false);
    }
    return () => unsub();
  }, []);


  const featureRoutes = {
    "/water-quality": "Water Quality Report",
    "/air-quality": "Air Pollution Metrics",
    "/upgrade-premium": "Go Premium",
    "/settings": "Account Settings",
  };

  const currentPath = location.pathname;
  const isFeaturePage = featureRoutes.hasOwnProperty(currentPath);
  const isDashboardRoute = currentPath.startsWith("/dashboard");
  const isLandingPage = currentPath === "/";
  const isAuthPage = currentPath === "/login" || currentPath === "/signup";

  const handleSignOut = () => {
    console.log("Signing out...");
    navigate("/login");
  };


  const Logo = ({ path = "/", color = "text-gray-900" }) => (
    <Link to={path} className="flex items-center space-x-2">
      <Heart
        className={`w-7 h-7 transition duration-300 transform hover:scale-105 ${
          color === "text-white"
            ? "fill-white text-white"
            : "fill-teal-600 text-teal-600"
        }`}
      />
      <span className={`text-xl font-extrabold ${color} tracking-tight`}>
        Child Safe Environs 
      </span>
    </Link>
  );

 
  if ((isLandingPage || isAuthPage) && !isFeaturePage && !isDashboardRoute) {
    return (
      <header className="bg-white/10 backdrop-blur-md p-4 w-full fixed top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Logo color="text-white" />

          <div className="flex items-center space-x-4">
            <Link
              to="/contact-us"
              className="text-sm font-medium text-white hover:text-teal-300 transition duration-200"
            >
              Contact Us
            </Link>

            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-lg hover:bg-blue-700 transition duration-200"
            >
              Get Started <ArrowRight className="w-4 h-4 inline ml-1" />
            </Link>
          </div>
        </div>
      </header>
    );
  }

  if (isFeaturePage) {
    const pageTitle = featureRoutes[currentPath];

    return (
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center">
            <button
              className="p-2 rounded-full text-gray-700 hover:bg-gray-100 transition"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <h1 className="text-xl font-bold text-gray-900 ml-4">
              {pageTitle}
            </h1>
          </div>
        </div>
      </header>
    );
  }


  if (isDashboardRoute) {
    return (
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 p-4 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Logo path="/dashboard" />

          <div className="flex items-center space-x-4">
            {userProfile && (
              <div className="hidden md:flex items-center bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
                <div className="flex items-center justify-center w-6 h-6 bg-indigo-600 rounded-full text-[10px] font-bold text-white mr-2">
                  Lvl {userProfile.level || 1}
                </div>
                <div className="flex items-center text-xs font-bold text-indigo-700">
                  <Star className="w-3 h-3 mr-1 fill-indigo-600" />
                  {userProfile.xp || 0} XP
                </div>
              </div>
            )}

            {!checkingSub && !isPremium && (
              <Link
                to="/upgrade-premium"
                className="flex items-center text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-rose-500 px-4 py-2 rounded-xl shadow-lg shadow-rose-200 hover:scale-105 transition active:scale-95"
                title="Upgrade to Premium"
              >
                <TrendingUp className="w-3.5 h-3.5 mr-1.5" /> GO PREMIUM
              </Link>
            )}

            {/* SIGN OUT */}
            <button
              onClick={handleSignOut}
              className="p-2 rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors border border-transparent hover:border-red-100"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>
    );
  }

  return null;
};

export default Navbar;
