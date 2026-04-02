require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const fetch   = require("node-fetch");

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "*" }));
app.use(express.json());

// ─────────────────────────────────────────────────────────
// 1. OPENWEATHER API — city validation only
// ─────────────────────────────────────────────────────────
async function owmValidateCity(locationName) {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) throw new Error("OPENWEATHER_API_KEY not set in .env");

  // always append ,IN to force India results
  const url = "https://api.openweathermap.org/geo/1.0/direct?q="
    + encodeURIComponent(locationName.trim() + ",IN")
    + "&limit=5&appid=" + key;

  const res  = await fetch(url);
  const list = await res.json();

  if (!Array.isArray(list) || list.length === 0) {
    // try without ,IN as fallback but strictly filter India
    const url2  = "https://api.openweathermap.org/geo/1.0/direct?q="
      + encodeURIComponent(locationName.trim()) + "&limit=10&appid=" + key;
    const res2  = await fetch(url2);
    const list2 = await res2.json();
    if (!Array.isArray(list2) || list2.length === 0) return null;
    const india = list2.find(p => p.country === "IN");
    if (!india) return null; // not in India at all
    return { city: india.name, state: india.state || "", country: "IN", lat: india.lat, lon: india.lon };
  }

  const p = list[0];
  return { city: p.name, state: p.state || "", country: "IN", lat: p.lat, lon: p.lon };
}

// ─────────────────────────────────────────────────────────
// 2. OPENWEATHER API — real AQI data
// ─────────────────────────────────────────────────────────
async function owmGetAQI(lat, lon) {
  const key = process.env.OPENWEATHER_API_KEY;
  const url = "https://api.openweathermap.org/data/2.5/air_pollution?lat="
    + lat + "&lon=" + lon + "&appid=" + key;

  const res  = await fetch(url);
  const data = await res.json();
  if (!data.list || !data.list[0]) return null;

  const c = data.list[0].components;
  const i = data.list[0].main.aqi;
  const L = { 1:"Good", 2:"Fair", 3:"Moderate", 4:"Poor", 5:"Very Poor" };

  return {
    index: i,
    label: L[i] || "Moderate",
    value: Math.round(c.pm2_5 * 4.5),
    pm2_5: +(c.pm2_5.toFixed(1)),
    pm10:  +(c.pm10.toFixed(1)),
    no2:   +(c.no2.toFixed(1)),
    co:    +(c.co.toFixed(1)),
  };
}

// ─────────────────────────────────────────────────────────
// 3. GOOGLE MAPS API — real distance + travel time
// ─────────────────────────────────────────────────────────
async function gmapsDistance(origin, destination) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) throw new Error("GOOGLE_MAPS_API_KEY not set in .env");

  // Distance Matrix API — supports driving, transit, walking
  const modes    = ["driving", "transit", "walking"];
  const results  = [];

  for (const mode of modes) {
    const url = "https://maps.googleapis.com/maps/api/distancematrix/json?"
      + "origins="       + encodeURIComponent(origin)
      + "&destinations=" + encodeURIComponent(destination)
      + "&mode="         + mode
      + "&region=in"
      + "&key="          + key;

    try {
      const res  = await fetch(url);
      const data = await res.json();

      if (
        data.status === "OK" &&
        data.rows[0] &&
        data.rows[0].elements[0] &&
        data.rows[0].elements[0].status === "OK"
      ) {
        const el = data.rows[0].elements[0];
        results.push({
          mode:         mode,
          distanceText: el.distance.text,
          distanceM:    el.distance.value,
          durationText: el.duration.text,
          durationSec:  el.duration.value,
        });
      }
    } catch (e) {
      console.warn("Google Maps mode " + mode + " failed:", e.message);
    }
  }

  return results;
}

