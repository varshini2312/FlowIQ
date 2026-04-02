import { ScoreRing, Badge, Card } from "./UI";
import { overallScore, decisionLabel, SCORE_NAMES } from "../utils/helpers";

export default function FinalOutput({ scores, location }) {
  const overall    = overallScore(scores);
  const label      = decisionLabel(overall);
  const strengths  = Object.entries(scores).filter(([, v]) => v >= 70).map(([k]) => k);
  const weaknesses = Object.entries(scores).filter(([, v]) => v <  55).map(([k]) => k);

  return (
    <Card>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 4 }}>Flow IQ Score for {location}</div>
          <div style={{ fontSize: 28, fontWeight: 600 }}>
            {overall} <span style={{ fontSize: 14, fontWeight: 400, color: "var(--color-text-secondary)" }}>/100</span>
          </div>
          <Badge label={label.text} type={label.type} />
        </div>
        <ScoreRing score={overall} label="Overall" size={90} color="auto" />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
        {Object.entries(scores).map(([k, v]) => (
          <ScoreRing key={k} score={v} label={SCORE_NAMES[k]} size={68} color="auto" />
        ))}
      </div>

      {strengths.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "#27500A", marginBottom: 6 }}>✓ Strengths</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {strengths.map(s => <Badge key={s} label={SCORE_NAMES[s]} type="good" />)}
          </div>
        </div>
      )}

      {weaknesses.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "#791F1F", marginBottom: 6 }}>⚠ Needs attention</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {weaknesses.map(w => <Badge key={w} label={SCORE_NAMES[w]} type="needs" />)}
          </div>
        </div>
      )}

      <div style={{ background: "var(--color-background-primary)", borderRadius: 8, padding: "12px 16px", fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
        <strong style={{ color: "var(--color-text-primary)" }}>AI Recommendation:</strong>{" "}
        Based on Flow IQ analysis, {location} scores <strong>{label.text.toLowerCase()}</strong> overall.{" "}
        {strengths.length > 0 ? `Strong performance in ${strengths.slice(0,2).map(s => SCORE_NAMES[s]).join(" and ")}.` : ""}
        {" "}
        {weaknesses.length > 0
          ? `Consider improving ${weaknesses.map(w => SCORE_NAMES[w]).join(", ")} for a better quality of life.`
          : "All key metrics are performing well."}
      </div>
    </Card>
  );
}