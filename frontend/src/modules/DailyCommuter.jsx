import { useState } from "react";
import { Card, SectionTitle, Input, Button, ProgressBar } from "../components/UI";
import FinalOutput from "../components/FinalOutput";
import { clamp, analyzeModule } from "../utils/helpers";

export default function DailyCommuter({ location, scores, aqiData }) {
  const [home,        setHome]        = useState(location);
  const [office,      setOffice]      = useState("");
  const [commuteMins, setCommuteMins] = useState("45");
  const [workDays,    setWorkDays]    = useState("22");
  const [loading,     setLoading]     = useState(false);
  const [result,      setResult]      = useState(null);
  const [error,       setError]       = useState("");

  const mins       = parseFloat(commuteMins) || 45;
  const days       = parseFloat(workDays)    || 22;
  const monthlyHrs = ((mins * 2 * days) / 60).toFixed(1);
  const yearlyHrs  = (parseFloat(monthlyHrs) * 12).toFixed(0);
  const dailyHrs   = (mins * 2 / 60).toFixed(1);
  const relocSave  = (mins * 0.4 * 2 * days * 12 / 60).toFixed(0);
  const prodScore  = clamp(100 - Math.round((mins / 120) * 60), 30, 95);
  const workHrs    = clamp(8 - mins / 60, 4, 10);
  const sleepHrs   = clamp(8 - mins / 90, 5, 9);

  const analyze = async () => {
    if (!office.trim()) { setError("Please enter office or college location."); return; }
    setError("");
    setLoading(true);
    try {
      const data = await analyzeModule("commuter", location, {
        from: home, to: office, hrs: (mins / 60).toFixed(1)
      });
      setResult(data);
    } catch (e) {
      setError("Analysis failed: " + e.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <SectionTitle icon="🗺️">Daily Commuter Mode</SectionTitle>

      <Card>
        <Input label="Home Location"    value={home}   onChange={setHome} />
        <Input label="Office / College" value={office} onChange={setOffice} placeholder="e.g. Hitech City" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Input label="One-way Commute (min)" value={commuteMins} onChange={setCommuteMins} type="number" />
          <Input label="Working Days / Month"  value={workDays}    onChange={setWorkDays}    type="number" />
        </div>
        {error && (
          <div style={{ background: "#FCEBEB", color: "#791F1F", borderRadius: 8,
            padding: "8px 12px", fontSize: 13, marginBottom: 10 }}>
            {error}
          </div>
        )}
        <Button onClick={analyze} style={{ opacity: loading ? 0.7 : 1 }}>
          {loading ? "Analyzing with Gemini AI…" : "Save Route & Analyze"}
        </Button>
      </Card>

      {(result || loading) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 16 }}>
          {[
            { label: "Daily Commute",           value: `${dailyHrs} hrs`,    icon: "🕐" },
            { label: "Monthly Commute",          value: `${monthlyHrs} hrs`,  icon: "📅" },
            { label: "Yearly Commute",           value: `${yearlyHrs} hrs`,   icon: "📆" },
            { label: "Time Saved (Relocation)",  value: `${relocSave} hrs/yr`,icon: "⏱"  },
          ].map(m => (
            <Card key={m.label} style={{ margin: 0, textAlign: "center" }}>
              <div style={{ fontSize: 22 }}>{m.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 600, color: "#534AB7", marginTop: 4 }}>{m.value}</div>
              <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 4 }}>{m.label}</div>
            </Card>
          ))}
        </div>
      )}

      {result && (
        <>
          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Productivity Impact</div>
            {[
              { label: "Work/Study Hours",   val: workHrs,   max: 10,  unit: " hrs/day" },
              { label: "Sleep Estimation",   val: sleepHrs,  max: 10,  unit: " hrs/day" },
              { label: "Productivity Score", val: result.productivityScore || prodScore, max: 100, unit: "/100" },
            ].map(m => (
              <div key={m.label} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span>{m.label}</span>
                  <span style={{ fontWeight: 500 }}>{Number(m.val).toFixed(1)}{m.unit}</span>
                </div>
                <ProgressBar value={m.val} max={m.max} color="#534AB7" />
              </div>
            ))}
          </Card>

          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Traffic Pattern Monitoring</div>
            {[
              { label: "Mon-Fri Morning", pattern: "Peak — expect +25% travel time", icon: "🔴" },
              { label: "Mon-Fri Evening", pattern: "Peak — expect +30% travel time", icon: "🔴" },
              { label: "Saturday",        pattern: "Moderate — near-normal flow",    icon: "🟡" },
              { label: "Sunday",          pattern: "Low — smooth commute",           icon: "🟢" },
            ].map(t => (
              <div key={t.label} style={{ display: "flex", gap: 10, marginBottom: 8, fontSize: 13 }}>
                <span>{t.icon}</span>
                <strong>{t.label}:</strong>
                <span style={{ color: "var(--color-text-secondary)" }}>{t.pattern}</span>
              </div>
            ))}
          </Card>

          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>AI Commute Analysis</div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.7, marginBottom: 12 }}>
              {result.monthlyCommuteSummary || result.recommendation}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { label: "Time Saved / Year", value: `${relocSave} hrs`,                             icon: "⏱" },
                { label: "Sleep Impact",      value: result.sleepImpact  || "Moderate",              icon: "😴" },
                { label: "Work Impact",       value: result.workImpact   || "Moderate",              icon: "💼" },
                { label: "If Relocated",      value: `Save ${result.timeSavedIfRelocated || relocSave} hrs/mo`, icon: "🏠" },
              ].map(s => (
                <div key={s.label} style={{ background: "var(--color-background-primary)",
                  borderRadius: 8, padding: "12px 14px" }}>
                  <div style={{ fontSize: 18 }}>{s.icon}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </Card>

          <FinalOutput scores={{ ...scores, productivity: result.productivityScore || prodScore }} location={location} />
        </>
      )}
    </div>
  );
}