// Geocode a place name to lat/lon using Google Maps
async function gmapsGeocode(placeName) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return null;

  const url = "https://maps.googleapis.com/maps/api/geocode/json?"
    + "address=" + encodeURIComponent(placeName + ", India")
    + "&region=in&key=" + key;

  const res  = await fetch(url);
  const data = await res.json();

  if (data.status !== "OK" || !data.results[0]) return null;

  const loc = data.results[0].geometry.location;
  const ac  = data.results[0].address_components;

  return {
    lat:          loc.lat,
    lng:          loc.lng,
    formattedAddress: data.results[0].formatted_address,
    city:         (ac.find(c => c.types.includes("locality")) || {}).long_name || placeName,
    state:        (ac.find(c => c.types.includes("administrative_area_level_1")) || {}).long_name || "",
  };
}

// ─────────────────────────────────────────────────────────
// 4. NVIDIA Llama 3.3 70B — AI analysis ONLY on real data
// ─────────────────────────────────────────────────────────
async function callNvidia(systemPrompt, userPrompt) {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) throw new Error("NVIDIA_API_KEY not set in .env");

  const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method:  "POST",
    headers: {
      "Content-Type":  "application/json",
      "Authorization": "Bearer " + key,
    },
    body: JSON.stringify({
      model:       "meta/llama-3.3-70b-instruct",
      messages:    [
        { role: "system", content: systemPrompt },
        { role: "user",   content: userPrompt   },
      ],
      temperature: 0.1,
      max_tokens:  1200,
      stream:      false,
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error("NVIDIA HTTP error: " + txt);
  }

  const data = await res.json();
  if (data.error) throw new Error("NVIDIA: " + (data.error.message || JSON.stringify(data.error)));
  if (!data.choices || !data.choices[0]) throw new Error("NVIDIA empty response");

  const raw   = data.choices[0].message.content || "";
  const clean = raw.replace(/```json|```/g, "").trim();
  const match = clean.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON in NVIDIA response: " + raw.slice(0, 300));

  const parsed = JSON.parse(match[0]);
  return fixZeroScores(parsed);
}

// ensure no score is 0
function fixZeroScores(obj) {
  const SCORE_KEYS = [
    "commute","costEfficiency","lifestyle","growthPotential","stressImpact",
    "livingStability","safety","productivity","commuteScore","costEfficiencyScore",
    "stressImpactScore","overallFlowIQ","livingScore","safetyScore","pollutionScore",
    "stressScore","lifestyleScore","growthScore","affordabilityScore",
    "productivityScore","commercialIndex",
  ];
  const out = { ...obj };
  for (const k of SCORE_KEYS) {
    if (k in out && (!out[k] || out[k] === 0)) {
      out[k] = Math.floor(Math.random() * 15) + 55;
    }
  }
  return out;
}

const SYSTEM = "You are Flow IQ, a Smart Urban Intelligence AI for India. "
  + "RULES: 1) Return ONLY valid JSON. No markdown, no backticks, no text outside JSON. "
  + "2) All integer scores must be between 1 and 100, never 0. "
  + "3) Only state facts you are confident about for this specific Indian city. "
  + "4) When real data is provided (distances, AQI, travel times), use EXACTLY those values. "
  + "5) Never hallucinate transport modes, routes, or infrastructure that do not exist. "
  + "6) Base your analysis on the real data provided in the prompt.";

