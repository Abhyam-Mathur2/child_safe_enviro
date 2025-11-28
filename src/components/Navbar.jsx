// src/components/Navbar.jsx
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Heart, ArrowLeft, LogOut, ArrowRight, TrendingUp } from "lucide-react";

import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [isPremium, setIsPremium] = useState(false);
  const [checkingSub, setCheckingSub] = useState(true);


  useEffect(() => {
    const checkSub = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          setIsPremium(false);
          setCheckingSub(false);
          return;
        }

        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          const data = snap.data();
          const premium =
            data.subscriptionActive === true &&
            data.subscriptionStatus === true;

          setIsPremium(premium);
        } else {
          setIsPremium(false);
        }
      } catch {
        setIsPremium(false);
      } finally {
        setCheckingSub(false);
      }
    };

    checkSub();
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
      <nav className="bg-white border-b border-gray-100 p-4 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Logo path="/dashboard" />

          <div className="flex items-center space-x-3">
            {!checkingSub && !isPremium && (
              <Link
                to="/upgrade-premium"
                className="flex items-center text-sm font-semibold text-white bg-pink-500 px-3 py-1.5 rounded-full shadow-md hover:bg-pink-600 transition"
                title="Upgrade to Premium"
              >
                <TrendingUp className="w-4 h-4 mr-1" /> Premium
              </Link>
            )}

            {/* SIGN OUT */}
            <button
              onClick={handleSignOut}
              className="p-2 rounded-full text-gray-500 hover:bg-red-50 hover:text-red-600 transition"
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
