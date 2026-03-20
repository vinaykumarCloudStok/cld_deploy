import { useState, useCallback, useRef } from "react";

// ─── DATA: Instance catalog ────────────────────────────────────────
const AWS_INSTANCES = {
  general: [
    { name: "t3.micro", vcpu: 2, ram: 1, burst: true, price_linux: 0.0104, price_windows: 0.0184 },
    { name: "t3.small", vcpu: 2, ram: 2, burst: true, price_linux: 0.0208, price_windows: 0.0288 },
    { name: "t3.medium", vcpu: 2, ram: 4, burst: true, price_linux: 0.0416, price_windows: 0.0576 },
    { name: "t3.large", vcpu: 2, ram: 8, burst: true, price_linux: 0.0832, price_windows: 0.1152 },
    { name: "t3.xlarge", vcpu: 4, ram: 16, burst: true, price_linux: 0.1664, price_windows: 0.2304 },
    { name: "t3.2xlarge", vcpu: 8, ram: 32, burst: true, price_linux: 0.3328, price_windows: 0.4608 },
    { name: "m5.large", vcpu: 2, ram: 8, burst: false, price_linux: 0.096, price_windows: 0.188 },
    { name: "m5.xlarge", vcpu: 4, ram: 16, burst: false, price_linux: 0.192, price_windows: 0.376 },
    { name: "m5.2xlarge", vcpu: 8, ram: 32, burst: false, price_linux: 0.384, price_windows: 0.752 },
    { name: "m5.4xlarge", vcpu: 16, ram: 64, burst: false, price_linux: 0.768, price_windows: 1.504 },
    { name: "m5.8xlarge", vcpu: 32, ram: 128, burst: false, price_linux: 1.536, price_windows: 3.008 },
  ],
  compute: [
    { name: "c5.large", vcpu: 2, ram: 4, burst: false, price_linux: 0.085, price_windows: 0.177 },
    { name: "c5.xlarge", vcpu: 4, ram: 8, burst: false, price_linux: 0.17, price_windows: 0.354 },
    { name: "c5.2xlarge", vcpu: 8, ram: 16, burst: false, price_linux: 0.34, price_windows: 0.708 },
    { name: "c5.4xlarge", vcpu: 16, ram: 32, burst: false, price_linux: 0.68, price_windows: 1.416 },
  ],
  memory: [
    { name: "r5.large", vcpu: 2, ram: 16, burst: false, price_linux: 0.126, price_windows: 0.252 },
    { name: "r5.xlarge", vcpu: 4, ram: 32, burst: false, price_linux: 0.252, price_windows: 0.504 },
    { name: "r5.2xlarge", vcpu: 8, ram: 64, burst: false, price_linux: 0.504, price_windows: 1.008 },
    { name: "r5.4xlarge", vcpu: 16, ram: 128, burst: false, price_linux: 1.008, price_windows: 2.016 },
  ],
};

