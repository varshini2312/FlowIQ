import { useState } from "react";
import { Card, SectionTitle, Button, ProgressBar } from "../components/UI";
import FinalOutput from "../components/FinalOutput";
import { analyzeModule } from "../utils/helpers";

export default function LivingAnalysis({ location, scores, aqiData }) {
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState("");

  const analyze = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await analyzeModule("living", location, {}, aqiData);
      setResult(data);
    } catch (e) {
      setError("Analysis failed: " + e.message);
    }
    setLoading(false);
  };

  // Use real AQI from OpenWeatherMap if available
  const aqiValue = aqiData ? aqiData.value : (result ? result.pollutionScore * 2 : null);
  const aqiLabel = aqiData ? aqiData.label : "";
  const aqiColor = aqiData
    ? (aqiData.index <= 2 ? "#1D9E75" : aqiData.index <= 3 ? "#EF9F27" : "#E24B4A")
    : "#EF9F27";

  return (
    <div>
      <SectionTitle icon="🏙️">Living Analysis</SectionTitle>

      <Card>
        <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 14 }}>
          Get real living quality data for <strong>{location}</strong> powered by Gemini AI
          {aqiData && <span style={{ color: "#1D9E75" }}> + real AQI from OpenWeatherMap</span>}
        </div>
        {error && (
          <div style={{ background: "#FCEBEB", color: "#791F1F", borderRadius: 8,
            padding: "8px 12px", fontSize: 13, marginBottom: 10 }}>
            {error}
          </div>
        )}
        <Button onClick={analyze} style={{ opacity: loading ? 0.7 : 1 }}>
          {loading ? "Analyzing with Gemini AI…" : "Analyze Living Quality"}
        </Button>
      </Card>

      {/* Real AQI Card — shows immediately if OpenWeatherMap data available */}
      {aqiData && (
        <Card>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6 }}>
            Air Quality Index
            <span style={{ fontSize: 11, color: "#1D9E75", marginLeft: 8 }}>
              ✓ Real-time from OpenWeatherMap
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(100px,1fr))", gap: 16, marginTop: 12 }}>
            {[
              { label: "AQI",         value: aqiValue,         unit: "",      color: aqiColor   },
              { label: "Level",        value: aqiLabel,         unit: "",      color: aqiColor   },
              { label: "PM2.5",        value: aqiData.pm2_5,    unit: " µg",   color: "#EF9F27"  },
              { label: "PM10",         value: aqiData.pm10,     unit: " µg",   color: "#EF9F27"  },
            ].map(m => (
              <div key={m.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: m.color }}>{m.value}{m.unit}</div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{m.label}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {result && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12, marginBottom: 14 }}>
            {[
              { label: "Living Score",    val: result.livingScore    },
              { label: "Safety Score",    val: result.safetyScore    },
              { label: "Lifestyle Score", val: result.lifestyleScore },
              { label: "Stress Score",    val: result.stressScore    },
            ].map(s => (
              <Card key={s.label} style={{ margin: 0, textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 700,
                  color: s.val >= 70 ? "#1D9E75" : s.val >= 50 ? "#EF9F27" : "#E24B4A" }}>
                  {s.val}
                </div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 4 }}>{s.label}</div>
              </Card>
            ))}
          </div>

          {result.nearbyAmenities && (
            <Card>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Nearby Amenities</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10 }}>
                {Object.entries(result.nearbyAmenities).map(([k, v]) => (
                  <div key={k} style={{ background: "var(--color-background-primary)",
                    borderRadius: 8, padding: "10px 14px", textAlign: "center" }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#1D9E75" }}>{v}</div>
                    <div style={{ fontSize: 12, color: "var(--color-text-secondary)",
                      textTransform: "capitalize", marginTop: 2 }}>{k}</div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Safety Analysis</div>
            {[
              { label: "Day Safety",    val: result.safetyScore,                      icon: "☀️" },
              { label: "Night Safety",  val: Math.max(result.safetyScore - 15, 30),   icon: "🌙" },
            ].map(s => (
              <div key={s.label} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span>{s.icon} {s.label}</span>
                  <span style={{ fontWeight: 600 }}>{s.val}/100</span>
                </div>
                <ProgressBar value={s.val} color={s.val > 65 ? "#1D9E75" : "#E24B4A"} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 16, fontSize: 13, color: "var(--color-text-secondary)", marginTop: 8, flexWrap: "wrap" }}>
              <span>☀ Day: <strong>{result.daySafety}</strong></span>
              <span>🌙 Night: <strong>{result.nightSafety}</strong></span>
              <span>🌊 Flood Risk: <strong>{result.floodRisk}</strong></span>
            </div>
          </Card>

          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Infrastructure</div>
            {[
              { label: "Walkability",       val: result.lifestyleScore  },
              { label: "Infrastructure",    val: result.livingScore     },
              { label: "Stress Impact",     val: result.stressScore     },
            ].map(m => (
              <div key={m.label} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span>{m.label}</span><span>{m.val}/100</span>
                </div>
                <ProgressBar value={m.val} color={m.val > 65 ? "#1D9E75" : "#EF9F27"} />
              </div>
            ))}
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginTop: 4 }}>
              Infrastructure: <strong>{result.infrastructure}</strong> |
              Noise: <strong>{result.noiseLevel}</strong> |
              Walkability: <strong>{result.walkability}</strong>
            </div>
          </Card>

          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>AI Recommendation</div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
              {result.recommendation}
            </div>
            {result.strengths && (
              <div style={{ marginTop: 10 }}>
                {result.strengths.map((s, i) => (
                  <div key={i} style={{ fontSize: 13, color: "#1D9E75", marginBottom: 3 }}>✓ {s}</div>
                ))}
              </div>
            )}
            {result.weaknesses && (
              <div style={{ marginTop: 8 }}>
                {result.weaknesses.map((w, i) => (
                  <div key={i} style={{ fontSize: 13, color: "#E24B4A", marginBottom: 3 }}>⚠ {w}</div>
                ))}
              </div>
            )}
          </Card>

          <FinalOutput scores={scores} location={location} />
        </>
      )}
    </div>
  );
}