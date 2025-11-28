import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { auth, db } from "../firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { CheckCircle } from "lucide-react";

function PaymentSuccess() {
  const navigate = useNavigate();
  const [activating, setActivating] = useState(true);

  useEffect(() => {
    const activateSubscription = async () => {
      try {
        const user = auth.currentUser;

        if (!user) {
          toast.error("User is not logged in. Please sign in again.");
          setActivating(false);
          return;
        }

        const uid = user.uid;

        // Update subscription in Firestore
        await updateDoc(doc(db, "users", uid), {
          subscriptionActive: true,
          subscriptionStatus: "premium",
          subscriptionPlan: "monthly",
          subscriptionStart: new Date(),
          subscriptionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days validity
        });

        // Fetch updated user data
        const updatedSnap = await getDoc(doc(db, "users", uid));
        const updatedData = updatedSnap.data();

        // Update frontend cache
        localStorage.setItem("userData", JSON.stringify(updatedData));

        toast.success("Subscription Activated! Welcome to HealthPro Premium 🎉");

        // Redirect to dashboard
        setTimeout(() => navigate("/dashboard"), 1500);
      } catch (err) {
        console.error("Subscription Update Error:", err);
        toast.error("Could not activate subscription. Please contact support.");
      } finally {
        setActivating(false);
      }
    };

    activateSubscription();
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50 px-6">
      <div className="text-center">
        <CheckCircle className="w-20 h-20 text-green-600 mx-auto mb-6 animate-bounce" />

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Payment Successful!
        </h1>

        <p className="text-gray-600 text-lg mb-8">
          Activating your HealthPro Premium subscription...
        </p>

        {/* Loading animation */}
        {activating && (
          <div className="flex justify-center space-x-2">
            <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse"></div>
            <div className="w-3 h-3 bg-indigo-400 rounded-full animate-pulse delay-150"></div>
            <div className="w-3 h-3 bg-indigo-300 rounded-full animate-pulse delay-300"></div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PaymentSuccess;
