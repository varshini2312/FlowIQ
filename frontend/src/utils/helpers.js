export const fmt   = (n)         => `₹${Number(n).toLocaleString("en-IN")}`;
export const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
export const rand  = (min, max)  => Math.floor(Math.random() * (max - min + 1)) + min; // kept for UI only

export function decisionLabel(score) {
  if (score >= 80) return { text: "Excellent",         type: "excellent" };
  if (score >= 65) return { text: "Good",              type: "good"      };
  if (score >= 45) return { text: "Moderate",          type: "moderate"  };
  return             { text: "Needs Improvement", type: "needs"     };
}

export function overallScore(scores) {
  const vals = Object.values(scores || {});
  if (!vals.length) return 0;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export const SCORE_NAMES = {
  commute:         "Commute Score",
  costEfficiency:  "Cost Efficiency",
  lifestyle:       "Lifestyle",
  growthPotential: "Growth Potential",
  stressImpact:    "Stress Impact",
  livingStability: "Living Stability",
  safety:          "Safety",
  productivity:    "Productivity",
};

// ── backend URL ───────────────────────────────────────────
const API = "http://localhost:3001";

// ── called from modules — uses NVIDIA Llama 3.3 70B ──────
export async function analyzeModule(type, location, extra, aqi) {
  const res = await fetch(API + "/api/analyze", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ type, location, extra: extra || {}, aqi: aqi || null }),
  });

  if (!res.ok) throw new Error("Backend returned status " + res.status);

  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
}

// ── kept so old Dashboard/Header still work ───────────────
export function generateScores(location) {
  // this is now only a fallback — real scores come from NVIDIA via backend
  let seed = 0;
  const name = location.toLowerCase();
  for (let i = 0; i < name.length; i++) seed = (seed * 31 + name.charCodeAt(i)) % 1000;
  const b = (seed % 25) + 55;
  return {
    commute:         clamp(b + ((seed * 7)  % 20) - 10, 40, 92),
    costEfficiency:  clamp(b + ((seed * 11) % 20) - 10, 40, 92),
    lifestyle:       clamp(b + ((seed * 13) % 20) - 10, 40, 92),
    growthPotential: clamp(b + ((seed * 17) % 20) - 10, 40, 92),
    stressImpact:    clamp(b + ((seed * 19) % 20) - 10, 40, 92),
    livingStability: clamp(b + ((seed * 23) % 20) - 10, 40, 92),
    safety:          clamp(b + ((seed * 29) % 20) - 10, 40, 92),
    productivity:    clamp(b + ((seed * 31) % 20) - 10, 40, 92),
  };
}