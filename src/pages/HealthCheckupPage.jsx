// src/pages/HealthCheckupPage.jsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import { api } from "../lib/api";
import { awardXP, XP_ACTIONS } from "../lib/gamification";

// Card wrapper
function Card({ title, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm ring-1 ring-gray-900/5 p-8 mb-8">
      <h2 className="text-xl font-bold mb-6 text-gray-900 border-b border-gray-100 pb-4">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="mb-5">
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

// Reusable styled input for this page
export const StyledInput = (props) => (
  <input
    {...props}
    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 
              focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent sm:text-sm text-gray-900 bg-white transition-all"
  />
);

export const StyledSelect = (props) => (
  <select
    {...props}
    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm 
              focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent sm:text-sm text-gray-900 bg-white transition-all"
  />
);

export default function HealthCheckupPage() {
  const navigate = useNavigate();
  const [loadingSave, setLoadingSave] = useState(false);

  // REQUIRED FIELD
  const [name, setName] = useState("");

  // BASIC INFO
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");

  // VITALS
  const [sysBP, setSysBP] = useState("");
  const [diaBP, setDiaBP] = useState("");
  const [heartRate, setHeartRate] = useState("");

  // LIFESTYLE
  const [smoke, setSmoke] = useState("");
  const [alcohol, setAlcohol] = useState("");
  const [diet, setDiet] = useState("");
  const [screenTime, setScreenTime] = useState("");
  const [stress, setStress] = useState("");

  // ACTIVITY
  const [workType, setWorkType] = useState("");
  const [steps, setSteps] = useState("");
  const [exerciseMinutes, setExerciseMinutes] = useState("");

  // SLEEP & HYDRATION
  const [sleepHours, setSleepHours] = useState("");
  const [sleepQuality, setSleepQuality] = useState("");
  const [water, setWater] = useState("");

  // HEALTH ISSUES
  const [healthIssues, setHealthIssues] = useState([]);
  const [customHealthIssue, setCustomHealthIssue] = useState("");

  // ALLERGIES
  const [allergies, setAllergies] = useState([]);
  const [customAllergy, setCustomAllergy] = useState("");

  // SYMPTOMS
  const [symptoms, setSymptoms] = useState("");

  // MEDICINES
  const [medicines, setMedicines] = useState("");

  // FAMILY HISTORY
  const [familyHistory, setFamilyHistory] = useState([]);

  // GOAL
  const [goal, setGoal] = useState("");
  const [targetWeight, setTargetWeight] = useState("");

  // -----------------------------
  // CALCULATED METRICS
  // -----------------------------

  const computeBMI = () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (h && w) {
      const m = h / 100;
      return (w / (m * m)).toFixed(1);
    }
    return "—";
  };

  const computeBMR = () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    const a = parseFloat(age);
    if (!(h && w && a && gender)) return "—";

    if (gender === "Male") {
      return Math.round(88.362 + 13.397 * w + 4.799 * h - 5.677 * a);
    } else {
      return Math.round(447.593 + 9.247 * w + 3.098 * h - 4.330 * a);
    }
  };

  const computeIdealWeight = () => {
    const h = parseFloat(height);
    if (!h) return "—";
    return (50 + 0.9 * (h - 152)).toFixed(1);
  };

  const computeTDEE = () => {
    const bmr = computeBMR();
    if (bmr === "—") return "—";

    const map = {
      Sedentary: 1.2,
      Moderate: 1.55,
      Active: 1.9,
    };

    if (!workType) return "—";
    return Math.round(bmr * (map[workType] || 1.2));
  };

  const computeBodyWater = () => {
    const w = parseFloat(weight);
    if (!w) return "—";
    return (w * 0.6).toFixed(1);
  };

  const computeHeartRisk = () => {
    if (!sysBP || !diaBP || !heartRate) return "—";

    const sbp = parseFloat(sysBP);
    const dbp = parseFloat(diaBP);
    const hr = parseFloat(heartRate);

    if (sbp > 140 || dbp > 90 || hr > 100) return "High";
    if (sbp > 130 || dbp > 85 || hr > 90) return "Moderate";
    return "Low";
  };

  const computeSleepScore = () => {
    if (!sleepHours && !sleepQuality) return "—";

    let score = 0;

    if (sleepHours >= 7) score += 50;
    if (sleepQuality === "Excellent") score += 40;
    if (sleepQuality === "Good") score += 30;
    if (sleepQuality === "Average") score += 20;

    return `${score}/100`;
  };

  // -----------------------------

  const toggleArray = (arr, setArr, value) => {
    if (arr.includes(value)) {
      setArr(arr.filter((v) => v !== value));
    } else {
      setArr([...arr, value]);
    }
  };

  // Load draft
  useEffect(() => {
    const saved = localStorage.getItem("latestHealthAnswers");
    if (saved) {
      try {
        const obj = JSON.parse(saved);
        Object.keys(obj).forEach((key) => {
          if (obj[key] !== undefined) {
            const setter = {
              name: setName,
              age: setAge,
              gender: setGender,
              height: setHeight,
              weight: setWeight,
              bodyFat: setBodyFat,
              sysBP: setSysBP,
              diaBP: setDiaBP,
              heartRate: setHeartRate,
              smoke: setSmoke,
              alcohol: setAlcohol,
              diet: setDiet,
              screenTime: setScreenTime,
              stress: setStress,
              workType: setWorkType,
              steps: setSteps,
              exerciseMinutes: setExerciseMinutes,
              sleepHours: setSleepHours,
              sleepQuality: setSleepQuality,
              water: setWater,
              medicines: setMedicines,
              symptoms: setSymptoms,
              targetWeight: setTargetWeight,
              goal: setGoal,
              healthIssues: setHealthIssues,
              allergies: setAllergies,
              familyHistory: setFamilyHistory,
            }[key];
            if (setter) setter(obj[key]);
          }
        });
      } catch { }
    }
  }, []);

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingSave(true);

    const userAnswers = {
      name,
      age,
      gender,
      height,
      weight,
      bodyFat,
      sysBP,
      diaBP,
      heartRate,
      smoke,
      alcohol,
      diet,
      screenTime,
      stress,
      workType,
      steps,
      exerciseMinutes,
      sleepHours,
      sleepQuality,
      water,
      healthIssues,
      allergies,
      familyHistory,
      symptoms,
      medicines,
      goal,
      targetWeight,
      // Calculated
      BMI: computeBMI(),
      BMR: computeBMR(),
      TDEE: computeTDEE(),
      IdealWeight: computeIdealWeight(),
      BodyWater: computeBodyWater(),
      HeartRisk: computeHeartRisk(),
      SleepScore: computeSleepScore(),
      savedAt: new Date().toISOString(),
    };

    localStorage.setItem("latestHealthAnswers", JSON.stringify(userAnswers));

    try {
      const user = auth.currentUser;
      if (user) {
        // 1. Save to Firebase (Keep existing logic)
        await setDoc(
          doc(db, "users", user.uid),
          { latestHealthCheck: userAnswers },
          { merge: true }
        );

        // Award XP
        await awardXP(user.uid, XP_ACTIONS.HEALTH_CHECKUP);

        // 2. Send to Backend
        // Prepare payload for FastAPI
        const backendPayload = {
          firebase_uid: user.uid,
          email: user.email,
          name: name,
          age: age ? parseInt(age) : null,
          gender: gender,
          height: height ? parseFloat(height) : null,
          weight: weight ? parseFloat(weight) : null,
          lifestyle: {
            smoke, alcohol, diet, stress, screenTime,
            workType, steps, exerciseMinutes,
            sleepHours, sleepQuality, water
          },
          medical_flags: {
            healthIssues, allergies, familyHistory,
            symptoms, medicines, sysBP, diaBP, heartRate
          }
        };

        // Try to create, if fails (already exists), we might need update logic
        // But for now, let's assume create handles "get or create" or we catch error
        try {
          await api.users.create(backendPayload);
        } catch (apiErr) {
          console.warn("Backend creation failed (user might exist), ignoring for now:", apiErr);
          // In a real app we would check if user exists first or use PUT
        }
      }
    } catch (err) {
      console.error("Error saving data:", err);
    }

    setLoadingSave(false);
    navigate("/health-report");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-black">
          Comprehensive Health Checkup
        </h1>

        <form onSubmit={handleSubmit}>
          {/* NAME */}
          <Card title="Identification">
            <Field label="Full Name (Required)">
              <StyledInput
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter your full name"
              />
            </Field>
          </Card>

          {/* BASIC DETAILS */}
          <Card title="Personal Information">
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Age (Optional)">
                <StyledInput
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Years"
                />
              </Field>

              <Field label="Gender (Optional)">
                <StyledSelect
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Select...</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </StyledSelect>
              </Field>

              <Field label="Height (cm)">
                <StyledInput
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="Optional"
                />
              </Field>

              <Field label="Weight (kg)">
                <StyledInput
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="Optional"
                />
              </Field>

              <Field label="Body Fat % (Optional)">
                <input
                  className="w-full px-3 py-2 border rounded text-black"
                  value={bodyFat}
                  onChange={(e) => setBodyFat(e.target.value)}
                  placeholder="Optional"
                />
              </Field>
            </div>

            {/* DISPLAY CALCULATIONS */}
            <div className="mt-4 p-4 bg-gray-50 rounded border">
              <p className="text-black text-sm">BMI: <strong>{computeBMI()}</strong></p>
              <p className="text-black text-sm">BMR: <strong>{computeBMR()}</strong></p>
              <p className="text-black text-sm">Ideal Weight: <strong>{computeIdealWeight()}</strong></p>
              <p className="text-black text-sm">Estimated Body Water (L): <strong>{computeBodyWater()}</strong></p>
            </div>
          </Card>

          {/* VITALS */}
          <Card title="Vital Signs (Optional)">
            <div className="grid md:grid-cols-3 gap-4">
              <Field label="Systolic BP (mmHg)">
                <input className="w-full px-3 py-2 border rounded text-black" value={sysBP} onChange={(e) => setSysBP(e.target.value)} />
              </Field>

              <Field label="Diastolic BP (mmHg)">
                <input className="w-full px-3 py-2 border rounded text-black" value={diaBP} onChange={(e) => setDiaBP(e.target.value)} />
              </Field>

              <Field label="Resting Heart Rate (bpm)">
                <input className="w-full px-3 py-2 border rounded text-black" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} />
              </Field>
            </div>

            <div className="mt-4 p-4 bg-gray-50 rounded border">
              <p className="text-black text-sm">
                Heart Health Risk: <strong>{computeHeartRisk()}</strong>
              </p>
            </div>
          </Card>

          {/* LIFESTYLE */}
          <Card title="Lifestyle (Optional)">
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Smoking">
                <select className="w-full px-3 py-2 border rounded text-black" value={smoke} onChange={(e) => setSmoke(e.target.value)}>
                  <option value="">Select...</option>
                  <option>No</option>
                  <option>Occasionally</option>
                  <option>Regularly</option>
                </select>
              </Field>

              <Field label="Alcohol">
                <select className="w-full px-3 py-2 border rounded text-black" value={alcohol} onChange={(e) => setAlcohol(e.target.value)}>
                  <option value="">Select...</option>
                  <option>No</option>
                  <option>Occasional</option>
                  <option>Weekly</option>
                </select>
              </Field>

              <Field label="Diet">
                <select className="w-full px-3 py-2 border rounded text-black" value={diet} onChange={(e) => setDiet(e.target.value)}>
                  <option value="">Select...</option>
                  <option>Balanced</option>
                  <option>Vegetarian</option>
                  <option>Vegan</option>
                </select>
              </Field>

              <Field label="Stress">
                <select className="w-full px-3 py-2 border rounded text-black" value={stress} onChange={(e) => setStress(e.target.value)}>
                  <option value="">Select...</option>
                  <option>Low</option>
                  <option>Moderate</option>
                  <option>High</option>
                </select>
              </Field>

              <Field label="Screen Time (hrs/day)">
                <input className="w-full px-3 py-2 border rounded text-black" value={screenTime} onChange={(e) => setScreenTime(e.target.value)} />
              </Field>
            </div>
          </Card>

          {/* ACTIVITY */}
          <Card title="Activity (Optional)">
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Work Type">
                <select className="w-full px-3 py-2 border rounded text-black" value={workType} onChange={(e) => setWorkType(e.target.value)}>
                  <option value="">Select...</option>
                  <option>Sedentary</option>
                  <option>Moderate</option>
                  <option>Active</option>
                </select>
              </Field>
              <Field label="Daily Steps">
                <input className="w-full px-3 py-2 border rounded text-black" value={steps} onChange={(e) => setSteps(e.target.value)} />
              </Field>
              <Field label="Exercise (minutes/day)">
                <input className="w-full px-3 py-2 border rounded text-black" value={exerciseMinutes} onChange={(e) => setExerciseMinutes(e.target.value)} />
              </Field>
            </div>

            <div className="mt-4 p-4 bg-gray-50 rounded border">
              <p className="text-black text-sm">Estimated TDEE: <strong>{computeTDEE()}</strong> kcal/day</p>
            </div>
          </Card>

          {/* SLEEP */}
          <Card title="Sleep (Optional)">
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Sleep hours">
                <input className="w-full px-3 py-2 border rounded text-black" value={sleepHours} onChange={(e) => setSleepHours(e.target.value)} />
              </Field>

              <Field label="Sleep Quality">
                <select className="w-full px-3 py-2 border rounded text-black" value={sleepQuality} onChange={(e) => setSleepQuality(e.target.value)}>
                  <option value="">Select...</option>
                  <option>Excellent</option>
                  <option>Good</option>
                  <option>Average</option>
                  <option>Poor</option>
                </select>
              </Field>

              <Field label="Water Intake (liters/day)">
                <input className="w-full px-3 py-2 border rounded text-black" value={water} onChange={(e) => setWater(e.target.value)} />
              </Field>
            </div>

            <div className="mt-4 p-4 bg-gray-50 rounded border">
              <p className="text-black text-sm">Sleep Score: <strong>{computeSleepScore()}</strong></p>
            </div>
          </Card>

          {/* HEALTH ISSUES */}
          <Card title="Existing Health Conditions (Optional)">
            <div className="flex flex-wrap gap-2 mb-2">
              {["Diabetes", "Hypertension", "Asthma", "Heart Disease", "Thyroid", "Obesity"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`px-3 py-1 border rounded ${healthIssues.includes(opt) ? "bg-indigo-600 text-white" : "bg-gray-50 text-black"
                    }`}
                  onClick={() => toggleArray(healthIssues, setHealthIssues, opt)}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex gap-2 mt-2">
              <input
                className="flex-1 px-3 py-2 border rounded text-black"
                placeholder="Add custom issue"
                value={customHealthIssue}
                onChange={(e) => setCustomHealthIssue(e.target.value)}
              />
              <button
                type="button"
                className="px-4 py-2 bg-gray-200 rounded text-black"
                onClick={() => {
                  if (customHealthIssue.trim()) {
                    setHealthIssues((s) => [...new Set([...s, customHealthIssue.trim()])]);
                    setCustomHealthIssue("");
                  }
                }}
              >
                Add
              </button>
            </div>
          </Card>

          {/* ALLERGIES */}
          <Card title="Allergies (Optional)">
            <div className="flex flex-wrap gap-2">
              {["Dust", "Pollen", "Food", "Skin", "Medicine"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`px-3 py-1 border rounded ${allergies.includes(opt) ? "bg-indigo-600 text-white" : "bg-gray-50 text-black"
                    }`}
                  onClick={() => toggleArray(allergies, setAllergies, opt)}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex gap-2 mt-2">
              <input
                className="flex-1 px-3 py-2 border rounded text-black"
                placeholder="Add custom allergy"
                value={customAllergy}
                onChange={(e) => setCustomAllergy(e.target.value)}
              />
              <button
                type="button"
                className="px-4 py-2 bg-gray-200 rounded text-black"
                onClick={() => {
                  if (customAllergy.trim()) {
                    setAllergies((s) => [...new Set([...s, customAllergy.trim()])]);
                    setCustomAllergy("");
                  }
                }}
              >
                Add
              </button>
            </div>
          </Card>

          {/* SYMPTOMS */}
          <Card title="Symptoms (Optional)">
            <textarea className="w-full px-3 py-2 border rounded text-black" rows={4} value={symptoms} onChange={(e) => setSymptoms(e.target.value)} />
          </Card>

          {/* MEDICINES */}
          <Card title="Current Medicines (Optional)">
            <input className="w-full px-3 py-2 border rounded text-black" value={medicines} onChange={(e) => setMedicines(e.target.value)} />
          </Card>

          {/* FAMILY HISTORY */}
          <Card title="Family History (Optional)">
            <div className="flex flex-wrap gap-2">
              {["Diabetes", "Heart Disease", "Hypertension", "Asthma", "Cancer"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`px-3 py-1 border rounded ${familyHistory.includes(opt) ? "bg-indigo-600 text-white" : "bg-gray-50 text-black"
                    }`}
                  onClick={() => toggleArray(familyHistory, setFamilyHistory, opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </Card>

          {/* GOALS */}
          <Card title="Fitness Goals (Optional)">
            <Field label="Goal">
              <select className="w-full px-3 py-2 border rounded text-black" value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="">Select...</option>
                <option>Maintain</option>
                <option>Lose Weight</option>
                <option>Gain Weight</option>
                <option>Build Muscle</option>
                <option>Improve Stamina</option>
              </select>
            </Field>

            <Field label="Target Weight (Optional)">
              <input className="w-full px-3 py-2 border rounded text-black" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} />
            </Field>
          </Card>

          {/* SUBMIT */}
          <div className="flex justify-end mt-8">
            <button
              disabled={loadingSave}
              type="submit"
              className="px-8 py-3 rounded-xl bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 hover:shadow-indigo-600/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all transform hover:-translate-y-0.5"
            >
              {loadingSave ? "Saving Profile..." : "Generate Detailed Report"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