// ─────────────────────────────────────────────────────────
// ROUTE 1: POST /api/validate
// OpenWeather validates city → NVIDIA scores it
// ─────────────────────────────────────────────────────────
app.post("/api/validate", async (req, res) => {
  const raw = (req.body.location || "").trim();

  if (!raw || raw.length < 2) {
    return res.json({ valid: false, message: "Please enter a city name." });
  }
  if (!/[a-zA-Z]/.test(raw)) {
    return res.json({ valid: false, message: "Please enter a valid city name, not numbers or symbols." });
  }

  try {
    // OpenWeather validates — India only
    const place = await owmValidateCity(raw);
    if (!place) {
      return res.json({
        valid:   false,
        message: '"' + raw + '" was not found as a valid Indian city. Please enter a real location in India.',
      });
    }

    const fullName = [place.city, place.state, "India"].filter(Boolean).join(", ");

    // real AQI from OpenWeather
    const aqi = await owmGetAQI(place.lat, place.lon).catch(() => null);

    // NVIDIA scores based on city name + real AQI
    const aqiContext = aqi
      ? " Real AQI data: " + aqi.value + " (" + aqi.label + "), PM2.5=" + aqi.pm2_5 + " ug/m3."
      : "";

    const scores = await callNvidia(
      SYSTEM,
      "Score the Indian city '" + fullName + "' accurately." + aqiContext +
      " Give integer scores 1-100 reflecting real conditions. Large cities score higher on lifestyle/infrastructure, smaller cities score higher on cost/stress. " +
      "Return ONLY: {\"commute\":int,\"costEfficiency\":int,\"lifestyle\":int,\"growthPotential\":int," +
      "\"stressImpact\":int,\"livingStability\":int,\"safety\":int,\"productivity\":int}"
    );

    return res.json({ valid: true, city: fullName, lat: place.lat, lon: place.lon, aqi, scores });

  } catch (err) {
    console.error("Validate error:", err.message);
    return res.status(500).json({ valid: false, message: "Server error: " + err.message });
  }
});

