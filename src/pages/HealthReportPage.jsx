// src/pages/HealthReportPage.jsx
import React, { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

import { auth, db } from "../firebase";
import {
  doc,
  getDoc,
  collection,
  query,
  orderBy,
  onSnapshot,
  getDocs,
} from "firebase/firestore";
import { fetchWeatherAndAqi, generateReport } from "../lib/reportApi";
import { api } from "../lib/api";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  RadialBarChart,
  RadialBar,
} from "recharts";

export default function HealthReportPage() {
  const navigate = useNavigate();
  const reportRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState("Preparing your report...");
  const [blocked, setBlocked] = useState(false);

  // user data
  const [latestReport, setLatestReport] = useState(null); // latest snapshot object
  const [userReports, setUserReports] = useState([]); // time series array of snapshots
  const [populationAverages, setPopulationAverages] = useState(null); // averages across users
  const [environment, setEnvironment] = useState(null);
  const [aiText, setAiText] = useState("");

  // fun fact small UI
  const [funFact, setFunFact] = useState("");
  const funFacts = [
    "Walking 30 minutes a day reduces heart disease risk by 40%.",
    "Hydration improves cognitive performance by 14%.",
    "Deep breathing reduces cortisol levels in 90 seconds.",
    "A 10-minute walk improves mood for 2 hours.",
    "7–9 hours of sleep increases immunity effectiveness.",
  ];
  useEffect(() => {
    setFunFact(funFacts[Math.floor(Math.random() * funFacts.length)]);
    const t = setInterval(() => setFunFact(funFacts[Math.floor(Math.random() * funFacts.length)]), 3500);
    return () => clearInterval(t);
  }, []);

  // ---------- setup: load user, premium check, realtime listeners ----------
  useEffect(() => {
    let unsubReports = null;
    let unsubUsers = null;

    (async () => {
      setStage("Checking account & permissions...");
      const user = auth.currentUser;
      if (!user) {
        setBlocked(true);
        setLoading(false);
        return;
      }

      // fetch user profile doc for premium check and city
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        setBlocked(true);
        setLoading(false);
        return;
      }
      const profile = snap.data();
      const isPremium = profile.subscriptionActive === true && profile.subscriptionStatus === true;
      if (!isPremium) {
        setBlocked(true);
        setLoading(false);
        return;
      }

      setStage("Subscribing to your historical reports (real-time)...");
      // Realtime listener for user's reports collection (ordered by createdAt)
      const reportsCol = collection(db, "users", user.uid, "reports");
      const q = query(reportsCol, orderBy("createdAt", "asc"));
      unsubReports = onSnapshot(
        q,
        (snap) => {
          const arr = snap.docs.map((d) => {
            const data = d.data();
            // ensure createdAt is a Date for sorting/formatting
            const created = data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt ? new Date(data.createdAt) : null;
            return { id: d.id, ...data, createdAt: created };
          });
          setUserReports(arr);
          if (arr.length) setLatestReport(arr[arr.length - 1]);
        },
        (err) => {
          console.error("reports onSnapshot error:", err);
        }
      );

      setStage("Subscribing to population averages (real-time)...");
      // Real-time "population averages" from users' latestHealthCheck
      // NOTE: if your security rules don't allow reading all users, replace with server-side aggregated data.
      const usersCol = collection(db, "users");
      unsubUsers = onSnapshot(
        usersCol,
        (snap) => {
          const all = snap.docs.map((d) => d.data().latestHealthCheck || null).filter(Boolean);
          if (all.length === 0) {
            setPopulationAverages(null);
            return;
          }

          // compute numeric averages where possible
          const sum = (arr, key) => arr.reduce((s, v) => s + (parseFloat(v[key]) || 0), 0);
          const avg = (arr, key) => +(sum(arr, key) / arr.length).toFixed(1);

          const population = {
            avgSleepHours: avg(all, "sleepHours"),
            avgWeeklySteps: avg(all, "weeklySteps") || avg(all, "steps") || 0,
            avgBMI: avg(all, "BMI"),
            avgHeartRate: avg(all, "heartRate"),
            count: all.length,
          };
          setPopulationAverages(population);
        },
        (err) => {
          console.error("users onSnapshot error:", err);
        }
      );

      // fetch environment if profile has location or attempt geolocation
      setStage("Fetching location & environment...");
      let lat = null,
        lon = null;
      if (profile?.cityLat && profile?.cityLon) {
        lat = profile.cityLat;
        lon = profile.cityLon;
      } else {
        try {
          await new Promise((resolve) => {
            if (!navigator.geolocation) return resolve();
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                lat = pos.coords.latitude;
                lon = pos.coords.longitude;
                resolve();
              },
              () => resolve(),
              { timeout: 5000 }
            );
          });
        } catch (e) {
          /* ignore */
        }
      }

      if (lat && lon) {
        try {
          const { weather, aqi } = await fetchWeatherAndAqi(lat, lon);
          setEnvironment({ weather, aqi });
        } catch {
          setEnvironment(null);
        }
      }

      // generate initial AI report using the latest snapshot (if present) - will be refreshed automatically when latestReport updates
      setStage("Generating initial report...");
      // we will call generateReport below when latestReport arrives in its own effect

    })();

    return () => {
      if (unsubReports) unsubReports();
      if (unsubUsers) unsubUsers();
    };
  }, []);

  // When latestReport updates, regenerate AI report
  useEffect(() => {
    if (!latestReport) return;
    (async () => {
      setStage("Generating detailed doctor-style report...");
      try {
        const user = auth.currentUser;
        if (!user) return;

        // Call our new Backend API
        const reportData = await api.reports.generate(user.uid);

        // Format the JSON report data into text for display
        let reportText = "";
        if (reportData.summary) reportText += `**Summary:**\n${reportData.summary}\n\n`;
        if (reportData.risk_level) reportText += `**Risk Level:** ${reportData.risk_level}\n\n`;

        if (reportData.detailed_analysis) {
          reportText += `**Detailed Analysis:**\n${reportData.detailed_analysis}\n\n`;
          reportText += `**Future Prediction:**\n${reportData.future_prediction}\n\n`;
          reportText += `**Dietary Advice:**\n${reportData.dietary_advice}\n\n`;
        }

        if (reportData.recommendations && Array.isArray(reportData.recommendations)) {
          reportText += `**Recommendations:**\n- ${reportData.recommendations.join("\n- ")}\n\n`;
        }

        if (reportData.upgrade_message) {
          reportText += `\n\n🔒 **Premium Only:** ${reportData.upgrade_message}`;
        }

        setAiText(reportText || "No analysis available.");
      } catch (err) {
        console.error("generateReport error:", err);
        setAiText("Unable to generate report at this time. Please ensure the backend server is running.");
      } finally {
        setLoading(false);
        setStage("");
      }
    })();
  }, [latestReport, environment]);

  // ---------- derived time-series and chart data ----------
  const series = useMemo(() => {
    // userReports is array of snapshots: expecting each doc: {answers: {...}, createdAt: Date} or older shape
    if (!userReports || userReports.length === 0) return null;

    // build time series arrays for charts
    const byDate = userReports.map((r) => {
      const answers = r.answers || r; // support older shape where report doc itself is answers
      const createdAt = r.createdAt || (r.createdAt === null ? null : r.createdAt);
      const ts = createdAt ? new Date(createdAt) : new Date(); // fallback

      const sleep = parseFloat(answers.sleepHours) || parseFloat(answers.avgSleepHours) || null;
      const steps = parseInt(answers.steps) || parseInt(answers.weeklySteps) || null;
      const hr = parseFloat(answers.heartRate) || parseFloat(answers.restingHeartRate) || null;
      const bmi = parseFloat(answers.BMI) || null;
      const water = parseFloat(answers.water) || null;
      const stress = parseFloat(answers.stress) || parseFloat(answers.stressLevel) || null;
      const systolic = parseFloat(answers.sysBP) || null;
      const diastolic = parseFloat(answers.diaBP) || null;

      return {
        ts,
        dateLabel: ts.toLocaleDateString(),
        sleep,
        steps,
        hr,
        bmi,
        water,
        stress,
        systolic,
        diastolic,
      };
    });

    // ensure sorted by timestamp
    byDate.sort((a, b) => new Date(a.ts) - new Date(b.ts));

    // compute user's averages
    const numericAvg = (arr, key) => {
      const vals = arr.map((d) => d[key]).filter((v) => v != null && !isNaN(v));
      if (!vals.length) return null;
      return +(vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(1);
    };

    const userAverages = {
      avgSleep: numericAvg(byDate, "sleep"),
      avgSteps: numericAvg(byDate, "steps"),
      avgHR: numericAvg(byDate, "hr"),
      avgBMI: numericAvg(byDate, "bmi"),
      avgWater: numericAvg(byDate, "water"),
      avgStress: numericAvg(byDate, "stress"),
    };

    // series for charts (use last 30 points max)
    const seriesLimited = byDate.slice(-60).map((d) => ({
      date: d.dateLabel,
      sleep: d.sleep,
      steps: d.steps,
      hr: d.hr,
      bmi: d.bmi,
      water: d.water,
      stress: d.stress,
      systolic: d.systolic,
      diastolic: d.diastolic,
    }));

    return { byDate: seriesLimited, userAverages };
  }, [userReports]);

  // ---------------- PDF download (captures charts + report) ----------------
  const downloadPDF = async () => {
    try {
      const element = reportRef.current;
      if (!element) {
        console.error("No reportRef found");
        return;
      }

      // WAIT for charts to fully render
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Use a higher scale for crisp charts
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        windowWidth: document.documentElement.scrollWidth,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // Calculate the image height based on the pdf width
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      // Additional pages if content is long
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save(`Health_Report_${Date.now()}.pdf`);
    } catch (err) {
      console.error("PDF generation error:", err);
    }
  };


  // ---------------- UI fallback states ----------------
  if (blocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded-xl shadow text-center w-96">
          <h2 className="text-black font-bold text-xl">Premium Required</h2>
          <p className="text-black mt-2">Upgrade to access premium analytics and reports.</p>
          <button onClick={() => navigate("/upgrade-premium")} className="mt-4 bg-indigo-600 text-white py-2 px-4 rounded">
            Upgrade
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
        <div className="animate-spin h-10 w-10 border-4 border-black border-t-transparent rounded-full"></div>
        <p className="mt-4 text-black font-semibold">{stage}</p>
        <div className="mt-4 bg-white px-4 py-3 rounded shadow">
          <p className="text-black text-sm">{funFact}</p>
        </div>
      </div>
    );
  }

  // ---------- Render dashboard ----------
  const chartSeries = series?.byDate ?? [];
  const userAvg = series?.userAverages ?? {};
  const popAvg = populationAverages ?? {};

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto" ref={reportRef} id="report-content">
        {/* Header */}
        <div className="bg-white p-6 rounded-xl shadow mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-black">Personalized Health Analytics</h1>
            <p className="text-black text-sm">Live, historical & comparative analytics</p>
            <div className="mt-1 text-black text-sm">
              Data points: <strong>{userReports.length}</strong> snapshots &nbsp;|&nbsp; Population users: <strong>{popAvg?.count || "—"}</strong>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={downloadPDF} className="bg-indigo-600 text-white px-4 py-2 rounded shadow">
              Download PDF
            </button>
          </div>
        </div>

        {/* AI Doctor Report */}
        <div className="bg-white p-6 rounded-xl shadow mb-6">
          <h2 className="text-xl font-bold text-black mb-3">Doctor Summary</h2>
          <div className="text-black leading-relaxed whitespace-pre-wrap">{aiText}</div>
        </div>

        {/* Quick comparison cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white p-6 rounded-xl shadow text-black">
            <p className="text-sm">Avg Sleep (you)</p>
            <p className="text-2xl font-bold">{userAvg.avgSleep ?? "—"} hrs</p>
            <p className="text-xs mt-1">Population avg: <strong>{popAvg.avgSleepHours ?? "—"} hrs</strong></p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow text-black">
            <p className="text-sm">Avg Steps (you)</p>
            <p className="text-2xl font-bold">{userAvg.avgSteps ?? "—"}</p>
            <p className="text-xs mt-1">Population avg: <strong>{popAvg.avgWeeklySteps ?? "—"}</strong></p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow text-black">
            <p className="text-sm">Avg BMI (you)</p>
            <p className="text-2xl font-bold">{userAvg.avgBMI ?? "—"}</p>
            <p className="text-xs mt-1">Population avg: <strong>{popAvg.avgBMI ?? "—"}</strong></p>
          </div>
        </div>

        {/* Time-series charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Sleep over time */}
          <div className="bg-white p-6 rounded-xl shadow text-black">
            <h3 className="font-semibold mb-3">Sleep Hours — Trend</h3>
            <div style={{ height: 260 }}>
              <ResponsiveContainer>
                <LineChart data={chartSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#000" />
                  <YAxis stroke="#000" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="sleep" name="You (hrs)" stroke="#1f77b4" dot={{ r: 2 }} />
                  {/* Population average line (flat) */}
                  {popAvg.avgSleepHours != null && (
                    <Line type="monotone" dataKey={() => popAvg.avgSleepHours} name="Population avg (hrs)" stroke="#ff7f0e" dot={false} strokeDasharray="4 4" />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs mt-3 text-black">Live user history vs population average (computed from all users' latest snapshots).</p>
          </div>

          {/* Steps over time */}
          <div className="bg-white p-6 rounded-xl shadow text-black">
            <h3 className="font-semibold mb-3">Steps — Trend</h3>
            <div style={{ height: 260 }}>
              <ResponsiveContainer>
                <LineChart data={chartSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#000" />
                  <YAxis stroke="#000" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="steps" name="You (steps)" stroke="#2ca02c" dot={{ r: 2 }} />
                  {popAvg.avgWeeklySteps != null && (
                    <Line type="monotone" dataKey={() => popAvg.avgWeeklySteps} name="Population avg" stroke="#d62728" dot={false} strokeDasharray="4 4" />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs mt-3 text-black">Shows per-snapshot steps. Population average is derived from users' `weeklySteps/steps` fields.</p>
          </div>

          {/* Heart rate */}
          <div className="bg-white p-6 rounded-xl shadow text-black">
            <h3 className="font-semibold mb-3">Resting Heart Rate — Trend</h3>
            <div style={{ height: 260 }}>
              <ResponsiveContainer>
                <LineChart data={chartSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#000" />
                  <YAxis stroke="#000" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="hr" name="You (bpm)" stroke="#9467bd" dot={{ r: 2 }} />
                  {popAvg.avgHeartRate != null && (
                    <Line type="monotone" dataKey={() => popAvg.avgHeartRate} name="Population avg" stroke="#8c564b" dot={false} strokeDasharray="4 4" />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs mt-3 text-black">Track resting heart rate variability and compare to population.</p>
          </div>

          {/* BMI */}
          <div className="bg-white p-6 rounded-xl shadow text-black">
            <h3 className="font-semibold mb-3">BMI — Trend</h3>
            <div style={{ height: 260 }}>
              <ResponsiveContainer>
                <LineChart data={chartSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#000" />
                  <YAxis stroke="#000" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="bmi" name="You (BMI)" stroke="#e377c2" dot={{ r: 2 }} />
                  {popAvg.avgBMI != null && (
                    <Line type="monotone" dataKey={() => popAvg.avgBMI} name="Population avg" stroke="#7f7f7f" dot={false} strokeDasharray="4 4" />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs mt-3 text-black">BMI computed per-snapshot; population average uses users' latest BMI values.</p>
          </div>
        </div>

        {/* Additional insights */}
        <div className="bg-white p-6 rounded-xl shadow mb-8">
          <h3 className="text-lg font-semibold text-black mb-3">Additional Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-black">
            <div className="p-3 border rounded">
              <div className="text-xs">Your average sleep</div>
              <div className="text-lg font-bold">{userAvg.avgSleep ?? "—"} hrs</div>
            </div>
            <div className="p-3 border rounded">
              <div className="text-xs">Your average steps</div>
              <div className="text-lg font-bold">{userAvg.avgSteps ?? "—"}</div>
            </div>
            <div className="p-3 border rounded">
              <div className="text-xs">Your average BMI</div>
              <div className="text-lg font-bold">{userAvg.avgBMI ?? "—"}</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