const AZURE_INSTANCES = {
  general: [
    { name: "B1s", vcpu: 1, ram: 1, burst: true, price_linux: 0.0104, price_windows: 0.0204 },
    { name: "B1ms", vcpu: 1, ram: 2, burst: true, price_linux: 0.0207, price_windows: 0.0307 },
    { name: "B2s", vcpu: 2, ram: 4, burst: true, price_linux: 0.0416, price_windows: 0.0616 },
    { name: "B2ms", vcpu: 2, ram: 8, burst: true, price_linux: 0.0832, price_windows: 0.1232 },
    { name: "B4ms", vcpu: 4, ram: 16, burst: true, price_linux: 0.166, price_windows: 0.246 },
    { name: "B8ms", vcpu: 8, ram: 32, burst: true, price_linux: 0.333, price_windows: 0.493 },
    { name: "D2s_v5", vcpu: 2, ram: 8, burst: false, price_linux: 0.096, price_windows: 0.192 },
    { name: "D4s_v5", vcpu: 4, ram: 16, burst: false, price_linux: 0.192, price_windows: 0.384 },
    { name: "D8s_v5", vcpu: 8, ram: 32, burst: false, price_linux: 0.384, price_windows: 0.768 },
    { name: "D16s_v5", vcpu: 16, ram: 64, burst: false, price_linux: 0.768, price_windows: 1.536 },
    { name: "D32s_v5", vcpu: 32, ram: 128, burst: false, price_linux: 1.536, price_windows: 3.072 },
  ],
  compute: [
    { name: "F2s_v2", vcpu: 2, ram: 4, burst: false, price_linux: 0.085, price_windows: 0.181 },
    { name: "F4s_v2", vcpu: 4, ram: 8, burst: false, price_linux: 0.17, price_windows: 0.362 },
    { name: "F8s_v2", vcpu: 8, ram: 16, burst: false, price_linux: 0.34, price_windows: 0.724 },
    { name: "F16s_v2", vcpu: 16, ram: 32, burst: false, price_linux: 0.68, price_windows: 1.448 },
  ],
  memory: [
    { name: "E2s_v5", vcpu: 2, ram: 16, burst: false, price_linux: 0.126, price_windows: 0.252 },
    { name: "E4s_v5", vcpu: 4, ram: 32, burst: false, price_linux: 0.252, price_windows: 0.504 },
    { name: "E8s_v5", vcpu: 8, ram: 64, burst: false, price_linux: 0.504, price_windows: 1.008 },
    { name: "E16s_v5", vcpu: 16, ram: 128, burst: false, price_linux: 1.008, price_windows: 2.016 },
  ],
};

const DB_MAPPING = {
  aws: {
    mysql: { service: "Amazon RDS for MySQL", pricePerHr: { small: 0.034, medium: 0.068, large: 0.136, xlarge: 0.272 } },
    postgresql: { service: "Amazon RDS for PostgreSQL", pricePerHr: { small: 0.036, medium: 0.072, large: 0.144, xlarge: 0.288 } },
    sqlserver: { service: "Amazon RDS for SQL Server", pricePerHr: { small: 0.064, medium: 0.128, large: 0.256, xlarge: 0.512 } },
    mongodb: { service: "Amazon DocumentDB", pricePerHr: { small: 0.078, medium: 0.156, large: 0.312, xlarge: 0.624 } },
    none: { service: "None", pricePerHr: { small: 0, medium: 0, large: 0, xlarge: 0 } },
  },
  azure: {
    mysql: { service: "Azure Database for MySQL", pricePerHr: { small: 0.034, medium: 0.068, large: 0.136, xlarge: 0.272 } },
    postgresql: { service: "Azure Database for PostgreSQL", pricePerHr: { small: 0.037, medium: 0.074, large: 0.148, xlarge: 0.296 } },
    sqlserver: { service: "Azure SQL Database", pricePerHr: { small: 0.068, medium: 0.136, large: 0.272, xlarge: 0.544 } },
    mongodb: { service: "Azure Cosmos DB", pricePerHr: { small: 0.08, medium: 0.16, large: 0.32, xlarge: 0.64 } },
    none: { service: "None", pricePerHr: { small: 0, medium: 0, large: 0, xlarge: 0 } },
  },
};

const SUPPORTING_SERVICES = {
  aws: {
    waf: { label: "AWS WAF", price: 10 },
    monitoring: { label: "Amazon CloudWatch", price: 15 },
    logging: { label: "AWS CloudTrail", price: 5 },
    storage: { label: "Amazon S3 (100 GB)", price: 2.3 },
    loadbalancer: { label: "Application Load Balancer", price: 22.5 },
    backup: { label: "AWS Backup", price: 12 },
    dns: { label: "Amazon Route 53", price: 5 },
    cdn: { label: "Amazon CloudFront", price: 8.5 },
  },
  azure: {
    waf: { label: "Azure WAF", price: 12 },
    monitoring: { label: "Azure Monitor", price: 15 },
    logging: { label: "Azure Activity Log", price: 5 },
    storage: { label: "Azure Blob Storage (100 GB)", price: 2.1 },
    loadbalancer: { label: "Azure Application Gateway", price: 25 },
    backup: { label: "Azure Backup", price: 12 },
    dns: { label: "Azure DNS", price: 5 },
    cdn: { label: "Azure CDN", price: 8 },
  },
};

