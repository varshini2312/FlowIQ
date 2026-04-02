import { Card, SectionTitle, Badge } from "../components/UI";
import { overallScore, decisionLabel } from "../utils/helpers";

export default function HistoryPanel({ history }) {
  if (!history.length) {
    return (
      <div>
        <SectionTitle icon="📋">AI Recommendation History</SectionTitle>
        <Card>
          <div style={{ color: "var(--color-text-secondary)", fontSize: 14, textAlign: "center" }}>
            No analysis history yet. Run an analysis to see it here.
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <SectionTitle icon="📋">AI Recommendation History</SectionTitle>
      {history.map((h, i) => {
        const ov    = overallScore(h.scores);
        const label = decisionLabel(ov);
        return (
          <Card key={i}>
            <div style={{ display: "flex", justifyContent: "space-between",
              alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: 15 }}>{h.location}</div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 3 }}>
                  {h.type} · {h.time}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 22, fontWeight: 700,
                  color: ov >= 70 ? "#1D9E75" : ov >= 50 ? "#EF9F27" : "#E24B4A" }}>
                  {ov}
                </div>
                <Badge label={label.text} type={label.type} />
              </div>
            </div>
            <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
              {Object.entries(h.scores).map(([k, v]) => (
                <div key={k} style={{ minWidth: 70, flex: 1 }}>
                  <div style={{ fontSize: 10, color: "var(--color-text-secondary)",
                    marginBottom: 3, textTransform: "capitalize" }}>
                    {k.replace(/([A-Z])/g, " $1").trim()}
                  </div>
                  <div style={{ height: 4, borderRadius: 2,
                    background: v >= 70 ? "#1D9E75" : v >= 50 ? "#EF9F27" : "#E24B4A",
                    width: `${v}%` }} />
                  <div style={{ fontSize: 10, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
          </Card>
        );
      })}
    </div>
  );
}