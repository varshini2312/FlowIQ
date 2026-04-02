import { ScoreRing, Button } from "./UI";
import { overallScore } from "../utils/helpers";

const TABS = [
  { id: "transport",  label: "Transport Analysis", icon: "🚦" },
  { id: "living",     label: "Living Analysis",     icon: "🏙️" },
  { id: "investment", label: "Investment Analysis", icon: "📈" },
  { id: "budget",     label: "Travel Budget",       icon: "💰" },
  { id: "commuter",   label: "Daily Commuter",      icon: "🗺️" },
  { id: "history",    label: "AI History",          icon: "📋" },
];

export default function Header({ location, scores, activeTab, setActiveTab, onReset }) {
  return (
    <div style={{
      background: "var(--color-background-secondary)",
      borderBottom: "1px solid var(--color-border-tertiary)",
      position: "sticky", top: 0, zIndex: 10,
    }}>
      <div style={{
        padding: "14px 24px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>🌆</span>
          <div>
            <div style={{ fontWeight: 600, fontSize: 16 }}>Flow IQ</div>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>
              {location} &nbsp;·&nbsp; NVIDIA Llama 3.3 + OpenWeather
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <ScoreRing score={overallScore(scores)} label="IQ Score" size={52} color="auto" />
          <Button
            variant="secondary"
            onClick={onReset}
            style={{ fontSize: 12, padding: "6px 12px" }}
          >
            Change Location
          </Button>
        </div>
      </div>

      <div style={{ overflowX: "auto", padding: "0 16px" }}>
        <div style={{ display: "flex", minWidth: "max-content" }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: "13px 16px", border: "none",
                background: "transparent", cursor: "pointer",
                fontSize: 13, whiteSpace: "nowrap",
                fontWeight: activeTab === t.id ? 600 : 400,
                color: activeTab === t.id ? "#1D9E75" : "var(--color-text-secondary)",
                borderBottom: activeTab === t.id ? "2px solid #1D9E75" : "2px solid transparent",
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}