// ─── MATCHING ENGINE ───────────────────────────────────────────────
function getInstanceCategory(vcpu, ram) {
  const ratio = ram / vcpu;
  if (ratio >= 6) return "memory";
  if (ratio <= 2.5) return "compute";
  return "general";
}

function getDbTier(storageGb) {
  if (storageGb <= 20) return "small";
  if (storageGb <= 100) return "medium";
  if (storageGb <= 500) return "large";
  return "xlarge";
}

function findBestInstance(catalog, vcpu, ram, env) {
  const category = getInstanceCategory(vcpu, ram);
  let pool = catalog[category] || catalog.general;
  if (env === "dev") {
    pool = pool.filter((i) => i.burst || true);
    pool.sort((a, b) => {
      if (a.burst && !b.burst) return -1;
      if (!a.burst && b.burst) return 1;
      return 0;
    });
  } else {
    pool = pool.filter((i) => !i.burst);
    if (pool.length === 0) pool = catalog[category] || catalog.general;
  }
  const eligible = pool.filter((i) => i.vcpu >= vcpu && i.ram >= ram);
  if (eligible.length > 0) {
    eligible.sort((a, b) => a.price_linux - b.price_linux);
    return { instance: eligible[0], category };
  }
  pool.sort((a, b) => b.vcpu - a.vcpu || b.ram - a.ram);
  return { instance: pool[0], category, note: "Closest available (may not fully meet requirements)" };
}

// ─── STYLES ────────────────────────────────────────────────────────
const font = `'DM Sans', 'Segoe UI', system-ui, sans-serif`;
const monoFont = `'JetBrains Mono', 'SF Mono', 'Consolas', monospace`;

const colors = {
  bg: "#0B0F1A",
  card: "#111827",
  cardHover: "#1a2234",
  border: "#1E293B",
  borderFocus: "#3B82F6",
  text: "#F1F5F9",
  textMuted: "#94A3B8",
  textDim: "#64748B",
  accent: "#3B82F6",
  accentSoft: "rgba(59,130,246,0.12)",
  accentGlow: "rgba(59,130,246,0.25)",
  green: "#10B981",
  greenSoft: "rgba(16,185,129,0.12)",
  amber: "#F59E0B",
  amberSoft: "rgba(245,158,11,0.12)",
  coral: "#F97316",
  coralSoft: "rgba(249,115,22,0.12)",
  purple: "#8B5CF6",
  purpleSoft: "rgba(139,92,246,0.12)",
  red: "#EF4444",
  surface: "#0F172A",
  aws: "#FF9900",
  awsBg: "rgba(255,153,0,0.08)",
  awsBorder: "rgba(255,153,0,0.25)",
  azure: "#0078D4",
  azureBg: "rgba(0,120,212,0.08)",
  azureBorder: "rgba(0,120,212,0.25)",
};

// ─── COMPONENTS ────────────────────────────────────────────────────

function Badge({ children, color = colors.accent, bg = colors.accentSoft }) {
  return (
    <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, color, background: bg, letterSpacing: "0.04em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

function SectionLabel({ children, step }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
      <span style={{ width: 28, height: 28, borderRadius: "50%", background: colors.accentSoft, color: colors.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, fontFamily: monoFont, flexShrink: 0 }}>{step}</span>
      <span style={{ fontSize: 15, fontWeight: 600, color: colors.text, letterSpacing: "-0.01em" }}>{children}</span>
    </div>
  );
}

function FieldLabel({ children }) {
  return <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: colors.textMuted, marginBottom: 6, letterSpacing: "0.02em" }}>{children}</label>;
}

