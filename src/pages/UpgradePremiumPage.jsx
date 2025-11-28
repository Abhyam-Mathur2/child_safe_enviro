import React from "react";
import {
  ArrowLeft,
  Crown,
  Check,
  Zap,
  Briefcase,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Renders the Premium Membership Upgrade page with a modern UI/UX focus.
 */
function PremiumUpgradePage() {
  const navigate = useNavigate();

  // Highlighted benefits for a more appealing list
  const benefits = [
    { text: "Personalized AI Health Reports (Full Access)", icon: TrendingUp },
    { text: "Detailed Diet & Nutrition Recommendations", icon: Briefcase },
    { text: "Custom Weekly Exercise Plans", icon: Zap },
    { text: "Preventive Care Suggestions & Risk Assessment", icon: Crown },
    { text: "24/7 Priority Chat Support", icon: Check },
    { text: "Comprehensive Monthly Health Tracking & Analysis", icon: Check },
    { text: "Early Access to New Features", icon: Check },
  ];

  // 🔥 Redirect to Render Payment Page
  const redirectToPayment = () => {
    window.location.href = "https://my-app-76fv.onrender.com/txn";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* --- Main Content Area (Two-Column Layout) --- */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="lg:flex lg:space-x-12">
          {/* Left Column: Benefits and Value Proposition */}
          <div className="lg:w-7/12 mb-10 lg:mb-0">
            <div className="flex items-center text-indigo-600 mb-3">
              <Crown className="w-8 h-8 fill-yellow-400 text-yellow-600 mr-2" />
              <p className="text-xl font-semibold uppercase tracking-wider">
                HealthPro Premium
              </p>
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-6">
              Unlock Your Full{" "}
              <span className="text-indigo-600">Health Potential</span> with AI
            </h1>

            <p className="text-lg text-gray-600 mb-8 max-w-xl">
              Move beyond basic tracking. Get personalized, data-driven health
              reports, custom plans, and expert guidance directly tailored to
              your body and lifestyle.
            </p>

            {/* Benefits List */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">
                What's Included?
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                {benefits.map((item, index) => (
                  <li key={index} className="flex items-start">
                    <item.icon className="w-5 h-5 text-indigo-500 mt-1 flex-shrink-0" />
                    <span className="ml-3 text-base text-gray-700 font-medium">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Pricing Card */}
          <div className="lg:w-5/12 flex justify-center lg:justify-end">
            <div className="w-full max-w-md bg-white p-8 md:p-10 rounded-2xl shadow-2xl border border-indigo-100 transform hover:shadow-indigo-300/40 transition duration-300">

              <div className="text-center mb-6">
                <h2 className="text-3xl font-extrabold text-gray-900 mb-1">
                  Start Your Upgrade Today
                </h2>
                <p className="text-base text-gray-500">
                  Risk-free health investment.
                </p>
              </div>

              {/* Price Block */}
              <div className="bg-indigo-600 p-6 rounded-xl mb-6 text-center shadow-lg">
                <p className="text-sm uppercase font-semibold text-indigo-200 mb-1">
                  Special Introductory Offer
                </p>
                <div className="flex items-center justify-center space-x-2">
                  <p className="text-5xl font-extrabold text-white">₹85</p>
                  <div className="flex flex-col items-start">
                    <span className="text-lg font-medium text-white">
                      / Month
                    </span>
                    <span className="text-sm text-indigo-200 line-through">
                      ₹199
                    </span>
                  </div>
                </div>
                <p className="text-sm text-indigo-200 mt-3">
                  Cancel anytime. Access for 1 month.
                </p>
              </div>

              {/* 🔥 Call to Action Button */}
              <button
                className="w-full bg-yellow-400 hover:bg-yellow-500 text-indigo-900 font-extrabold py-4 px-4 rounded-xl shadow-xl transition duration-200 transform hover:scale-[1.01]"
                onClick={redirectToPayment}
              >
                Get Instant Access Now
              </button>

              {/* Security Note */}
              <div className="flex items-center justify-center mt-4">
                <Lock className="w-4 h-4 text-green-500 mr-2" />
                <p className="text-xs text-gray-500 font-medium">
                  Secure 256-bit encryption. Money-back guarantee.
                </p>
              </div>

              {/* Legal Note */}
              <p className="text-xs text-gray-400 mt-6 text-center">
                Subscription will automatically renew after 1 month unless
                cancelled. Price may vary based on location.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Lock Icon
const Lock = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

export default PremiumUpgradePage;
