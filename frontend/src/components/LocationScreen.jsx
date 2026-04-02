import { useState } from "react";
import { Card, Input, Button } from "./UI";

const API = "http://localhost:3001";

export default function LocationScreen({ onSubmit }) {
  const [loc,   setLoc]   = useState("");
  const [load,  setLoad]  = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    const trimmed = loc.trim();

    // client-side basic checks
    if (!trimmed || trimmed.length < 2) {
      setError("Please enter a city name.");
      return;
    }
    if (!/[a-zA-Z]/.test(trimmed)) {
      setError("Please enter a valid city name, not numbers or symbols.");
      return;
    }

    setError("");
    setLoad(true);

    try {
      // send to backend — OpenWeather validates, NVIDIA generates scores
      const res  = await fetch(API + "/api/validate", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ location: trimmed }),
      });

      const data = await res.json();

      if (!data.valid) {
        // invalid city — show error (person name, gibberish, unknown place etc)
        setError(data.message || "Please enter a valid city name.");
        setLoad(false);
        return;
      }

      // valid city — pass real data to App
      setLoad(false);
      onSubmit(data.city, data.scores, data.aqi);

    } catch (err) {
      setError("Cannot connect to backend. Please run: cd backend && node server.js");
      setLoad(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      alignItems: "center", justifyContent: "center", padding: 24,
    }}>
      <div style={{ maxWidth: 480, width: "100%", textAlign: "center" }}>

        <div style={{ fontSize: 40, marginBottom: 12 }}>🌆</div>
        <h1 style={{ fontSize: 26, fontWeight: 600, margin: "0 0 8px" }}>Flow IQ</h1>
        <p style={{ color: "var(--color-text-secondary)", marginBottom: 32, fontSize: 15 }}>
          Smart Urban Intelligence Platform — Enter your location to begin.
        </p>

        <Card>
          <Input
            label="Your Location"
            value={loc}
            onChange={(v) => { setLoc(v); setError(""); }}
            placeholder="e.g. Goa, Hyderabad, Mumbai, Kashi"
          />

          {error && (
            <div style={{
              background: "#FCEBEB", color: "#791F1F", borderRadius: 8,
              padding: "10px 14px", fontSize: 13, marginBottom: 14,
              border: "1px solid #f5c6c6", textAlign: "left",
            }}>
              ⚠ {error}
            </div>
          )}

          <Button
            onClick={handleSubmit}
            style={{ width: "100%", opacity: load ? 0.7 : 1 }}
          >
            {load ? "Validating city…" : "Start Analysis →"}
          </Button>

          {load && (
            <div style={{ fontSize: 12, color: "var(--color-text-tertiary)", marginTop: 10 }}>
              Checking with OpenWeather API + generating scores with NVIDIA Llama 3.3…
            </div>
          )}
        </Card>

        <p style={{ fontSize: 12, color: "var(--color-text-tertiary)", marginTop: 16 }}>
          All financial values in Indian Rupees (₹)
        </p>
      </div>
    </div>
  );
}