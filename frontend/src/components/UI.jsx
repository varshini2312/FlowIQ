export function ScoreRing({ score, label, size = 80, color = "#1D9E75" }) {
  const r    = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const getColor = (s) => s >= 75 ? "#1D9E75" : s >= 50 ? "#EF9F27" : "#E24B4A";
  const c = color === "auto" ? getColor(score) : color;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--color-border-tertiary)" strokeWidth={6} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={c} strokeWidth={6}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.8s ease" }} />
        <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
          style={{ fontSize: size > 70 ? 18 : 13, fontWeight: 600, fill: "var(--color-text-primary)",
            transform: "rotate(90deg)", transformOrigin: `${size/2}px ${size/2}px` }}>
          {score}
        </text>
      </svg>
      <span style={{ fontSize: 11, color: "var(--color-text-secondary)", textAlign: "center", maxWidth: size + 8 }}>
        {label}
      </span>
    </div>
  );
}

export function Badge({ label, type = "neutral" }) {
  const colors = {
    excellent: { bg: "#EAF3DE", text: "#27500A" },
    good:      { bg: "#E1F5EE", text: "#085041" },
    moderate:  { bg: "#FAEEDA", text: "#633806" },
    needs:     { bg: "#FCEBEB", text: "#791F1F" },
    neutral:   { bg: "var(--color-background-secondary)", text: "var(--color-text-secondary)" },
  };
  const s = colors[type] || colors.neutral;
  return (
    <span style={{ background: s.bg, color: s.text, padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 500 }}>
      {label}
    </span>
  );
}

export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: "var(--color-background-secondary)", borderRadius: 12,
      border: "1px solid var(--color-border-tertiary)", padding: "20px 22px",
      marginBottom: 16, ...style,
    }}>
      {children}
    </div>
  );
}

export function SectionTitle({ children, icon }) {
  return (
    <h2 style={{ fontSize: 18, fontWeight: 500, margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 20 }}>{icon}</span>{children}
    </h2>
  );
}

export function Button({ children, onClick, variant = "primary", style = {} }) {
  const base = { padding: "10px 20px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 500, fontSize: 14, transition: "opacity 0.15s", ...style };
  const variants = {
    primary:   { background: "#1D9E75", color: "#fff" },
    secondary: { background: "var(--color-background-primary)", color: "var(--color-text-primary)", border: "1px solid var(--color-border-secondary)" },
    danger:    { background: "#E24B4A", color: "#fff" },
  };
  return <button style={{ ...base, ...(variants[variant] || variants.primary) }} onClick={onClick}>{children}</button>;
}

export function Input({ label, value, onChange, type = "text", placeholder = "" }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 5 }}>{label}</label>}
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid var(--color-border-secondary)",
          background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 14, boxSizing: "border-box" }} />
    </div>
  );
}

export function Select({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 5 }}>{label}</label>}
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid var(--color-border-secondary)",
          background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 14 }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function ProgressBar({ value, max = 100, color = "#1D9E75" }) {
  return (
    <div style={{ background: "var(--color-border-tertiary)", borderRadius: 4, height: 6, overflow: "hidden" }}>
      <div style={{ width: `${(value / max) * 100}%`, background: color, height: "100%", borderRadius: 4, transition: "width 0.6s ease" }} />
    </div>
  );
}