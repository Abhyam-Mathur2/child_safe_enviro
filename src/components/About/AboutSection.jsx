import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth, db } from "../../firebase";
import { doc, getDoc } from "firebase/firestore";

import {
  Heart,
  Activity,
  SunMedium,
  Droplet,
  FileText,
  Cloud,
  Crown,
} from "lucide-react";

// Single snapshot card
const HealthCard = ({ Icon, value, unit, label, color }) => (
  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow">
    <div className={`p-3 rounded-full bg-${color}-100`}>
      <Icon className={`w-6 h-6 text-${color}-600`} />
    </div>
    <div>
      <p className="text-xl font-bold text-black">
        {value}
        {unit && <span className="text-sm font-normal ml-1">{unit}</span>}
      </p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

// Feature Card
const FeatureCard = ({
  icon: Icon,
  title,
  subtitle,
  description,
  locked = false,
  onClick,
  themeClasses = {},
}) => {
  return (
    <div
      className={`p-6 rounded-2xl shadow-lg h-full transition duration-300 flex flex-col justify-between cursor-pointer 
      ${locked ? "bg-yellow-50 border-2 border-yellow-300" : themeClasses.card || "bg-white border border-gray-100"}
      hover:shadow-xl`}
      onClick={onClick}
    >
      <div>
        <div className="flex items-start mb-4">
          <div
            className={`p-3 rounded-xl ${
              locked ? "bg-yellow-200" : themeClasses.iconBg || "bg-indigo-50"
            } mr-4`}
          >
            <Icon
              className={`w-6 h-6 ${
                locked
                  ? "text-yellow-600"
                  : themeClasses.iconColor || "text-indigo-600"
              }`}
            />
          </div>

          <div>
            <h3
              className={`text-xl font-bold ${
                locked ? "text-yellow-700" : themeClasses.title || "text-black"
              }`}
            >
              {title}
            </h3>
            <p
              className={`text-sm font-medium ${
                locked ? "text-yellow-500" : themeClasses.subtitle || "text-indigo-400"
              }`}
            >
              {subtitle}
            </p>
          </div>
        </div>

        <p className="text-sm text-black mt-2">{description}</p>
      </div>
    </div>
  );
};

function DashboardPage() {
  const navigate = useNavigate();

  const [userName, setUserName] = useState("User");
  const [city, setCity] = useState("");
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);

  const [snapshot, setSnapshot] = useState(null);

  // ---------------- FIRESTORE FETCH ----------------
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = auth.currentUser;
        if (!currentUser) return;

        const userRef = doc(db, "users", currentUser.uid);
        const snapshotDoc = await getDoc(userRef);

        if (snapshotDoc.exists()) {
          const data = snapshotDoc.data();

          // Name
          setUserName(`${data.firstName} ${data.lastName}` || "User");
          setCity(data.city || "");

          // Premium check
          const premium =
            data.subscriptionActive === true ||
            data.subscriptionStatus === true;
          setIsPremiumUser(premium);

          // -----------------------
          // FETCH HEALTH SNAPSHOT
          // -----------------------
          if (data.latestHealthCheck && premium) {
            setSnapshot(data.latestHealthCheck);
          }
        }
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUser();
  }, []);

  const waterTheme = {
    card: "bg-blue-50 border border-blue-200",
    iconBg: "bg-blue-200",
    iconColor: "text-blue-600",
    title: "text-blue-800",
    subtitle: "text-blue-500",
  };

  const airTheme = {
    card: "bg-sky-50 border border-sky-200",
    iconBg: "bg-sky-200",
    iconColor: "text-sky-600",
    title: "text-sky-800",
    subtitle: "text-sky-500",
  };

  if (loadingUser) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p className="text-xl font-semibold text-black">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Greeting */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-black">
          Hello, <span className="text-indigo-600">{userName}</span> 👋
        </h1>

        <p className="text-lg text-black mt-2">
          Your city: <span className="text-indigo-600">{city}</span>
        </p>
      </div>

      {/* ---------------- Premium Health Snapshot ---------------- */}
      {isPremiumUser && snapshot && (
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-black mb-4">
            Your Health Snapshot
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <HealthCard
              Icon={Heart}
              value={snapshot.heartRate || "—"}
              unit="bpm"
              label="Resting Heart Rate"
              color="red"
            />

            <HealthCard
              Icon={Activity}
              value={snapshot.steps || snapshot.stepsToday || "—"}
              unit="steps"
              label="Daily Activity"
              color="green"
            />

            <HealthCard
              Icon={SunMedium}
              value={snapshot.SleepScore || "—"}
              unit="/100"
              label="Sleep Score"
              color="purple"
            />
          </div>

          {/* More Premium Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
            <HealthCard
              Icon={Droplet}
              value={snapshot.BMI || "—"}
              unit=""
              label="BMI"
              color="blue"
            />

            <HealthCard
              Icon={SunMedium}
              value={snapshot.TDEE || "—"}
              unit=" kcal"
              label="Daily Energy Expenditure"
              color="orange"
            />

            <HealthCard
              Icon={Heart}
              value={snapshot.HeartRisk || "—"}
              unit=""
              label="Heart Health Risk"
              color="rose"
            />
          </div>
        </div>
      )}

      {/* Tools */}
      <div className="mb-12">
        <h2 className="text-2xl font-semibold text-black mb-4">
          Tools & Insights
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard
            icon={Droplet}
            title="Water Quality 💧"
            subtitle="City Based"
            description="Check your water quality instantly."
            onClick={() => navigate("/water-quality")}
            themeClasses={waterTheme}
            locked={false}
          />

          <FeatureCard
            icon={Cloud}
            title="Air Quality 💨"
            subtitle="Live AQI"
            description="Monitor current pollution levels."
            onClick={() => navigate("/air-quality")}
            themeClasses={airTheme}
            locked={false}
          />

          <FeatureCard
            icon={FileText}
            title="Health Report"
            subtitle={isPremiumUser ? "Premium Unlocked ✔" : "Premium Only"}
            description={
              isPremiumUser
                ? "Click to see your AI-powered detailed report."
                : "Subscribe to unlock your personalized report."
            }
            locked={!isPremiumUser}
            onClick={() =>
              navigate(isPremiumUser ? "/health-checkup" : "/upgrade-premium")
            }
          />
        </div>
      </div>

      {/* Premium Banner */}
      {!isPremiumUser && (
        <div className="p-8 rounded-3xl bg-gradient-to-r from-indigo-700 to-blue-600 shadow-xl">
          <div className="flex items-center justify-between flex-col md:flex-row gap-4">
            <div className="flex items-center gap-4">
              <Crown className="w-12 h-12 text-yellow-300" />
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Unlock HealthPro Premium
                </h2>
                <p className="text-indigo-100">
                  Get AI reports & priority support — ₹85/month
                </p>
              </div>
            </div>

            <button
              className="bg-yellow-400 hover:bg-yellow-500 text-indigo-900 font-bold px-6 py-3 rounded-xl"
              onClick={() => navigate("/upgrade-premium")}
            >
              Upgrade Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