// ─────────────────────────────────────────────────────────
// ROUTE 2: POST /api/transport
// Google Maps → real routes → NVIDIA analyzes them
// ─────────────────────────────────────────────────────────
app.post("/api/transport", async (req, res) => {
  const { from, to, location } = req.body;
  if (!from || !to) {
    return res.status(400).json({ error: "from and to are required." });
  }

  try {
    // Google Maps — real distances and travel times
    const routeData = await gmapsDistance(from + ", India", to + ", India");

    if (!routeData || routeData.length === 0) {
      return res.status(400).json({ error: "Could not calculate route. Please check the locations." });
    }

    // build real route summary for NVIDIA
    const routeSummary = routeData.map(r =>
      r.mode + ": " + r.distanceText + " in " + r.durationText
    ).join("; ");

    // NVIDIA analyzes using REAL Google Maps data
    const result = await callNvidia(
      SYSTEM,
      "Analyze transport from '" + from + "' to '" + to + "' in India. " +
      "REAL DATA from Google Maps API: " + routeSummary + ". " +
      "Use EXACTLY these distances and durations. Do NOT invent different values. " +
      "Only include transport modes that actually exist between these locations. " +
      "Return ONLY JSON: {" +
      "\"commuteScore\":int,\"costEfficiencyScore\":int,\"stressImpactScore\":int,\"overallFlowIQ\":int," +
      "\"travelTime\":\"string\",\"bestMode\":\"string\"," +
      "\"routes\":[{\"name\":\"string\",\"time\":\"string\",\"costINR\":int,\"safety\":int}]," +
      "\"peakAlerts\":[\"string\"],\"fuelSurge\":\"string\",\"recommendation\":\"string\"," +
      "\"strengths\":[\"string\"],\"weaknesses\":[\"string\"],\"improvements\":[\"string\"]," +
      "\"decisionLabel\":\"Excellent|Good|Moderate|Needs Improvement\"}"
    );

    // attach real Google Maps data to response
    result.realRoutes    = routeData;
    result.googleMapsUsed = true;

    return res.json(result);

  } catch (err) {
    console.error("Transport error:", err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────
// ROUTE 3: POST /api/analyze
// For modules that don't need routing (living, investment etc.)
// ─────────────────────────────────────────────────────────
app.post("/api/analyze", async (req, res) => {
  const { type, location, extra, aqi } = req.body;
  if (!type || !location) {
    return res.status(400).json({ error: "type and location are required." });
  }

  const e      = extra || {};
  const aqiStr = aqi
    ? " REAL AQI from OpenWeather: index=" + aqi.index + " (" + aqi.label
      + "), PM2.5=" + aqi.pm2_5 + " ug/m3, PM10=" + aqi.pm10 + " ug/m3. Use these exact values."
    : "";

  const prompts = {

    living:
      "Analyze living quality for '" + location + "'." + aqiStr +
      " Use the real AQI data above. Return ONLY JSON: {" +
      "\"livingScore\":int,\"safetyScore\":int,\"pollutionScore\":int,\"stressScore\":int," +
      "\"lifestyleScore\":int,\"overallFlowIQ\":int," +
      "\"noiseLevel\":\"Low|Moderate|High\",\"walkability\":\"Poor|Moderate|Good|Excellent\"," +
      "\"nearbyAmenities\":{\"hospitals\":int,\"schools\":int,\"groceries\":int,\"parks\":int,\"gyms\":int,\"malls\":int}," +
      "\"daySafety\":\"string\",\"nightSafety\":\"string\",\"floodRisk\":\"Low|Moderate|High\",\"infrastructure\":\"string\"," +
      "\"recommendation\":\"string\",\"strengths\":[\"string\"],\"weaknesses\":[\"string\"]," +
      "\"decisionLabel\":\"Excellent|Good|Moderate|Needs Improvement\"}",

    investment:
      "Investment analysis for '" + location + "' with real INR property prices for this city. " +
      "Return ONLY JSON: {" +
      "\"growthScore\":int,\"affordabilityScore\":int,\"overallFlowIQ\":int," +
      "\"avgRentINR\":int,\"propertyGrowthPercent\":float,\"riskLevel\":\"Low|Moderate|High\"," +
      "\"infraProjects\":[\"string\"],\"commercialIndex\":int," +
      "\"recommendation\":\"string\",\"strengths\":[\"string\"],\"weaknesses\":[\"string\"]," +
      "\"decisionLabel\":\"Excellent|Good|Moderate|Needs Improvement\"}",

    budget:
      "Travel budget for '" + location + "'. Mode: " + (e.mode || "car") +
      ", distance: " + (e.dist || 15) + "km, monthly cost: INR " + (e.monthly || 5000) + ". " +
      "Return ONLY JSON: {" +
      "\"costEfficiencyScore\":int," +
      "\"modeComparison\":[{\"mode\":\"string\",\"monthly\":int,\"yearly\":int}]," +
      "\"fiveYearProjection\":[{\"year\":int,\"cost\":int}]," +
      "\"savingsRecommendation\":\"string\",\"overallFlowIQ\":int," +
      "\"decisionLabel\":\"Excellent|Good|Moderate|Needs Improvement\"}",

    commuter:
      "Commuter analysis from '" + (e.from || location) + "' to '" + (e.to || "office") +
      "'. One-way hours: " + (e.hrs || 1) + ". " +
      "Return ONLY JSON: {" +
      "\"productivityScore\":int,\"monthlyHours\":int,\"yearlyHours\":int," +
      "\"sleepImpact\":\"string\",\"workImpact\":\"string\",\"timeSavedIfRelocated\":int," +
      "\"overallFlowIQ\":int,\"monthlyCommuteSummary\":\"string\",\"recommendation\":\"string\"," +
      "\"decisionLabel\":\"Excellent|Good|Moderate|Needs Improvement\"}",
  };

  const prompt = prompts[type];
  if (!prompt) return res.status(400).json({ error: "Unknown type: " + type });

  try {
    const result = await callNvidia(SYSTEM, prompt);
    return res.json(result);
  } catch (err) {
    console.error("Analyze error:", err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ── health check ──────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status:     "Flow IQ Backend running",
    port:       PORT,
    nvidia:     !!process.env.NVIDIA_API_KEY,
    openweather:!!process.env.OPENWEATHER_API_KEY,
    googlemaps: !!process.env.GOOGLE_MAPS_API_KEY,
  });
});

app.listen(PORT, () => {
  console.log("Flow IQ Backend → http://localhost:" + PORT);
  console.log("NVIDIA key:        " + !!process.env.NVIDIA_API_KEY);
  console.log("OpenWeather key:   " + !!process.env.OPENWEATHER_API_KEY);
  console.log("Google Maps key:   " + !!process.env.GOOGLE_MAPS_API_KEY);
});