function InputField({ label, type = "number", value, onChange, min, max, step, placeholder }) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min} max={max} step={step}
        placeholder={placeholder}
        style={{ width: "100%", padding: "10px 12px", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 14, fontFamily: font, outline: "none", boxSizing: "border-box", transition: "border-color 0.15s" }}
        onFocus={(e) => (e.target.style.borderColor = colors.borderFocus)}
        onBlur={(e) => (e.target.style.borderColor = colors.border)}
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%", padding: "10px 12px", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 14, fontFamily: font, outline: "none", cursor: "pointer", boxSizing: "border-box", WebkitAppearance: "none", appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%2394A3B8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function ToggleGroup({ options, value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {options.map((o) => {
        const active = value === o.value;
        const brandColor = o.color || colors.accent;
        return (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            style={{
              flex: 1, padding: "12px 8px", borderRadius: 10,
              border: `1.5px solid ${active ? brandColor : colors.border}`,
              background: active ? (o.bg || colors.accentSoft) : "transparent",
              color: active ? brandColor : colors.textMuted,
              fontSize: 14, fontWeight: active ? 600 : 400, fontFamily: font,
              cursor: "pointer", transition: "all 0.15s", textAlign: "center",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            }}
          >
            {o.icon && <span style={{ fontSize: 20 }}>{o.icon}</span>}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function CheckboxGroup({ options, selected, onChange }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
      {Object.entries(options).map(([key, svc]) => {
        const checked = selected.includes(key);
        return (
          <label
            key={key}
            style={{
              display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
              borderRadius: 8, cursor: "pointer", fontSize: 13, color: checked ? colors.text : colors.textMuted,
              background: checked ? colors.accentSoft : "transparent",
              border: `1px solid ${checked ? colors.borderFocus : colors.border}`,
              transition: "all 0.15s", userSelect: "none",
            }}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => {
                if (checked) onChange(selected.filter((s) => s !== key));
                else onChange([...selected, key]);
              }}
              style={{ accentColor: colors.accent, width: 15, height: 15, cursor: "pointer" }}
            />
            <span style={{ fontWeight: checked ? 500 : 400 }}>{svc.label}</span>
            <span style={{ marginLeft: "auto", fontSize: 11, color: colors.textDim, fontFamily: monoFont }}>${svc.price}/mo</span>
          </label>
        );
      })}
    </div>
  );
}

