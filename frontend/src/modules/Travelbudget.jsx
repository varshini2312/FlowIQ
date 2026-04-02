import { useState } from "react";
import { Card, SectionTitle, Input, Select, Button, ProgressBar, ScoreRing } from "../components/UI";
import FinalOutput from "../components/FinalOutput";
import { fmt, clamp, analyzeModule } from "../utils/helpers";

const MODE_OPTIONS = [
  { value: "metro", label: "Metro" },
  { value: "bus",   label: "Bus"   },
  { value: "car",   label: "Car"   },
  { value: "bike",  label: "Bike"  },
];

export default function TravelBudget({ location, scores, aqiData }) {
  const [mode,        setMode]        = useState("metro");
  const [dist,        setDist]        = useState("15");
  const [costPerTrip, setCostPerTrip] = useState("45");
  const [fuelCost,    setFuelCost]    = useState("8");
  const [days,        setDays]        = useState("22");
  const [parking,     setParking]     = useState("0");
  const [toll,        setToll]        = useState("0");
  const [calc,        setCalc]        = useState(null);
  const [aiResult,    setAiResult]    = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");

  const isPrivate = mode === "car" || mode === "bike";

  const calculate = async () => {
    setError("");
    const d  = parseFloat(dist)        || 0;
    const cp = parseFloat(costPerTrip) || 0;
    const fc = parseFloat(fuelCost)    || 0;
    const dy = parseFloat(days)        || 0;
    const pk = parseFloat(parking)     || 0;
    const tl = parseFloat(toll)        || 0;

    const daily        = isPrivate ? d * 2 * fc + pk + tl : cp * 2;
    const monthly      = daily * dy;
    const yearly       = monthly * 12;
    const proj5        = yearly * 5;
    const carMonthly   = (d * 2 * 8 + pk + tl) * dy;
    const metroMonthly = 45 * 2 * dy;
    const busMonthly   = 25 * 2 * dy;

    const calcData = { daily, monthly, yearly, proj5, carMonthly, metroMonthly, busMonthly };
    setCalc(calcData);

    setLoading(true);
    try {
      const data = await analyzeModule("budget", location, {
        mode, dist: d, monthly: Math.round(monthly)
      });
      setAiResult(data);
    } catch (e) {
      setError("AI analysis failed: " + e.message);
    }
    setLoading(false);
  };

  const costScore = aiResult
    ? aiResult.costEfficiencyScore
    : calc
    ? clamp(100 - Math.round((calc.monthly / 10000) * 50), 20, 95)
    : scores.costEfficiency;

  return (
    <div>
      <SectionTitle icon="💰">Monthly Travel Budget Tracker</SectionTitle>

      <Card>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Select label="Transport Mode"          value={mode}    onChange={setMode}    options={MODE_OPTIONS} />
          <Input  label="One-way Distance (km)"   value={dist}    onChange={setDist}    type="number" />
          {isPrivate
            ? <Input label="Fuel Cost per km (₹)" value={fuelCost}    onChange={setFuelCost}    type="number" />
            : <Input label="Cost per Trip (₹)"    value={costPerTrip} onChange={setCostPerTrip} type="number" />}
          <Input label="Travel Days / Month"       value={days}    onChange={setDays}    type="number" />
          <Input label="Parking Charges / Day (₹)" value={parking} onChange={setParking} type="number" />
          <Input label="Toll Charges / Day (₹)"    value={toll}    onChange={setToll}    type="number" />
        </div>
        {error && (
          <div style={{ background: "#FCEBEB", color: "#791F1F", borderRadius: 8,
            padding: "8px 12px", fontSize: 13, marginBottom: 10 }}>
            {error}
          </div>
        )}
        <Button onClick={calculate} style={{ opacity: loading ? 0.7 : 1 }}>
          {loading ? "Getting AI analysis…" : "Calculate Budget"}
        </Button>
      </Card>

      {calc && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12, marginBottom: 16 }}>
            {[
              { label: "Daily Cost",   value: fmt(calc.daily.toFixed(0))   },
              { label: "Monthly Cost", value: fmt(calc.monthly.toFixed(0)) },
              { label: "Yearly Cost",  value: fmt(calc.yearly.toFixed(0))  },
              { label: "5-Year Cost",  value: fmt(calc.proj5.toFixed(0))   },
            ].map(m => (
              <Card key={m.label} style={{ margin: 0, textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 600, color: "#1D9E75" }}>{m.value}</div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 4 }}>{m.label}</div>
              </Card>
            ))}
          </div>

          <Card>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Mode Comparison (Monthly)</div>
            {[
              { label: "Car",   val: calc.carMonthly,   color: "#E24B4A" },
              { label: "Metro", val: calc.metroMonthly, color: "#1D9E75" },
              { label: "Bus",   val: calc.busMonthly,   color: "#EF9F27" },
            ].map(m => (
              <div key={m.label} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span>{m.label}</span><span>{fmt(m.val.toFixed(0))}</span>
                </div>
                <ProgressBar value={m.val} max={Math.max(calc.carMonthly, 1)} color={m.color} />
              </div>
            ))}
            <div style={{ fontSize: 12, color: "#1D9E75", marginTop: 8 }}>
              Switching to Metro could save {fmt((calc.carMonthly - calc.metroMonthly).toFixed(0))}/month
            </div>
          </Card>

          {aiResult && (
            <>
              {aiResult.fiveYearProjection && (
                <Card>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>5-Year Cost Projection (AI)</div>
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
                    {aiResult.fiveYearProjection.map((y, i) => {
                      const max = Math.max(...aiResult.fiveYearProjection.map(p => p.cost));
                      return (
                        <div key={i} style={{ flex: 1, textAlign: "center" }}>
                          <div style={{ height: `${(y.cost / max) * 100}px`, background: "#534AB7",
                            borderRadius: 4, minHeight: 8, marginBottom: 6 }} />
                          <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>Y{y.year}</div>
                          <div style={{ fontSize: 11, fontWeight: 500 }}>{fmt(y.cost)}</div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}

              <Card>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>AI Savings Recommendation</div>
                <div style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
                  {aiResult.savingsRecommendation}
                </div>
              </Card>
            </>
          )}

          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>Cost Efficiency Score</div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 4 }}>
                  Based on monthly spend vs area average
                </div>
              </div>
              <ScoreRing score={costScore} label="Efficiency" size={68} color="auto" />
            </div>
          </Card>

          <FinalOutput scores={{ ...scores, costEfficiency: costScore }} location={location} />
        </>
      )}
    </div>
  );
}