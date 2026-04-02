import { useState } from "react";
import { Card, SectionTitle, Button } from "../components/UI";
import FinalOutput from "../components/FinalOutput";
import { analyzeModule, fmt } from "../utils/helpers";

export default function InvestmentAnalysis({ location, scores, aqiData }) {
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState("");

  const analyze = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await analyzeModule("investment", location, {});
      setResult(data);
    } catch (e) {
      setError("Analysis failed: " + e.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <SectionTitle icon="📈">Investment Analysis</SectionTitle>

      <Card>
        <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 14 }}>
          Get real investment data for <strong>{location}</strong> powered by Gemini AI
        </div>
        {error && (
          <div style={{ background: "#FCEBEB", color: "#791F1F", borderRadius: 8,
            padding: "8px 12px", fontSize: 13, marginBottom: 10 }}>
            {error}
          </div>
        )}
        <Button onClick={analyze} style={{ opacity: loading ? 0.7 : 1 }}>
          {loading ? "Analyzing with Gemini AI…" : "Analyze Investment Potential"}
        </Button>
      </Card>

      {result && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 14 }}>
            {[
              { label: "Growth Score",       val: result.growthScore,       color: "#1D9E75" },
              { label: "Affordability",       val: result.affordabilityScore, color: "#534AB7" },
              { label: "Commercial Index",    val: result.commercialIndex,    color: "#EF9F27" },
              { label: "Overall IQ",          val: result.overallFlowIQ,      color: "#E24B4A" },
            ].map(s => (
              <Card key={s.label} style={{ margin: 0, textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 4 }}>{s.label}</div>
              </Card>
            ))}
          </div>

          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>
              Rental and Property Data — {location}
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--color-border-tertiary)" }}>
                    {["Type", "Avg Monthly Rent", "Annual Growth", "Risk"].map(h => (
                      <th key={h} style={{ textAlign: "left", padding: "8px 10px",
                        color: "var(--color-text-secondary)", fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: "1px solid var(--color-border-tertiary)" }}>
                    <td style={{ padding: "10px" }}>Average Rent</td>
                    <td style={{ padding: "10px", color: "#1D9E75", fontWeight: 600 }}>
                      {fmt(result.avgRentINR)}/mo
                    </td>
                    <td style={{ padding: "10px", color: "#EF9F27", fontWeight: 600 }}>
                      {result.propertyGrowthPercent}% YoY
                    </td>
                    <td style={{ padding: "10px", color:
                      result.riskLevel === "Low" ? "#1D9E75" :
                      result.riskLevel === "Moderate" ? "#EF9F27" : "#E24B4A",
                      fontWeight: 600 }}>
                      {result.riskLevel}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>5-Year Growth Simulation</div>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-end", flexWrap: "wrap" }}>
              {[1, 2, 3, 4, 5].map(y => {
                const g = Math.min((result.propertyGrowthPercent || 8) * y, 60);
                return (
                  <div key={y} style={{ flex: 1, textAlign: "center", minWidth: 50 }}>
                    <div style={{ height: `${g * 3}px`, background: "#1D9E75",
                      borderRadius: 4, minHeight: 8, marginBottom: 6 }} />
                    <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Y{y}</div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>+{g.toFixed(0)}%</div>
                  </div>
                );
              })}
            </div>
          </Card>

          {result.infraProjects && result.infraProjects.length > 0 && (
            <Card>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>
                Infrastructure Projects in {location}
              </div>
              {result.infraProjects.map((p, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, fontSize: 13 }}>
                  <span style={{ color: "#1D9E75" }}>✓</span>
                  <span style={{ color: "var(--color-text-secondary)" }}>{p}</span>
                </div>
              ))}
            </Card>
          )}

          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>AI Recommendation</div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
              {result.recommendation}
            </div>
            {result.strengths && result.strengths.map((s, i) => (
              <div key={i} style={{ fontSize: 13, color: "#1D9E75", marginTop: 6 }}>✓ {s}</div>
            ))}
            {result.weaknesses && result.weaknesses.map((w, i) => (
              <div key={i} style={{ fontSize: 13, color: "#E24B4A", marginTop: 4 }}>⚠ {w}</div>
            ))}
          </Card>

          <FinalOutput scores={scores} location={location} />
        </>
      )}
    </div>
  );
}