function CostRow({ label, value, highlight, sub }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${colors.border}` }}>
      <div>
        <span style={{ fontSize: 13, color: sub ? colors.textDim : colors.textMuted }}>{sub ? "  └ " : ""}{label}</span>
      </div>
      <span style={{ fontSize: 14, fontWeight: highlight ? 700 : 500, color: highlight ? colors.green : colors.text, fontFamily: monoFont }}>
        ${typeof value === "number" ? value.toFixed(2) : value}
      </span>
    </div>
  );
}

function ArchDiagram({ provider, instance, dbService, supportingKeys, env }) {
  const isAws = provider === "aws";
  const pColor = isAws ? colors.aws : colors.azure;
  const pBg = isAws ? colors.awsBg : colors.azureBg;
  const pBorder = isAws ? colors.awsBorder : colors.azureBorder;

  const hasLb = supportingKeys.includes("loadbalancer");
  const hasWaf = supportingKeys.includes("waf");
  const hasCdn = supportingKeys.includes("cdn");
  const hasStorage = supportingKeys.includes("storage");
  const hasMonitoring = supportingKeys.includes("monitoring");
  const hasBackup = supportingKeys.includes("backup");

  const boxStyle = (x, y, w, h, accent) => ({
    position: "absolute", left: x, top: y, width: w, height: h,
    border: `1px solid ${accent ? pBorder : colors.border}`,
    borderRadius: 8, background: accent ? pBg : colors.card,
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    fontSize: 11, fontWeight: 500, color: accent ? pColor : colors.textMuted, textAlign: "center",
    padding: 4, boxSizing: "border-box",
  });

  const labelStyle = { fontSize: 10, color: colors.textDim, marginTop: 2, fontFamily: monoFont };
  const connectorColor = isAws ? "rgba(255,153,0,0.3)" : "rgba(0,120,212,0.3)";

  return (
    <div style={{ position: "relative", width: "100%", height: 380, marginTop: 16 }}>
      {/* User / Internet */}
      <div style={boxStyle(6, 0, 80, 50, false)}>
        <span style={{ fontSize: 18 }}>🌐</span>
        <span style={labelStyle}>Internet</span>
      </div>

      {/* Connector from internet */}
      <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M2 2L8 5L2 8" fill="none" stroke={connectorColor} strokeWidth="1.5" />
          </marker>
        </defs>
        {/* Internet → CDN/WAF or LB */}
        <line x1="86" y1="25" x2={hasCdn || hasWaf ? 130 : (hasLb ? 130 : 130)} y2="25" stroke={connectorColor} strokeWidth="1.5" markerEnd="url(#ah)" />

        {/* Edge → LB */}
        {(hasCdn || hasWaf) && <line x1="266" y1="25" x2="300" y2="25" stroke={connectorColor} strokeWidth="1.5" markerEnd="url(#ah)" />}

        {/* LB → Instance */}
        {hasLb && <line x1="430" y1="25" x2="466" y2="25" stroke={connectorColor} strokeWidth="1.5" markerEnd="url(#ah)" />}
        {!hasLb && !(hasCdn || hasWaf) && <line x1="86" y1="25" x2="130" y2="25" stroke={connectorColor} strokeWidth="1.5" markerEnd="url(#ah)" />}

        {/* Instance → DB */}
        {dbService !== "None" && <line x1="596" y1="70" x2="596" y2="140" stroke={connectorColor} strokeWidth="1.5" markerEnd="url(#ah)" />}

        {/* Instance → Storage */}
        {hasStorage && <line x1="530" y1="70" x2="460" y2="140" stroke={connectorColor} strokeWidth="1.5" markerEnd="url(#ah)" />}

        {/* Monitoring span line */}
        {hasMonitoring && <line x1="46" y1="140" x2="46" y2="300" stroke={connectorColor} strokeWidth="1" strokeDasharray="4 3" />}
      </svg>

      {/* CDN / WAF */}
      {(hasCdn || hasWaf) && (
        <div style={boxStyle(130, 0, 136, 50, true)}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>{hasCdn && hasWaf ? (isAws ? "CloudFront + WAF" : "CDN + WAF") : hasCdn ? (isAws ? "CloudFront" : "Azure CDN") : (isAws ? "AWS WAF" : "Azure WAF")}</span>
          <span style={labelStyle}>Edge security</span>
        </div>
      )}

      {/* Load Balancer */}
      {hasLb && (
        <div style={boxStyle(300, 0, 130, 50, true)}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>{isAws ? "ALB" : "App Gateway"}</span>
          <span style={labelStyle}>Load balancer</span>
        </div>
      )}

      {/* Compute Instance — main box */}
      <div style={{
        ...boxStyle(hasLb ? 466 : (hasCdn || hasWaf ? 300 : 130), 0, 196, 70, true),
        borderWidth: 2,
      }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>{instance}</span>
        <span style={{ ...labelStyle, color: pColor }}>{isAws ? "EC2" : "VM"} — {env === "prod" ? "Production" : "Dev/QA"}</span>
      </div>

      {/* VPC / VNet container */}
      <div style={{
        position: "absolute", left: hasLb ? 290 : (hasCdn || hasWaf ? 120 : 120), top: 82,
        width: hasLb ? 380 : 380, height: 44, borderRadius: 8,
        border: `1px dashed ${pBorder}`, display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontSize: 10, color: colors.textDim, fontFamily: monoFont }}>{isAws ? "VPC / Private Subnet" : "VNet / Subnet"}</span>
      </div>

      {/* Database */}
      {dbService !== "None" && (
        <div style={boxStyle(506, 144, 180, 50, true)}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>{dbService}</span>
          <span style={labelStyle}>Managed database</span>
        </div>
      )}

      {/* Storage */}
      {hasStorage && (
        <div style={boxStyle(380, 144, 116, 50, false)}>
          <span style={{ fontSize: 12, fontWeight: 500 }}>{isAws ? "S3" : "Blob Storage"}</span>
          <span style={labelStyle}>Object storage</span>
        </div>
      )}

      {/* Backup */}
      {hasBackup && (
        <div style={boxStyle(380, 204, 116, 50, false)}>
          <span style={{ fontSize: 12, fontWeight: 500 }}>{isAws ? "AWS Backup" : "Azure Backup"}</span>
          <span style={labelStyle}>Snapshots</span>
        </div>
      )}

      {/* Monitoring sidebar */}
      {hasMonitoring && (
        <div style={boxStyle(6, 144, 100, 156, false)}>
          <span style={{ fontSize: 12, fontWeight: 500 }}>{isAws ? "CloudWatch" : "Azure Monitor"}</span>
          <span style={labelStyle}>Monitoring</span>
          <div style={{ marginTop: 6, fontSize: 10, color: colors.textDim }}>
            {supportingKeys.includes("logging") && <div>{isAws ? "CloudTrail" : "Activity Log"}</div>}
            {supportingKeys.includes("dns") && <div>{isAws ? "Route 53" : "Azure DNS"}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────────
export default function CloudEstimator() {
  const [vcpu, setVcpu] = useState("4");
  const [ram, setRam] = useState("16");
  const [os, setOs] = useState("linux");
  const [db, setDb] = useState("mysql");
  const [dbStorage, setDbStorage] = useState("50");
  const [env, setEnv] = useState("prod");
  const [provider, setProvider] = useState("aws");
  const [supportingServices, setSupportingServices] = useState(["monitoring", "logging", "storage", "loadbalancer"]);
  const [instanceCount, setInstanceCount] = useState("1");
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  const generate = useCallback(() => {
    const catalog = provider === "aws" ? AWS_INSTANCES : AZURE_INSTANCES;
    const { instance, category, note } = findBestInstance(catalog, parseInt(vcpu), parseInt(ram), env);
    const priceKey = os === "linux" ? "price_linux" : "price_windows";
    const instanceCostHr = instance[priceKey];
    const count = parseInt(instanceCount) || 1;
    const instanceCostMo = instanceCostHr * 730 * count;

    const dbTier = getDbTier(parseInt(dbStorage) || 50);
    const dbInfo = DB_MAPPING[provider][db];
    const dbCostMo = dbInfo.pricePerHr[dbTier] * 730;
    const dbStorageCost = (parseInt(dbStorage) || 50) * 0.115;

    const svcCosts = {};
    let svcTotal = 0;
    const serviceList = SUPPORTING_SERVICES[provider];
    supportingServices.forEach((k) => {
      if (serviceList[k]) {
        svcCosts[k] = serviceList[k];
        svcTotal += serviceList[k].price;
      }
    });

    const totalMonthly = instanceCostMo + dbCostMo + dbStorageCost + svcTotal;

    const calcUrl = provider === "aws"
      ? "https://calculator.aws/pricing/2.0/metainfo/external/calculator/index.html"
      : "https://azure.microsoft.com/en-us/pricing/calculator/";

    setResult({
      instance, category, note, count,
      instanceCostHr, instanceCostMo,
      dbInfo, dbTier, dbCostMo, dbStorageCost,
      svcCosts, svcTotal,
      totalMonthly, calcUrl,
    });

    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }, [vcpu, ram, os, db, dbStorage, env, provider, supportingServices, instanceCount]);

  const categoryLabels = { general: "General Purpose", compute: "Compute Optimized", memory: "Memory Optimized" };
  const isAws = provider === "aws";
  const pColor = isAws ? colors.aws : colors.azure;

  return (
    <div style={{ fontFamily: font, background: colors.bg, color: colors.text, minHeight: "100vh", padding: "24px 0" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ textAlign: "center", padding: "0 20px 32px" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg, ${colors.accent}, ${colors.purple})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, color: "#fff" }}>C</div>
          <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em" }}>CloudStok</span>
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 700, margin: "0 0 6px", letterSpacing: "-0.03em", lineHeight: 1.2 }}>Cloud Estimate Generator</h1>
        <p style={{ fontSize: 14, color: colors.textMuted, margin: 0 }}>Configure, match, and estimate — in seconds</p>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 16px" }}>

        {/* Provider Toggle */}
        <div style={{ marginBottom: 24 }}>
          <SectionLabel step="1">Select hyperscaler</SectionLabel>
          <ToggleGroup
            value={provider}
            onChange={(v) => { setProvider(v); setSupportingServices(["monitoring", "logging", "storage", "loadbalancer"]); }}
            options={[
              { value: "aws", label: "Amazon Web Services", icon: "☁️", color: colors.aws, bg: colors.awsBg },
              { value: "azure", label: "Microsoft Azure", icon: "🔷", color: colors.azure, bg: colors.azureBg },
            ]}
          />
        </div>

        {/* Environment */}
        <div style={{ marginBottom: 24 }}>
          <SectionLabel step="2">Environment type</SectionLabel>
          <ToggleGroup
            value={env}
            onChange={setEnv}
            options={[
              { value: "prod", label: "Production", color: colors.coral, bg: colors.coralSoft },
              { value: "dev", label: "Dev / QA", color: colors.green, bg: colors.greenSoft },
            ]}
          />
        </div>

        {/* Compute Requirements */}
        <div style={{ marginBottom: 24 }}>
          <SectionLabel step="3">Compute requirements</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 }}>
            <InputField label="vCPUs" value={vcpu} onChange={setVcpu} min={1} max={128} placeholder="4" />
            <InputField label="RAM (GB)" value={ram} onChange={setRam} min={1} max={512} placeholder="16" />
            <SelectField label="Operating System" value={os} onChange={setOs} options={[
              { value: "linux", label: "Linux" },
              { value: "windows", label: "Windows" },
            ]} />
            <InputField label="Instance count" value={instanceCount} onChange={setInstanceCount} min={1} max={20} placeholder="1" />
          </div>
        </div>

        {/* Database */}
        <div style={{ marginBottom: 24 }}>
          <SectionLabel step="4">Database requirements</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <SelectField label="Database engine" value={db} onChange={setDb} options={[
              { value: "mysql", label: "MySQL" },
              { value: "postgresql", label: "PostgreSQL" },
              { value: "sqlserver", label: "SQL Server" },
              { value: "mongodb", label: "MongoDB" },
              { value: "none", label: "No database" },
            ]} />
            {db !== "none" && <InputField label="Storage (GB)" value={dbStorage} onChange={setDbStorage} min={10} max={5000} placeholder="50" />}
          </div>
        </div>

        {/* Supporting Services */}
        <div style={{ marginBottom: 28 }}>
          <SectionLabel step="5">Supporting services</SectionLabel>
          <CheckboxGroup
            options={SUPPORTING_SERVICES[provider]}
            selected={supportingServices}
            onChange={setSupportingServices}
          />
        </div>

        {/* Generate Button */}
        <button
          onClick={generate}
          style={{
            width: "100%", padding: "14px", borderRadius: 10, border: "none",
            background: `linear-gradient(135deg, ${isAws ? colors.aws : colors.azure}, ${isAws ? "#e68a00" : "#005a9e"})`,
            color: "#fff", fontSize: 15, fontWeight: 700, fontFamily: font,
            cursor: "pointer", letterSpacing: "-0.01em", transition: "opacity 0.15s",
          }}
          onMouseEnter={(e) => (e.target.style.opacity = 0.9)}
          onMouseLeave={(e) => (e.target.style.opacity = 1)}
        >
          Generate estimate →
        </button>

        {/* ─── RESULTS ──────────────────────────────── */}
        {result && (
          <div ref={resultRef} style={{ marginTop: 32 }}>

            {/* Instance match card */}
            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>Recommended instance</h3>
                <Badge color={pColor} bg={isAws ? colors.awsBg : colors.azureBg}>{categoryLabels[result.category]}</Badge>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
                {[
                  { label: "Instance", value: result.instance.name, accent: true },
                  { label: "vCPU", value: result.instance.vcpu },
                  { label: "RAM", value: `${result.instance.ram} GB` },
                  { label: "Type", value: result.instance.burst ? "Burstable" : "Fixed" },
                ].map((m, i) => (
                  <div key={i} style={{ background: colors.surface, borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: 11, color: colors.textDim, marginBottom: 4 }}>{m.label}</div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: m.accent ? pColor : colors.text, fontFamily: m.accent ? monoFont : font }}>{m.value}</div>
                  </div>
                ))}
              </div>

              {result.note && (
                <div style={{ fontSize: 12, color: colors.amber, background: colors.amberSoft, padding: "8px 12px", borderRadius: 6 }}>⚠ {result.note}</div>
              )}

              {result.count > 1 && (
                <div style={{ fontSize: 12, color: colors.textMuted, marginTop: 8 }}>× {result.count} instances</div>
              )}
            </div>

            {/* Architecture */}
            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20, marginBottom: 16, overflow: "hidden" }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 4px", letterSpacing: "-0.02em" }}>Reference architecture</h3>
              <p style={{ fontSize: 12, color: colors.textDim, margin: 0 }}>{isAws ? "AWS" : "Azure"} — {env === "prod" ? "Production" : "Dev/QA"} environment</p>
              <ArchDiagram
                provider={provider}
                instance={result.instance.name}
                dbService={result.dbInfo.service}
                supportingKeys={supportingServices}
                env={env}
              />
            </div>

            {/* Cost Breakdown */}
            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 16px", letterSpacing: "-0.02em" }}>Monthly cost estimate</h3>

              <CostRow label={`${isAws ? "EC2" : "VM"}: ${result.instance.name} × ${result.count}`} value={result.instanceCostMo} />

              {db !== "none" && (
                <>
                  <CostRow label={`Database: ${result.dbInfo.service}`} value={result.dbCostMo} />
                  <CostRow label={`DB storage: ${dbStorage} GB`} value={result.dbStorageCost} sub />
                </>
              )}

              {Object.entries(result.svcCosts).map(([k, svc]) => (
                <CostRow key={k} label={svc.label} value={svc.price} />
              ))}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0 4px", marginTop: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>Total estimated monthly cost</span>
                <span style={{ fontSize: 22, fontWeight: 700, color: colors.green, fontFamily: monoFont }}>
                  ${result.totalMonthly.toFixed(2)}
                </span>
              </div>
              <div style={{ fontSize: 11, color: colors.textDim, textAlign: "right" }}>
                ~${(result.totalMonthly * 12).toFixed(2)}/year
              </div>
            </div>

            {/* Calculator + Actions */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <a
                href={result.calcUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  padding: "14px", borderRadius: 10, textDecoration: "none",
                  border: `1.5px solid ${pColor}`, background: isAws ? colors.awsBg : colors.azureBg,
                  color: pColor, fontSize: 14, fontWeight: 600, fontFamily: font, cursor: "pointer",
                }}
              >
                Open {isAws ? "AWS" : "Azure"} Calculator ↗
              </a>
              <button
                onClick={() => {
                  const text = [
                    `CloudStok Estimate — ${isAws ? "AWS" : "Azure"} ${env === "prod" ? "Production" : "Dev/QA"}`,
                    `Instance: ${result.instance.name} (${result.instance.vcpu} vCPU, ${result.instance.ram} GB RAM) × ${result.count}`,
                    db !== "none" ? `Database: ${result.dbInfo.service} (${dbStorage} GB)` : null,
                    `Supporting: ${supportingServices.map(k => SUPPORTING_SERVICES[provider][k]?.label).filter(Boolean).join(", ")}`,
                    `Total: $${result.totalMonthly.toFixed(2)}/month (~$${(result.totalMonthly * 12).toFixed(2)}/year)`,
                    `\nCalculator: ${result.calcUrl}`,
                  ].filter(Boolean).join("\n");
                  navigator.clipboard.writeText(text);
                }}
                style={{
                  padding: "14px", borderRadius: 10, border: `1.5px solid ${colors.border}`,
                  background: colors.card, color: colors.text, fontSize: 14, fontWeight: 600,
                  fontFamily: font, cursor: "pointer", transition: "background 0.15s",
                }}
              >
                Copy estimate to clipboard 📋
              </button>
            </div>

            {/* Disclaimer */}
            <div style={{ fontSize: 11, color: colors.textDim, textAlign: "center", padding: "8px 0 16px", lineHeight: 1.5 }}>
              Estimates are based on on-demand pricing (US East region). Actual costs may vary. <br />
              Use the official calculator for reserved instance and savings plan pricing.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
