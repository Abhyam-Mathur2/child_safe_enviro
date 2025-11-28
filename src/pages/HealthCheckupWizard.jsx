// src/pages/HealthCheckupPage.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";

/**
 * Smart Wizard HealthCheckupPage (Option A: 8 conversational steps then grouped sections)
 * Playful GenZ tone, progress bar, auto-advance, grouped cards, Firestore save.
 *
 * Replaces the original long-form page with a hybrid conversational + grouped layout.
 */

// --- UI helpers ---
function Card({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-xl shadow p-6 mb-6 border border-gray-300">
      <h2 className="text-xl font-semibold mb-1 text-black">{title}</h2>
      {subtitle && <p className="text-sm text-black/80 mb-4">{subtitle}</p>}
      {children}
    </div>
  );
}

function SmallField({ label, children }) {
  return (
    <div className="mb-3">
      <label className="block text-sm font-medium text-black mb-1">{label}</label>
      {children}
    </div>
  );
}

// --- Config: conversational steps (8) ---
const CONVERSATIONAL_STEPS = [
  { key: "name", label: "Yo champ! What's your full name?", required: true, type: "input", placeholder: "Enter full name" },
  { key: "age", label: "How old are you?", type: "input", inputMode: "numeric", placeholder: "Years (optional)" },
  { key: "gender", label: "Pick your gender (optional)", type: "buttons", options: ["Male", "Female", "Other", "Prefer not to say"] },
  { key: "height", label: "What's your height (cm)?", type: "input", inputMode: "numeric", placeholder: "e.g. 172" },
  { key: "weight", label: "What's your weight (kg)?", type: "input", inputMode: "numeric", placeholder: "e.g. 68" },
  { key: "sleepHours", label: "How many hours do you usually sleep?", type: "input", inputMode: "decimal", placeholder: "e.g. 7.5" },
  { key: "sleepQuality", label: "How's your sleep quality?", type: "buttons", options: ["Excellent", "Good", "Average", "Poor"] },
  { key: "goal", label: "What's your main fitness goal?", type: "buttons", options: ["Maintain", "Lose Weight", "Gain Weight", "Build Muscle", "Improve Stamina"] }
];

// steps goal for gamified bar
const STEPS_GOAL = 10000;

