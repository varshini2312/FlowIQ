import { useState } from "react";
import { Card, SectionTitle, Button, Input } from "../components/UI";
import FinalOutput from "../components/FinalOutput";

const API = "http://localhost:3001";

export default function TransportAnalysis({ location, scores, aqiData }) {
  const [from,    setFrom]    = useState(location);
  const [to,      setTo]      = useState("");
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState("");

  const analyze = async () => {
    if (!from.trim() || !to.trim()) {
      setError("Please enter both From and To locations.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      // calls /api/transport which uses Google Maps for real distances
      const res  = await fetch(API + "/api/transport", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ from: from.trim(), to: to.trim(), location }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);

    } catch (e) {
      setError("Analysis failed: " + e.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <SectionTitle icon="🚦">Transport Analysis</SectionTitle>

      <Card>
        <div style={{ fontSize: 12, color: "#1D9E75", marginBottom: 12, fontWeight: 500 }}>
          ✓ Real distances and travel times from Google Maps API
        </div>
        <Input label="From" value={from} onChange={setFrom} placeholder="e.g. Hyderabad" />
        <Input label="To (Destination)" value={to} onChange={setTo} placeholder="e.g. Nalgonda" />
        {error && (
          <div style={{ background: "#FCEBEB", color: "#791F1F", borderRadius: 8,
            padding: "8px 12px", fontSize: 13, marginBottom: 10 }}>
            ⚠ {error}
          </div>
        )}
        <Button onClick={analyze} style={{ opacity: loading ? 0.7 : 1 }}>
          {loading ? "Fetching real routes from Google Maps…" : "Analyze Routes"}
        </Button>
      </Card>

      {result && (
        <>
          {/* Real Google Maps routes */}
          {result.realRoutes && result.realRoutes.length > 0 && (
            <Card>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
                Real Route Data
                <span style={{ fontSize: 11, color: "#1D9E75", marginLeft: 8, fontWeight: 400 }}>
                  ✓ from Google Maps API
                </span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, marginTop: 10 }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--color-border-tertiary)" }}>
                      {["Mode", "Distance", "Travel Time"].map(h => (
                        <th key={h} style={{ textAlign: "left", padding: "8px 10px",
                          color: "var(--color-text-secondary)", fontWeight: 500 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.realRoutes.map((r, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid var(--color-border-tertiary)" }}>
                        <td style={{ padding: "10px", textTransform: "capitalize", fontWeight: 500 }}>
                          {r.mode === "driving"  ? "🚗 Car / Bike" :
                           r.mode === "transit"  ? "🚌 Public Transport" :
                           r.mode === "walking"  ? "🚶 Walking" : r.mode}
                        </td>
                        <td style={{ padding: "10px", color: "#1D9E75", fontWeight: 600 }}>
                          {r.distanceText}
                        </td>
                        <td style={{ padding: "10px", color: "#534AB7", fontWeight: 600 }}>
                          {r.durationText}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* AI Analysis of real route data */}
          <Card>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>
              AI Route Analysis
              <span style={{ fontSize: 11, color: "#534AB7", marginLeft: 8, fontWeight: 400 }}>
                NVIDIA Llama 3.3 based on real data
              </span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--color-border-tertiary)" }}>
                    {["Route", "Time", "Cost (₹)", "Safety"].map(h => (
                      <th key={h} style={{ textAlign: "left", padding: "8px 10px",
                        color: "var(--color-text-secondary)", fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(result.routes || []).map((r, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid var(--color-border-tertiary)" }}>
                      <td style={{ padding: "10px", fontWeight: 500 }}>{r.name}</td>
                      <td style={{ padding: "10px" }}>{r.time}</td>
                      <td style={{ padding: "10px" }}>₹{r.costINR}</td>
                      <td style={{ padding: "10px" }}>
                        <span style={{ color: r.safety >= 70 ? "#1D9E75" : "#EF9F27" }}>
                          {r.safety}/100
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Peak hour alerts */}
          {result.peakAlerts && result.peakAlerts.length > 0 && (
            <Card>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Peak Hour Alerts</div>
              {result.peakAlerts.map((a, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, fontSize: 13 }}>
                  <span style={{ color: "#EF9F27" }}>⚠</span>
                  <span style={{ color: "var(--color-text-secondary)" }}>{a}</span>
                </div>
              ))}
              {result.fuelSurge && (
                <div style={{ fontSize: 13, color: "#E24B4A", marginTop: 6 }}>
                  ⛽ {result.fuelSurge}
                </div>
              )}
            </Card>
          )}

          {/* AI recommendation */}
          <Card>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>AI Recommendation</div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
              {result.recommendation}
            </div>
            {result.strengths && result.strengths.length > 0 && (
              <div style={{ marginTop: 10 }}>
                {result.strengths.map((s, i) => (
                  <div key={i} style={{ fontSize: 13, color: "#1D9E75", marginBottom: 3 }}>✓ {s}</div>
                ))}
              </div>
            )}
            {result.weaknesses && result.weaknesses.length > 0 && (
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