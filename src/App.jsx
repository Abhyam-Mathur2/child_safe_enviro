import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ReactLenis } from "lenis/react";
import HomePage from "./pages/HomePage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ContactUsPage from "./pages/ContactUsPage.jsx";
import WaterQualityPage from "./pages/WaterQualityPage.jsx";
import AirQualityPage from "./pages/AirQualityPage.jsx";
import UpgradePremiumPage from "./pages/UpgradePremiumPage.jsx";
import PaymentSuccess from "./pages/PaymentSuccess.jsx";
import SignupPage from "./pages/SignUpPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import HealthReportPage from "./pages/HealthReportPage";
import HealthCheckupPage from "./pages/HealthCheckupPage";
import NotFoundPage from "./pages/404.jsx";
import RefundPolicy from "./pages/RefundPolicy.jsx";
import TermsConditions from "./pages/TermsConditions.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";

function App() {
  return (
    <>
      <BrowserRouter>
        <ScrollToTop />
        <ReactLenis root>
          <Navbar />
          <main className="min-h-screen bg-gray-50">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/contact-us" element={<ContactUsPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/water-quality" element={<WaterQualityPage />} />
              <Route path="/air-quality" element={<AirQualityPage />} />
              <Route path="/upgrade-premium" element={<UpgradePremiumPage />} />
              <Route path="/health-report" element={<HealthReportPage />} />
              <Route path="/health-checkup" element={<HealthCheckupPage />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="/refund-policy" element={<RefundPolicy />} />
              <Route path="/terms-conditions" element={<TermsConditions />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />

        </ReactLenis>
      </BrowserRouter>
    </>
  );
}

export default App;