export default function HealthCheckupPage() {
  const navigate = useNavigate();
  const containerRef = useRef(null);

  // ---- core fields (same as your original) ----
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");

  const [sysBP, setSysBP] = useState("");
  const [diaBP, setDiaBP] = useState("");
  const [heartRate, setHeartRate] = useState("");

  const [smoke, setSmoke] = useState("");
  const [alcohol, setAlcohol] = useState("");
  const [diet, setDiet] = useState("");
  const [screenTime, setScreenTime] = useState("");
  const [stress, setStress] = useState("");

  const [workType, setWorkType] = useState("");
  const [steps, setSteps] = useState("");
  const [exerciseMinutes, setExerciseMinutes] = useState("");

  const [sleepHours, setSleepHours] = useState("");
  const [sleepQuality, setSleepQuality] = useState("");
  const [water, setWater] = useState("");

  const [healthIssues, setHealthIssues] = useState([]);
  const [customHealthIssue, setCustomHealthIssue] = useState("");

  const [allergies, setAllergies] = useState([]);
  const [customAllergy, setCustomAllergy] = useState("");

  const [symptoms, setSymptoms] = useState("");
  const [medicines, setMedicines] = useState("");

  const [familyHistory, setFamilyHistory] = useState([]);

  const [goal, setGoal] = useState("");
  const [targetWeight, setTargetWeight] = useState("");

  // UI state
  const [currentStepIndex, setCurrentStepIndex] = useState(0); // 0..CONVERSATIONAL_STEPS.length (after that grouped)
  const [loadingSave, setLoadingSave] = useState(false);

  // Load draft from localStorage on mount (only assign where values exist)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("latestHealthAnswers");
      if (saved) {
        const obj = JSON.parse(saved);
        if (obj.name) setName(obj.name);
        if (obj.age) setAge(obj.age);
        if (obj.gender) setGender(obj.gender);
        if (obj.height) setHeight(obj.height);
        if (obj.weight) setWeight(obj.weight);
        if (obj.bodyFat) setBodyFat(obj.bodyFat);

        if (obj.sysBP) setSysBP(obj.sysBP);
        if (obj.diaBP) setDiaBP(obj.diaBP);
        if (obj.heartRate) setHeartRate(obj.heartRate);

        if (obj.smoke) setSmoke(obj.smoke);
        if (obj.alcohol) setAlcohol(obj.alcohol);
        if (obj.diet) setDiet(obj.diet);
        if (obj.screenTime) setScreenTime(obj.screenTime);
        if (obj.stress) setStress(obj.stress);

        if (obj.workType) setWorkType(obj.workType);
        if (obj.steps) setSteps(obj.steps);
        if (obj.exerciseMinutes) setExerciseMinutes(obj.exerciseMinutes);

        if (obj.sleepHours) setSleepHours(obj.sleepHours);
        if (obj.sleepQuality) setSleepQuality(obj.sleepQuality);
        if (obj.water) setWater(obj.water);

        if (obj.healthIssues) setHealthIssues(obj.healthIssues);
        if (obj.allergies) setAllergies(obj.allergies);

        if (obj.symptoms) setSymptoms(obj.symptoms);
        if (obj.medicines) setMedicines(obj.medicines);

        if (obj.familyHistory) setFamilyHistory(obj.familyHistory);
        if (obj.goal) setGoal(obj.goal);
        if (obj.targetWeight) setTargetWeight(obj.targetWeight);
      }
    } catch (e) {
      console.error("Failed to load draft:", e);
    }
  }, []);

  // Auto-save draft when any relevant field changes
  useEffect(() => {
    const payload = {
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
      symptoms,
      medicines,
      familyHistory,
      goal,
      targetWeight,
      savedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem("latestHealthAnswers", JSON.stringify(payload));
    } catch (e) {
      // ignore
    }
  }, [
    name, age, gender, height, weight, bodyFat,
    sysBP, diaBP, heartRate,
    smoke, alcohol, diet, screenTime, stress,
    workType, steps, exerciseMinutes,
    sleepHours, sleepQuality, water,
    healthIssues, allergies, symptoms, medicines,
    familyHistory, goal, targetWeight
  ]);

  // ---------- Calculations (same logic as your original) ----------
  const computeBMI = useMemo(() => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (h && w) {
      const m = h / 100;
      return (w / (m * m)).toFixed(1);
    }
    return "—";
  }, [height, weight]);

  const computeBMR = useMemo(() => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    const a = parseFloat(age);
    if (!(h && w && a && gender)) return "—";
    if (gender === "Male") {
      return Math.round(88.362 + 13.397 * w + 4.799 * h - 5.677 * a);
    } else {
      return Math.round(447.593 + 9.247 * w + 3.098 * h - 4.330 * a);
    }
  }, [height, weight, age, gender]);

  const computeIdealWeight = useMemo(() => {
    const h = parseFloat(height);
    if (!h) return "—";
    return (50 + 0.9 * (h - 152)).toFixed(1);
  }, [height]);

  const computeTDEE = useMemo(() => {
    const bmr = computeBMR;
    if (bmr === "—") return "—";
    const map = { Sedentary: 1.2, Moderate: 1.55, Active: 1.9 };
    if (!workType) return "—";
    return Math.round(bmr * (map[workType] || 1.2));
  }, [computeBMR, workType]);

  const computeBodyWater = useMemo(() => {
    const w = parseFloat(weight);
    if (!w) return "—";
    return (w * 0.6).toFixed(1);
  }, [weight]);

  const computeHeartRisk = useMemo(() => {
    if (!sysBP && !diaBP && !heartRate) return "—";
    const sbp = parseFloat(sysBP || 0);
    const dbp = parseFloat(diaBP || 0);
    const hr = parseFloat(heartRate || 0);
    if (sbp > 140 || dbp > 90 || hr > 100) return "High";
    if (sbp > 130 || dbp > 85 || hr > 90) return "Moderate";
    return "Low";
  }, [sysBP, diaBP, heartRate]);

  const computeSleepScore = useMemo(() => {
    if (!sleepHours && !sleepQuality) return "—";
    let score = 0;
    if (parseFloat(sleepHours || 0) >= 7) score += 50;
    if (sleepQuality === "Excellent") score += 40;
    if (sleepQuality === "Good") score += 30;
    if (sleepQuality === "Average") score += 20;
    return `${score}/100`;
  }, [sleepHours, sleepQuality]);

  // ---------- navigation / UI helpers ----------
  const conversationalCount = CONVERSATIONAL_STEPS.length;
  const totalProgressCount = conversationalCount + 6; // conversational + grouped sections (approx)
  const answeredConversational = useMemo(() => {
    return CONVERSATIONAL_STEPS.reduce((acc, s) => {
      const val = {
        name, age, gender, height, weight, sleepHours, sleepQuality, goal
      }[s.key];
      if (val != null && String(val).trim() !== "") return acc + 1;
      return acc;
    }, 0);
  }, [name, age, gender, height, weight, sleepHours, sleepQuality, goal]);

  const progressPct = Math.round((answeredConversational / conversationalCount) * 100);

  // steps gamified
  const userSteps = parseInt(steps || 0);
  const stepsPct = Math.min(100, Math.round((userSteps / STEPS_GOAL) * 100));
  const stepsBehind = Math.max(0, STEPS_GOAL - (userSteps || 0));

  // auto-advance logic for conversational inputs
  useEffect(() => {
    const current = CONVERSATIONAL_STEPS[currentStepIndex];
    if (!current) return;
    const key = current.key;
    const val = {
      name, age, gender, height, weight, sleepHours, sleepQuality, goal
    }[key];

    if (current.required && (!val || String(val).trim() === "")) return;

    // for input & buttons: advance when non-empty
    if (current.type === "input" || current.type === "buttons") {
      if (val != null && String(val).trim() !== "") {
        const t = setTimeout(() => {
          if (currentStepIndex < conversationalCount - 1) setCurrentStepIndex((i) => i + 1);
        }, 450);
        return () => clearTimeout(t);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, age, gender, height, weight, sleepHours, sleepQuality, goal, currentStepIndex]);

  const goNextConversational = () => {
    if (currentStepIndex < conversationalCount - 1) setCurrentStepIndex((i) => i + 1);
  };
  const goBackConversational = () => {
    if (currentStepIndex > 0) setCurrentStepIndex((i) => i - 1);
  };

  // toggle helpers for multi selections
  const toggleArray = (arr, setArr, value) => {
    if (arr.includes(value)) setArr(arr.filter((v) => v !== value));
    else setArr([...arr, value]);
  };

  // final submit (same Firebase logic)
  const handleSubmit = async (e) => {
    e.preventDefault();
    // require name
    if (!name || String(name).trim() === "") {
      alert("Please enter your full name (required) before submitting.");
      setCurrentStepIndex(0);
      return;
    }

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
      BMI: computeBMI,
      BMR: computeBMR,
      TDEE: computeTDEE,
      IdealWeight: computeIdealWeight,
      BodyWater: computeBodyWater,
      HeartRisk: computeHeartRisk,
      SleepScore: computeSleepScore,

      savedAt: new Date().toISOString(),
    };

    // persist locally
    try {
      localStorage.setItem("latestHealthAnswers", JSON.stringify(userAnswers));
    } catch (err) {
      console.warn("localStorage save failed:", err);
    }

    try {
      const user = auth.currentUser;
      if (user) {
        await setDoc(doc(db, "users", user.uid), { latestHealthCheck: userAnswers }, { merge: true });
        // save snapshot under reports with timestamp id
        const id = new Date().toISOString();
        await setDoc(doc(db, "users", user.uid, "reports", id), { answers: userAnswers, createdAt: new Date() }, { merge: true });
      }
    } catch (err) {
      console.error("Firestore error:", err);
      alert("Failed to save data — check console for details.");
    } finally {
      setLoadingSave(false);
      navigate("/health-report");
    }
  };

  // render helper for conversational step controls
  const renderConversationalField = (step) => {
    const key = step.key;
    const valueMap = {
      name, age, gender, height, weight, sleepHours, sleepQuality, goal
    };
    const value = valueMap[key];

    const commonClasses = "w-full px-4 py-3 border rounded bg-white text-black focus:outline-none";

    if (step.type === "input") {
      return (
        <input
          value={value || ""}
          onChange={(e) => {
            const v = e.target.value;
            switch (key) {
              case "name": setName(v); break;
              case "age": setAge(v); break;
              case "height": setHeight(v); break;
              case "weight": setWeight(v); break;
              case "sleepHours": setSleepHours(v); break;
              default: break;
            }
          }}
          placeholder={step.placeholder || ""}
          inputMode={step.inputMode || "text"}
          className={commonClasses}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              // only proceed if non-empty (when required)
              if (step.required && (!value || String(value).trim() === "")) return;
              goNextConversational();
            }
          }}
        />
      );
    }

    if (step.type === "buttons") {
      return (
        <div className="grid grid-cols-2 gap-3">
          {step.options.map((opt) => {
            const selected = String(value) === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  switch (key) {
                    case "gender": setGender(opt); break;
                    case "sleepQuality": setSleepQuality(opt); break;
                    case "goal": setGoal(opt); break;
                    default: break;
                  }
                  // auto-advance handled by effect
                }}
                className={`px-4 py-3 rounded-lg border text-black ${selected ? "bg-indigo-600 text-white" : "bg-white"}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      );
    }

    return null;
  };

  // grouped sections (rendered as cards after conversational steps)
  const GroupedSections = () => (
    <>
      <Card title="Vitals">
        <div className="grid md:grid-cols-3 gap-4">
          <SmallField label="Systolic BP (mmHg)">
            <input className="w-full px-3 py-2 border rounded text-black" value={sysBP} onChange={(e) => setSysBP(e.target.value)} />
          </SmallField>
          <SmallField label="Diastolic BP (mmHg)">
            <input className="w-full px-3 py-2 border rounded text-black" value={diaBP} onChange={(e) => setDiaBP(e.target.value)} />
          </SmallField>
          <SmallField label="Resting Heart Rate (bpm)">
            <input className="w-full px-3 py-2 border rounded text-black" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} />
          </SmallField>
        </div>
        <div className="mt-3 p-3 bg-gray-50 rounded border text-black text-sm">
          Heart Health Risk: <strong>{computeHeartRisk}</strong>
        </div>
      </Card>

      <Card title="Lifestyle">
        <div className="grid md:grid-cols-2 gap-4">
          <SmallField label="Smoking">
            <select className="w-full px-3 py-2 border rounded text-black" value={smoke} onChange={(e) => setSmoke(e.target.value)}>
              <option value="">Select...</option>
              <option>No</option>
              <option>Occasionally</option>
              <option>Regularly</option>
            </select>
          </SmallField>
          <SmallField label="Alcohol">
            <select className="w-full px-3 py-2 border rounded text-black" value={alcohol} onChange={(e) => setAlcohol(e.target.value)}>
              <option value="">Select...</option>
              <option>No</option>
              <option>Occasional</option>
              <option>Weekly</option>
            </select>
          </SmallField>
          <SmallField label="Diet">
            <select className="w-full px-3 py-2 border rounded text-black" value={diet} onChange={(e) => setDiet(e.target.value)}>
              <option value="">Select...</option>
              <option>Balanced</option>
              <option>Vegetarian</option>
              <option>Vegan</option>
              <option>High Protein</option>
              <option>Low Carb</option>
            </select>
          </SmallField>

          <SmallField label="Stress">
            <select className="w-full px-3 py-2 border rounded text-black" value={stress} onChange={(e) => setStress(e.target.value)}>
              <option value="">Select...</option>
              <option>Low</option>
              <option>Moderate</option>
              <option>High</option>
            </select>
          </SmallField>

          <SmallField label="Screen Time (hrs/day)">
            <input className="w-full px-3 py-2 border rounded text-black" value={screenTime} onChange={(e) => setScreenTime(e.target.value)} />
          </SmallField>
        </div>
      </Card>

      <Card title="Activity">
        <div className="grid md:grid-cols-2 gap-4">
          <SmallField label="Work Type">
            <select className="w-full px-3 py-2 border rounded text-black" value={workType} onChange={(e) => setWorkType(e.target.value)}>
              <option value="">Select...</option>
              <option>Sedentary</option>
              <option>Moderate</option>
              <option>Active</option>
            </select>
          </SmallField>

          <SmallField label="Daily Steps">
            <input className="w-full px-3 py-2 border rounded text-black" value={steps} onChange={(e) => setSteps(e.target.value)} />
          </SmallField>

          <SmallField label="Exercise (minutes/day)">
            <input className="w-full px-3 py-2 border rounded text-black" value={exerciseMinutes} onChange={(e) => setExerciseMinutes(e.target.value)} />
          </SmallField>
        </div>

        <div className="mt-3 p-3 bg-gray-50 rounded border text-black text-sm">
          Estimated TDEE: <strong>{computeTDEE}</strong> kcal/day
        </div>
      </Card>

      <Card title="Health Issues">
        <div className="flex flex-wrap gap-2 mb-2">
          {["Diabetes", "Hypertension", "Asthma", "Heart Disease", "Thyroid", "Obesity"].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => toggleArray(healthIssues, setHealthIssues, opt)}
              className={`px-3 py-1 border rounded ${healthIssues.includes(opt) ? "bg-indigo-600 text-white" : "bg-gray-50 text-black"}`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="flex gap-2 mt-2">
          <input className="flex-1 px-3 py-2 border rounded text-black" placeholder="Add custom issue" value={customHealthIssue} onChange={(e) => setCustomHealthIssue(e.target.value)} />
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

      <Card title="Allergies">
        <div className="flex flex-wrap gap-2">
          {["Dust", "Pollen", "Food", "Skin", "Medicine"].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => toggleArray(allergies, setAllergies, opt)}
              className={`px-3 py-1 border rounded ${allergies.includes(opt) ? "bg-indigo-600 text-white" : "bg-gray-50 text-black"}`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="flex gap-2 mt-2">
          <input className="flex-1 px-3 py-2 border rounded text-black" placeholder="Add custom allergy" value={customAllergy} onChange={(e) => setCustomAllergy(e.target.value)} />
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

      <Card title="Family History">
        <div className="flex flex-wrap gap-2">
          {["Diabetes", "Heart Disease", "Hypertension", "Asthma", "Cancer"].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => toggleArray(familyHistory, setFamilyHistory, opt)}
              className={`px-3 py-1 border rounded ${familyHistory.includes(opt) ? "bg-indigo-600 text-white" : "bg-gray-50 text-black"}`}
            >
              {opt}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Symptoms & Medicines">
        <SmallField label="Symptoms">
          <textarea className="w-full px-3 py-2 border rounded text-black" rows={3} value={symptoms} onChange={(e) => setSymptoms(e.target.value)} />
        </SmallField>

        <SmallField label="Current medicines">
          <input className="w-full px-3 py-2 border rounded text-black" value={medicines} onChange={(e) => setMedicines(e.target.value)} />
        </SmallField>
      </Card>

      <Card title="Goals">
        <SmallField label="Target weight (kg)">
          <input className="w-full px-3 py-2 border rounded text-black" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} />
        </SmallField>
      </Card>
    </>
  );

  // Main UI
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-4 text-black">Comprehensive Health Checkup</h1>

        {/* Header progress & steps */}
        <div className="mb-4 bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-black font-semibold">Progress</div>
              <div className="text-xs text-black/80">Answer the quick questions — we'll handle the math.</div>
            </div>

            <div className="text-right">
              <div className="text-sm text-black font-medium">Steps goal</div>
              <div className="text-xs text-black/80">{(steps || "0")}/{STEPS_GOAL} steps</div>
            </div>
          </div>

          <div className="mt-3">
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div className="h-2 bg-indigo-600" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div className="h-2 bg-green-600" style={{ width: `${stepsPct}%` }} />
            </div>
            <div className="mt-2 text-xs text-black">You're {stepsBehind} steps behind the {STEPS_GOAL} goal — keep it up! 💪</div>
          </div>
        </div>

        {/* Conversational card */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6 border border-gray-200">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">U</div>
            <div>
              <div className="text-black font-bold">Yo! I'm your health buddy 😎</div>
              <div className="text-sm text-black/80">Let's do a quick check — simple & fun.</div>
            </div>
          </div>

          {/* conversational content area */}
          <div className="min-h-[180px]">
            {/* step header */}
            <div className="mb-3">
              <div className="text-sm text-black/80">Question {currentStepIndex + 1} of {conversationalCount}</div>
              <div className="text-lg text-black font-semibold mt-1">{CONVERSATIONAL_STEPS[currentStepIndex].label}</div>
            </div>

            {/* field */}
            <div className="mb-4">{renderConversationalField(CONVERSATIONAL_STEPS[currentStepIndex])}</div>

            {/* computed hints */}
            <div className="text-sm text-black/80">
              {CONVERSATIONAL_STEPS[currentStepIndex].key === "weight" && height && (
                <div>Estimated BMI: <strong className="text-black">{computeBMI}</strong></div>
              )}
              {CONVERSATIONAL_STEPS[currentStepIndex].key === "sleepHours" && (
                <div>Sleep score preview: <strong className="text-black">{computeSleepScore}</strong></div>
              )}
            </div>

            {/* nav buttons */}
            <div className="mt-6 flex items-center justify-between">
              <div>
                {currentStepIndex > 0 && (
                  <button type="button" onClick={() => setCurrentStepIndex((i) => i - 1)} className="px-4 py-2 rounded border text-black mr-2">
                    Back
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {currentStepIndex < conversationalCount - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      // if required and empty, block
                      const step = CONVERSATIONAL_STEPS[currentStepIndex];
                      const key = step.key;
                      const val = { name, age, gender, height, weight, sleepHours, sleepQuality, goal }[key];
                      if (step.required && (!val || String(val).trim() === "")) {
                        alert("Please answer the required question.");
                        return;
                      }
                      setCurrentStepIndex((i) => Math.min(conversationalCount - 1, i + 1));
                    }}
                    className="px-5 py-2 rounded bg-indigo-600 text-white"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      // jump to grouped section (scroll to grouped area)
                      // set some marker to show grouped
                      setCurrentStepIndex(conversationalCount); // indicator to show grouped content below
                      // scroll grouped into view
                      setTimeout(() => {
                        const el = document.querySelector("#grouped-start");
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                      }, 120);
                    }}
                    className="px-5 py-2 rounded bg-indigo-600 text-white"
                  >
                    Continue to details
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Render grouped sections if user progressed past conversational steps */}
        <div id="grouped-start">
          <GroupedSections />
        </div>

        {/* Summary + submit */}
        <div className="bg-white rounded-xl shadow p-6 border border-gray-200 mt-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-black">Quick Summary</h3>
              <p className="text-sm text-black/80 mt-2">
                BMI: <strong className="text-black">{computeBMI}</strong> &nbsp;|&nbsp;
                BMR: <strong className="text-black">{computeBMR}</strong> &nbsp;|&nbsp;
                TDEE: <strong className="text-black">{computeTDEE}</strong>
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                onClick={handleSubmit}
                disabled={loadingSave}
                className="bg-indigo-600 text-white px-6 py-2 rounded shadow"
              >
                {loadingSave ? "Saving..." : "Generate Detailed Report"}
              </button>

              <button
                onClick={() => {
                  // allow quick save only (no redirect)
                  try {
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
                      BMI: computeBMI,
                      BMR: computeBMR,
                      TDEE: computeTDEE,
                      IdealWeight: computeIdealWeight,
                      BodyWater: computeBodyWater,
                      HeartRisk: computeHeartRisk,
                      SleepScore: computeSleepScore,
                      savedAt: new Date().toISOString()
                    };
                    localStorage.setItem("latestHealthAnswers", JSON.stringify(userAnswers));
                    alert("Draft saved locally.");
                  } catch (err) {
                    console.error(err);
                    alert("Failed to save draft.");
                  }
                }}
                className="px-4 py-2 rounded border text-black"
              >
                Save draft
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
