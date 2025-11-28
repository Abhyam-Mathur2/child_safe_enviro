const OPENWEATHER_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const PERPLEXITY_API_KEY = import.meta.env.VITE_PERPLEXITY_API_KEY;
export async function fetchWeatherAndAqi(lat, lon) {
  if (!OPENWEATHER_KEY) {
    throw new Error("Missing VITE_OPENWEATHER_API_KEY in env");
  }
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_KEY}`;
  const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_KEY}`;
  const [weatherRes, aqiRes] = await Promise.all([
    fetch(weatherUrl),
    fetch(aqiUrl),
  ]);
  if (!weatherRes.ok) throw new Error("Weather API failed");
  if (!aqiRes.ok) throw new Error("AQI API failed");
  const weather = await weatherRes.json();
  const aqi = await aqiRes.json();
  return { weather, aqi };
}
export async function generateReport(payload) {
  if (!PERPLEXITY_API_KEY) {
    throw new Error("Missing VITE_PERPLEXITY_API_KEY in env");
  }
  const { userAnswers, weather, aqi, city } = payload;
const prompt = `
Generate a professional medical-grade personalized health report using the user's health profile and environmental data. Do not include asterisks, markdown formatting, or meta explanations. Start directly with the report. Use the following structure:

1. Overall Health Summary
2. Cardiovascular Assessment
3. Respiratory Assessment
4. Lifestyle Evaluation (sleep, hydration, mobility)
5. Impact of Local Weather and Air Pollution
6. Condition Specific Medical Advice
7. Daily Personalized Recommendations
8. Seven Day Action Plan
9. Warning Signs and When to Seek Medical Help

Use clinical reasoning and reference all numeric values from the user and environment data provided below.

------------------------------
USER HEALTH PROFILE
------------------------------
Name: ${userAnswers.name || "User"}
Age: ${userAnswers.age}
Gender: ${userAnswers.gender}
Height: ${userAnswers.height} cm
Weight: ${userAnswers.weight} kg
BMI: ${userAnswers.bmi}
Daily Steps: ${userAnswers.steps}
Sleep Hours: ${userAnswers.sleepHours}
Water Intake: ${userAnswers.water} L
Work Type: ${userAnswers.workType}
Goal: ${userAnswers.goal}
Existing Health Issues: ${userAnswers.healthIssues.join(", ") || "None"}
Allergies: ${userAnswers.allergies.join(", ") || "None"}
Current Medicines: ${userAnswers.medicines || "None"}
Symptoms Today: ${userAnswers.symptoms || "None"}

------------------------------
ENVIRONMENT
------------------------------
City: ${city}
Temperature: ${weather?.main?.temp || "N/A"}°C
Humidity: ${weather?.main?.humidity || "N/A"}%
Condition: ${weather?.weather?.[0]?.description || "N/A"}

Air Quality:
AQI: ${aqi?.list?.[0]?.main?.aqi || "N/A"}
PM2.5: ${aqi?.list?.[0]?.components?.pm2_5 || "N/A"}
PM10: ${aqi?.list?.[0]?.components?.pm10 || "N/A"}
CO: ${aqi?.list?.[0]?.components?.co || "N/A"}
NO2: ${aqi?.list?.[0]?.components?.no2 || "N/A"}
O3: ${aqi?.list?.[0]?.components?.o3 || "N/A"}

Generate the final structured report now and at the start mention 
------------------------------
USER HEALTH PROFILE
------------------------------
Name: ${userAnswers.name || "User"}
Age: ${userAnswers.age}
Gender: ${userAnswers.gender}
Height: ${userAnswers.height} cm
Weight: ${userAnswers.weight} kg
BMI: ${userAnswers.bmi}.
all this data first so it looks like a Dr report
`;



  const response = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${PERPLEXITY_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "sonar-reasoning",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`AI Request failed: ${response.status}`);
  }

  const data = await response.json();

  const message =
    data?.choices?.[0]?.message?.content ||
    data?.choices?.[0]?.delta?.content ||
    "";

  if (!message) throw new Error("AI returned an empty response");

  return message;
}
