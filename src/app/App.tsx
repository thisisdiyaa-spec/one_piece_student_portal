import { useState, useEffect, useRef } from "react";
import {
  Compass, Anchor, BookOpen, Code2, Cpu, Coffee, Brain, Radio,
  BarChart2, Calendar, ClipboardList, PieChart, Library, MessageCircle,
  Home, Bell, User, Settings, LogOut, Download, Edit3, ChevronRight,
  AlertTriangle, CheckCircle, Clock, Map, Shield, Star, TrendingUp,
  Menu, X, Eye, EyeOff, Sun, Moon, Calculator, Flame, Zap, Award,
  FileText, Wifi, DropletIcon, ChevronUp, ChevronDown, Search, Filter,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, BarChart, Bar, Cell,
} from "recharts";

// ─── Types ─────────────────────────────────────────────────────────────────────
type Page = "login" | "dashboard" | "attendance" | "notices" | "profile" | "settings";
type Role = "hosteller" | "dayscholar" | null;
type Theme = "dark" | "light";

// ─── Data ──────────────────────────────────────────────────────────────────────
const subjects = [
  { id: "math", name: "Mathematics", short: "MATH", icon: BookOpen, attended: 45, total: 60, color: "#c9a227", emoji: "📚" },
  { id: "se",   name: "Software Engineering", short: "SE", icon: Code2, attended: 52, total: 65, color: "#3b82f6", emoji: "💻" },
  { id: "de",   name: "Digital Electronics", short: "DE", icon: Cpu, attended: 38, total: 58, color: "#a855f7", emoji: "⚙️" },
  { id: "oops", name: "OOPS", short: "OOPS", icon: Coffee, attended: 41, total: 57, color: "#22c55e", emoji: "☕" },
  { id: "dsa",  name: "DSA", short: "DSA", icon: Brain, attended: 48, total: 70, color: "#f97316", emoji: "🧠" },
  { id: "tc",   name: "Technical Communication", short: "TC", icon: Radio, attended: 55, total: 62, color: "#06b6d4", emoji: "📡" },
];

const monthlyData = [
  { month: "Jan", attendance: 88, classes: 22 },
  { month: "Feb", attendance: 82, classes: 20 },
  { month: "Mar", attendance: 75, classes: 18 },
  { month: "Apr", attendance: 79, classes: 24 },
  { month: "May", attendance: 85, classes: 21 },
  { month: "Jun", attendance: 78, classes: 19 },
];

const deptNotices = [
  { id: 1, title: "Internal Exam Schedule — Unit 3", date: "June 14, 2026", priority: "high", category: "Exam", desc: "Unit 3 internal exams begin June 20. All students must report by 9 AM with hall tickets. Exam seating will be posted on the notice board by June 18." },
  { id: 2, title: "Assignment Submission Deadline", date: "June 12, 2026", priority: "medium", category: "Assignment", desc: "DSA assignment #4 submission deadline is June 18. Late submissions attract a 20% penalty per day and will not be accepted after June 20." },
  { id: 3, title: "Campus Placement Drive — TCS", date: "June 10, 2026", priority: "high", category: "Placement", desc: "TCS is visiting campus on June 22 for the 2026 batch. Eligible students must register via the placement portal before June 17. Dress code: Formal." },
  { id: 4, title: "Lab Report Submission", date: "June 8, 2026", priority: "low", category: "Lab", desc: "DE lab reports for experiments 7–9 must be submitted to the lab instructor by June 16 during lab hours (10 AM–4 PM)." },
];

const hostelNotices = [
  { id: 1, title: "Mess Menu Update — June Week 3", date: "June 13, 2026", category: "Mess", icon: Flame, color: "#f97316", desc: "Special Sunday lunch on June 16 in celebration of Foundation Day. Extra items will be served. Dinner timing remains 7–9 PM." },
  { id: 2, title: "Water Supply Maintenance", date: "June 11, 2026", category: "Maintenance", icon: DropletIcon, color: "#3b82f6", desc: "Water supply will be disrupted on June 17 from 6 AM–12 PM due to overhead tank cleaning. Please store water in advance." },
  { id: 3, title: "Weekend Curfew Reminder", date: "June 9, 2026", category: "Curfew", icon: Clock, color: "#ef4444", desc: "Weekend curfew is strictly 10 PM. Students returning after curfew must obtain prior written permission from the hostel warden." },
  { id: 4, title: "Electricity Maintenance — Block B", date: "June 7, 2026", category: "Utility", icon: Zap, color: "#a855f7", desc: "Block B will have scheduled power shutdown on June 19 from 2 PM–5 PM for transformer servicing. Backup generators will not cover individual rooms." },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
const getPct = (a: number, t: number) => Math.round((a / t) * 100);
const getColor = (p: number) => p >= 75 ? "#22c55e" : p >= 65 ? "#f59e0b" : "#ef4444";
const getLabel = (p: number) => p >= 75 ? "Safe" : p >= 65 ? "Warning" : "Danger";

function classesNeeded(a: number, t: number) {
  if (a / t >= 0.75) return 0;
  let x = 0;
  while ((a + x) / (t + x) < 0.75) x++;
  return x;
}

function canBunk(a: number, t: number) {
  let b = 0;
  while ((a) / (t + b + 1) >= 0.75) b++;
  return b;
}

function getRank(p: number) {
  if (p >= 95) return { rank: "Pirate King", icon: "👑", color: "#c9a227", bg: "rgba(201,162,39,0.15)" };
  if (p >= 85) return { rank: "Yonko",       icon: "⚓", color: "#a855f7", bg: "rgba(168,85,247,0.15)" };
  if (p >= 75) return { rank: "Captain",     icon: "🏴‍☠️", color: "#3b82f6", bg: "rgba(59,130,246,0.15)" };
  if (p >= 65) return { rank: "Crew Member", icon: "⚔️", color: "#22c55e", bg: "rgba(34,197,94,0.15)" };
  return        { rank: "Lost at Sea",       icon: "🌊", color: "#ef4444", bg: "rgba(239,68,68,0.15)" };
}

// ─── Theme tokens ──────────────────────────────────────────────────────────────
const tokens = {
  dark: {
    bg: "#06101e",
    surface: "rgba(8,25,50,0.65)",
    surfaceHover: "rgba(13,37,69,0.8)",
    border: "rgba(201,162,39,0.18)",
    borderHover: "rgba(201,162,39,0.4)",
    text: "#f0e6c8",
    sub: "#8ba4c0",
    muted: "rgba(139,164,192,0.5)",
    inputBg: "rgba(13,37,69,0.8)",
    navBg: "rgba(8,25,50,0.9)",
    topbar: "rgba(6,16,30,0.85)",
  },
  light: {
    bg: "#f0f4ff",
    surface: "rgba(255,255,255,0.75)",
    surfaceHover: "rgba(255,255,255,0.95)",
    border: "rgba(201,162,39,0.25)",
    borderHover: "rgba(201,162,39,0.5)",
    text: "#0d1f3c",
    sub: "#4a6080",
    muted: "rgba(74,96,128,0.6)",
    inputBg: "rgba(240,244,255,0.9)",
    navBg: "rgba(255,255,255,0.9)",
    topbar: "rgba(240,244,255,0.9)",
  },
};

// ─── Reusables ─────────────────────────────────────────────────────────────────
function GlassCard({ children, className = "", style = {}, onClick, t, ...rest }: {
  children: React.ReactNode; className?: string; style?: React.CSSProperties; onClick?: () => void; t: typeof tokens.dark;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-2xl transition-all duration-300 ${className}`}
      onClick={onClick}
      style={{
        background: t.surface,
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        border: `1px solid ${t.border}`,
        boxShadow: "0 8px 32px rgba(0,0,0,0.2), inset 0 1px 0 rgba(201,162,39,0.08)",
        ...style,
      }}
      {...rest}>
      {children}
    </div>
  );
}

function ProgressBar({ pct, color, height = 6 }: { pct: number; color: string; height?: number }) {
  return (
    <div className="w-full rounded-full overflow-hidden" style={{ height, background: "rgba(255,255,255,0.08)" }}>
      <div className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, boxShadow: `0 0 8px ${color}50` }} />
    </div>
  );
}

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span className="px-2 py-0.5 rounded-full text-xs font-semibold"
      style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}>{label}</span>
  );
}

// ─── Background ────────────────────────────────────────────────────────────────
function SceneBg({ theme }: { theme: Theme }) {
  const dark = theme === "dark";
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {/* Base gradient */}
      <div style={{
        position: "absolute", inset: 0,
        background: dark
          ? "radial-gradient(ellipse 70% 50% at 15% 20%, rgba(13,37,69,0.7) 0%, transparent 60%), radial-gradient(ellipse 60% 70% at 85% 80%, rgba(6,16,30,0.9) 0%, transparent 60%), radial-gradient(ellipse 40% 40% at 50% 50%, rgba(201,162,39,0.04) 0%, transparent 60%)"
          : "radial-gradient(ellipse 70% 50% at 15% 20%, rgba(200,220,255,0.6) 0%, transparent 60%), radial-gradient(ellipse 60% 70% at 85% 80%, rgba(180,210,255,0.4) 0%, transparent 60%)",
      }} />
      {/* Pirate map grid */}
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"
        style={{ opacity: dark ? 0.035 : 0.06, position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#c9a227" strokeWidth="0.6" />
          </pattern>
          <pattern id="subgrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.5" fill="#c9a227" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        <rect width="100%" height="100%" fill="url(#subgrid)" />
      </svg>
      {/* Orbs */}
      <div style={{ position: "absolute", top: "8%", left: "3%", width: 320, height: 320, borderRadius: "50%",
        background: `radial-gradient(circle, ${dark ? "rgba(201,162,39,0.07)" : "rgba(201,162,39,0.12)"} 0%, transparent 70%)`,
        animation: "float1 9s ease-in-out infinite" }} />
      <div style={{ position: "absolute", bottom: "15%", right: "5%", width: 420, height: 420, borderRadius: "50%",
        background: `radial-gradient(circle, ${dark ? "rgba(59,130,246,0.06)" : "rgba(59,130,246,0.1)"} 0%, transparent 70%)`,
        animation: "float2 12s ease-in-out infinite" }} />
      <div style={{ position: "absolute", top: "55%", left: "45%", width: 250, height: 250, borderRadius: "50%",
        background: `radial-gradient(circle, ${dark ? "rgba(168,85,247,0.04)" : "rgba(168,85,247,0.08)"} 0%, transparent 70%)`,
        animation: "float3 14s ease-in-out infinite" }} />
    </div>
  );
}

// ─── Compass Rose SVG ──────────────────────────────────────────────────────────
function CompassRose({ size = 80, spin = false, opacity = 1 }: { size?: number; spin?: boolean; opacity?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ opacity, animation: spin ? "compassSpin 12s linear infinite" : "none" }}>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#c9a227" strokeWidth="1" strokeDasharray="5 3" opacity="0.5" />
      <circle cx="50" cy="50" r="34" fill="none" stroke="#c9a227" strokeWidth="0.5" opacity="0.25" />
      <circle cx="50" cy="50" r="6" fill="#c9a227" opacity="0.9" />
      <circle cx="50" cy="50" r="3" fill="#06101e" />
      {[0,45,90,135,180,225,270,315].map((deg, i) => {
        const r = i % 2 === 0 ? 40 : 34;
        const w = i % 2 === 0 ? 1.5 : 0.7;
        const op = i % 2 === 0 ? 0.85 : 0.35;
        return <line key={i} x1="50" y1="50"
          x2={50 + r * Math.sin((deg * Math.PI) / 180)}
          y2={50 - r * Math.cos((deg * Math.PI) / 180)}
          stroke="#c9a227" strokeWidth={w} opacity={op} />;
      })}
      {["N","E","S","W"].map((d, i) => {
        const a = i * 90;
        return <text key={d} x={50 + 44 * Math.sin((a * Math.PI) / 180)} y={50 - 44 * Math.cos((a * Math.PI) / 180) + 3}
          textAnchor="middle" fill="#c9a227" fontSize="8" fontFamily="Cinzel,serif" fontWeight="700" opacity="0.9">{d}</text>;
      })}
      <polygon points="50,14 47,44 50,38 53,44" fill="#c9a227" opacity="0.95" />
      <polygon points="50,86 47,56 50,62 53,56" fill="#8ba4c0" opacity="0.7" />
      <polygon points="14,50 44,47 38,50 44,53" fill="#8ba4c0" opacity="0.6" />
      <polygon points="86,50 56,47 62,50 56,53" fill="#8ba4c0" opacity="0.6" />
    </svg>
  );
}

// ─── Ship Wave Illustration ────────────────────────────────────────────────────
function ShipIllustration() {
  return (
    <svg viewBox="0 0 520 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-lg mx-auto">
      {/* Ocean */}
      <ellipse cx="260" cy="240" rx="240" ry="30" fill="rgba(59,130,246,0.12)" />
      {/* Waves */}
      <path d="M20 240 Q80 225 140 240 Q200 255 260 240 Q320 225 380 240 Q440 255 500 240" stroke="rgba(59,130,246,0.4)" strokeWidth="2" fill="none" strokeLinecap="round" style={{animation:"wave 3s ease-in-out infinite"}}/>
      <path d="M40 250 Q100 235 160 250 Q220 265 280 250 Q340 235 400 250 Q460 265 510 250" stroke="rgba(59,130,246,0.25)" strokeWidth="1.5" fill="none" strokeLinecap="round" style={{animation:"wave 4s ease-in-out infinite reverse"}}/>
      {/* Hull */}
      <path d="M130 220 Q140 240 180 245 Q220 250 260 250 Q300 250 340 245 Q380 240 390 220 Z" fill="rgba(13,37,69,0.9)" stroke="#c9a227" strokeWidth="1.5"/>
      <path d="M145 220 L175 210 L345 210 L375 220 Z" fill="rgba(8,25,50,0.95)" stroke="#c9a227" strokeWidth="1"/>
      {/* Cabin */}
      <rect x="205" y="185" width="90" height="30" rx="4" fill="rgba(13,37,69,0.9)" stroke="#c9a227" strokeWidth="1"/>
      <rect x="215" y="190" width="20" height="15" rx="2" fill="rgba(201,162,39,0.2)" stroke="#c9a227" strokeWidth="0.8"/>
      <rect x="245" y="190" width="20" height="15" rx="2" fill="rgba(201,162,39,0.2)" stroke="#c9a227" strokeWidth="0.8"/>
      <rect x="275" y="190" width="20" height="15" rx="2" fill="rgba(201,162,39,0.2)" stroke="#c9a227" strokeWidth="0.8"/>
      {/* Mast */}
      <line x1="260" y1="60" x2="260" y2="210" stroke="#c9a227" strokeWidth="2.5"/>
      <line x1="200" y1="110" x2="260" y2="95" stroke="#c9a227" strokeWidth="1" opacity="0.6"/>
      <line x1="320" y1="110" x2="260" y2="95" stroke="#c9a227" strokeWidth="1" opacity="0.6"/>
      {/* Main sail */}
      <path d="M200 100 Q220 130 215 175 L260 165 L305 175 Q300 130 320 100 Z" fill="rgba(240,230,200,0.85)" stroke="#c9a227" strokeWidth="1"/>
      {/* Skull-and-crossbones motif on sail */}
      <circle cx="260" cy="135" r="12" fill="none" stroke="rgba(201,162,39,0.5)" strokeWidth="1"/>
      <circle cx="260" cy="133" r="6" fill="rgba(201,162,39,0.3)"/>
      <line x1="252" y1="143" x2="268" y2="149" stroke="rgba(201,162,39,0.5)" strokeWidth="1.2"/>
      <line x1="268" y1="143" x2="252" y2="149" stroke="rgba(201,162,39,0.5)" strokeWidth="1.2"/>
      {/* Top sail */}
      <path d="M225 80 Q240 98 255 95 L260 63 L265 95 Q275 98 295 80 Z" fill="rgba(240,230,200,0.7)" stroke="#c9a227" strokeWidth="1"/>
      {/* Flag */}
      <path d="M260 60 L285 68 L260 78 Z" fill="#c9a227" opacity="0.9" style={{animation:"flagWave 2s ease-in-out infinite"}}/>
      {/* Cannons */}
      <rect x="155" y="213" width="22" height="8" rx="3" fill="#c9a227" opacity="0.7"/>
      <rect x="343" y="213" width="22" height="8" rx="3" fill="#c9a227" opacity="0.7"/>
      {/* Anchor rope */}
      <path d="M175 245 Q170 255 165 265" stroke="#c9a227" strokeWidth="1" strokeDasharray="3 2" opacity="0.5"/>
      {/* Students silhouettes on deck */}
      {[220,245,270,295,320].map((x,i) => (
        <g key={i}>
          <circle cx={x} cy={200} r="5" fill={["#c9a227","#3b82f6","#a855f7","#22c55e","#f97316"][i]} opacity="0.9"/>
          <rect x={x-3} y={205} width="6" height="8" rx="1" fill={["#c9a227","#3b82f6","#a855f7","#22c55e","#f97316"][i]} opacity="0.7"/>
        </g>
      ))}
      {/* Stars */}
      {[[60,40],[430,50],[480,90],[80,120],[450,160]].map(([sx,sy],i) => (
        <circle key={i} cx={sx} cy={sy} r="1.5" fill="#f0e6c8" opacity={0.4 + i*0.1}
          style={{animation:`twinkle ${2+i*0.5}s ease-in-out infinite`}}/>
      ))}
    </svg>
  );
}

// ─── LOGIN PAGE ────────────────────────────────────────────────────────────────
function LoginPage({ onLogin, role, setRole, theme, setTheme }: {
  onLogin: () => void; role: Role; setRole: (r: Role) => void; theme: Theme; setTheme: (t: Theme) => void;
}) {
  const [sid, setSid] = useState("");
  const [pass, setPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const t = tokens[theme];
  const dark = theme === "dark";

  const handleLogin = () => {
    if (!role) { setError("Please select your crew type first!"); return; }
    if (!sid) { setError("Enter your Student ID to set sail!"); return; }
    setError(""); setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 1800);
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col" style={{ background: t.bg, fontFamily: "Inter,sans-serif" }}>
      <SceneBg theme={theme} />

      {/* Topbar */}
      <nav className="relative flex items-center justify-between px-6 py-4" style={{ zIndex: 10 }}>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#c9a227,#a07820)", boxShadow: "0 4px 14px rgba(201,162,39,0.45)" }}>
            <Anchor size={22} className="text-white" />
          </div>
          <div>
            <div className="text-xs font-mono tracking-widest" style={{ color: "#c9a227", fontSize: "0.6rem" }}>GRAND LINE</div>
            <div className="text-sm font-bold" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Institute of Navigation</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setTheme(dark ? "light" : "dark")}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
            style={{ background: t.surface, border: `1px solid ${t.border}`, color: t.sub }}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <div className="opacity-60"><CompassRose size={44} /></div>
        </div>
      </nav>

      {/* Main */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 relative" style={{ zIndex: 1 }}>
        <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center gap-10 lg:gap-20">

          {/* Left hero */}
          <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left">
            <ShipIllustration />
            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black mt-6 mb-4 leading-tight"
              style={{ fontFamily: "Cinzel,serif",
                background: dark ? "linear-gradient(135deg,#c9a227 0%,#f0e6c8 45%,#c9a227 100%)" : "linear-gradient(135deg,#a07820 0%,#0d2545 60%)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Grand Line<br />Student Portal
            </h1>
            <p className="text-base mb-8 max-w-md" style={{ color: t.sub }}>
              Chart your academic voyage across the Grand Line. Every class attended brings you one step closer to the treasure of knowledge.
            </p>
            <div className="flex gap-8">
              {[["2,400+","Students"],["98%","Uptime"],["6","Departments"]].map(([v,l]) => (
                <div key={l}>
                  <div className="text-2xl font-black" style={{ fontFamily: "Cinzel,serif", color: "#c9a227" }}>{v}</div>
                  <div className="text-xs tracking-wider" style={{ color: t.muted }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Login card */}
          <div className="w-full max-w-md">
            <GlassCard t={t} className="p-8">
              {/* Header */}
              <div className="flex flex-col items-center mb-7">
                <div className="mb-3"><CompassRose size={64} spin /></div>
                <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Welcome Aboard</h2>
                <p className="text-sm" style={{ color: t.sub }}>Sign in to continue your journey</p>
              </div>

              {/* Role selection */}
              <div className="mb-6">
                <p className="text-xs font-mono tracking-widest mb-3" style={{ color: "#c9a227" }}>SELECT YOUR CREW</p>
                <div className="grid grid-cols-2 gap-3">
                  {([["hosteller","Hosteller","⭕","On-campus crew"],["dayscholar","Day Scholar","🏠","Off-campus crew"]] as const).map(([val,label,icon,desc]) => (
                    <button key={val} onClick={() => setRole(val as Role)}
                      className="p-4 rounded-xl text-left transition-all duration-200"
                      style={{
                        border: `2px solid ${role === val ? "#c9a227" : t.border}`,
                        background: role === val ? "rgba(201,162,39,0.12)" : t.inputBg,
                        boxShadow: role === val ? "0 0 20px rgba(201,162,39,0.18)" : "none",
                        transform: role === val ? "translateY(-1px)" : "none",
                      }}>
                      <div className="text-2xl mb-1">{icon}</div>
                      <div className="text-sm font-bold mb-0.5" style={{ color: role === val ? "#c9a227" : t.text }}>{label}</div>
                      <div className="text-xs" style={{ color: t.muted }}>{desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Inputs */}
              <div className="space-y-4 mb-5">
                {[
                  { label: "STUDENT ID", val: sid, set: setSid, type: "text", ph: "" },
                ].map(({ label, val, set, type, ph }) => (
                  <div key={label}>
                    <label className="block text-xs font-mono tracking-widest mb-2" style={{ color: "#c9a227" }}>{label}</label>
                    <input type={type} value={val} onChange={e => set(e.target.value)}
                      placeholder={ph} onKeyDown={e => e.key === "Enter" && handleLogin()}
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                      style={{ background: t.inputBg, border: `1px solid ${t.border}`, color: t.text, fontFamily: "JetBrains Mono,monospace" }}
                      onFocus={e => e.target.style.borderColor = "#c9a22790"}
                      onBlur={e => e.target.style.borderColor = t.border} />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-mono tracking-widest mb-2" style={{ color: "#c9a227" }}>PASSWORD</label>
                  <div className="relative">
                    <input type={showPass ? "text" : "password"} value={pass} onChange={e => setPass(e.target.value)}
                      placeholder="Enter your password" onKeyDown={e => e.key === "Enter" && handleLogin()}
                      className="w-full px-4 py-3 pr-12 rounded-xl text-sm outline-none transition-all"
                      style={{ background: t.inputBg, border: `1px solid ${t.border}`, color: t.text, fontFamily: "JetBrains Mono,monospace" }}
                      onFocus={e => e.target.style.borderColor = "#c9a22790"}
                      onBlur={e => e.target.style.borderColor = t.border} />
                    <button onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                      style={{ color: t.muted }}>
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Remember + forgot */}
              <div className="flex items-center justify-between mb-5">
                <label className="flex items-center gap-2 cursor-pointer" onClick={() => setRemember(!remember)}>
                  <div className="w-4 h-4 rounded flex items-center justify-center transition-all"
                    style={{ border: `2px solid ${remember ? "#c9a227" : t.border}`, background: remember ? "#c9a227" : "transparent" }}>
                    {remember && <CheckCircle size={10} style={{ color: "#06101e" }} />}
                  </div>
                  <span className="text-xs" style={{ color: t.sub }}>Remember me</span>
                </label>
                <button className="text-xs transition-colors hover:text-amber-400" style={{ color: t.sub }}>Forgot Password?</button>
              </div>

              {/* Error */}
              {error && <div className="mb-4 text-xs px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>{error}</div>}

              {/* Submit */}
              <button onClick={handleLogin} disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2"
                style={{
                  fontFamily: "Cinzel,serif",
                  background: loading ? "rgba(201,162,39,0.4)" : "linear-gradient(135deg,#c9a227,#a07820)",
                  color: loading ? "rgba(6,16,30,0.5)" : "#06101e",
                  boxShadow: loading ? "none" : "0 8px 24px rgba(201,162,39,0.4)",
                  cursor: loading ? "not-allowed" : "pointer",
                  transform: loading ? "none" : "translateY(0)",
                }}>
                {loading
                  ? <><Compass size={16} style={{ animation: "compassSpin 0.8s linear infinite" }} /> Navigating...</>
                  : <><span>Set Sail</span><span>→</span></>}
              </button>

              <div className="mt-4 text-center">
                <button className="text-xs transition-colors hover:text-amber-400" style={{ color: t.muted }}>
                  Contact Administration
                </button>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ───────────────────────────────────────────────────────────────────
const navItems: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: "dashboard",  label: "Dashboard",  icon: Home },
  { id: "attendance", label: "Attendance", icon: BarChart2 },
  { id: "notices",    label: "Notices",    icon: Bell },
  { id: "profile",    label: "Profile",    icon: User },
  { id: "settings",   label: "Settings",   icon: Settings },
];

function Sidebar({ page, setPage, onLogout, role, open, setOpen, t }: {
  page: Page; setPage: (p: Page) => void; onLogout: () => void;
  role: Role; open: boolean; setOpen: (v: boolean) => void; t: typeof tokens.dark;
}) {
  const content = (
    <div className="h-full flex flex-col py-5 px-3">
      {/* Brand */}
      <div className="flex items-center gap-3 px-3 mb-8">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: "linear-gradient(135deg,#c9a227,#a07820)" }}>
          <Anchor size={17} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-mono tracking-widest leading-tight" style={{ color: "#c9a227", fontSize: "0.6rem" }}>GRAND LINE</div>
          <div className="text-sm font-bold truncate" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Portal</div>
        </div>
        <button className="lg:hidden" style={{ color: t.sub }} onClick={() => setOpen(false)}><X size={17} /></button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5">
        {navItems.map(({ id, label, icon: Icon }) => {
          const active = page === id;
          return (
            <button key={id} onClick={() => { setPage(id); setOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150"
              style={{
                background: active ? "rgba(201,162,39,0.12)" : "transparent",
                color: active ? "#c9a227" : t.sub,
                borderLeft: `3px solid ${active ? "#c9a227" : "transparent"}`,
              }}>
              <Icon size={17} />
              {label}
              {id === "notices" && <span className="ml-auto w-4 h-4 rounded-full text-xs flex items-center justify-center"
                style={{ background: "#ef4444", color: "white", fontSize: "0.6rem" }}>4</span>}
            </button>
          );
        })}
      </nav>

      {/* Role tag */}
      <div className="px-3 mb-3">
        <div className="flex items-center gap-2 py-1.5 px-3 rounded-lg"
          style={{ background: role === "hosteller" ? "rgba(34,197,94,0.08)" : "rgba(59,130,246,0.08)" }}>
          <div className="w-2 h-2 rounded-full" style={{ background: role === "hosteller" ? "#22c55e" : "#3b82f6",
            boxShadow: `0 0 6px ${role === "hosteller" ? "#22c55e" : "#3b82f6"}` }} />
          <span className="text-xs font-mono tracking-wider" style={{ color: role === "hosteller" ? "#22c55e" : "#3b82f6" }}>
            {role === "hosteller" ? "HOSTELLER" : "DAY SCHOLAR"}
          </span>
        </div>
      </div>

      {/* User */}
      <div className="border-t pt-4 px-1" style={{ borderColor: t.border }}>
        <div className="flex items-center gap-3 px-2 mb-2">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg flex-shrink-0"
            style={{ background: "linear-gradient(135deg,rgba(201,162,39,0.25),rgba(59,130,246,0.25))", border: `1px solid ${t.border}` }}>
            🏴‍☠️
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate" style={{ color: t.text }}>Monkey D. Luffy</div>
            <div className="text-xs truncate font-mono" style={{ color: t.sub }}>GL2024001</div>
          </div>
        </div>
        <button onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all duration-150"
          style={{ color: t.sub }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "#ef4444"; (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.08)"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = t.sub; (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
          <LogOut size={15} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden lg:block w-60 flex-shrink-0 h-screen sticky top-0"
        style={{ background: t.navBg, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderRight: `1px solid ${t.border}` }}>
        {content}
      </div>
      {open && (
        <div className="fixed inset-0 lg:hidden" style={{ zIndex: 60 }}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-64"
            style={{ background: t.navBg, backdropFilter: "blur(20px)", borderRight: `1px solid ${t.border}` }}>
            {content}
          </div>
        </div>
      )}
    </>
  );
}

// ─── BOTTOM NAV (mobile) ───────────────────────────────────────────────────────
function BottomNav({ page, setPage, t }: { page: Page; setPage: (p: Page) => void; t: typeof tokens.dark }) {
  const items = navItems.slice(0, 5);
  return (
    <div className="fixed bottom-0 left-0 right-0 lg:hidden flex items-center justify-around py-2 px-2"
      style={{ background: t.navBg, backdropFilter: "blur(20px)", borderTop: `1px solid ${t.border}`, zIndex: 30 }}>
      {items.map(({ id, label, icon: Icon }) => {
        const active = page === id;
        return (
          <button key={id} onClick={() => setPage(id)}
            className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all duration-150 min-w-0"
            style={{ color: active ? "#c9a227" : t.sub, background: active ? "rgba(201,162,39,0.1)" : "transparent" }}>
            <Icon size={20} />
            <span className="text-xs leading-none">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── DASHBOARD ─────────────────────────────────────────────────────────────────
function DashboardPage({ role, setPage, t }: { role: Role; setPage: (p: Page) => void; t: typeof tokens.dark }) {
  const overall = Math.round(subjects.reduce((s, x) => s + getPct(x.attended, x.total), 0) / subjects.length);
  const { rank, icon, color, bg } = getRank(overall);
  const radarData = subjects.map(s => ({ subject: s.short, A: getPct(s.attended, s.total) }));

  const qActions = [
    { label: "Academic Calendar", icon: Calendar, color: "#3b82f6" },
    { label: "Assignment Tracker", icon: ClipboardList, color: "#a855f7" },
    { label: "Attendance Report", icon: PieChart, color: "#c9a227" },
    { label: "Study Materials", icon: Library, color: "#22c55e" },
    { label: "Department Chat", icon: MessageCircle, color: "#f97316" },
    { label: "Hostel Services", icon: Home, color: "#06b6d4" },
  ];

  return (
    <div className="space-y-5 pb-20 lg:pb-6">
      {/* Welcome */}
      <GlassCard t={t} className="p-6 relative overflow-hidden">
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
          <CompassRose size={140} opacity={0.08} />
        </div>
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0"
            style={{ background: "linear-gradient(135deg,rgba(201,162,39,0.2),rgba(59,130,246,0.2))", border: `2px solid ${t.border}` }}>
            🏴‍☠️
          </div>
          <div className="flex-1">
            <div className="text-xs font-mono tracking-widest mb-1" style={{ color: "#c9a227" }}>WELCOME ABOARD, NAKAMA!</div>
            <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Monkey D. Luffy</h2>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm" style={{ color: t.sub }}>
              <span className="flex items-center gap-1.5"><Star size={12} style={{ color: "#c9a227" }} /> Semester 4</span>
              <span className="flex items-center gap-1.5"><Cpu size={12} style={{ color: "#3b82f6" }} /> CSE · Section B</span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: getColor(overall) }} />
                <span style={{ color: getColor(overall) }}>{overall}% Overall — {rank}</span>
              </span>
            </div>
          </div>
          <div className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold"
            style={{ background: bg, color, border: `1px solid ${color}30`, fontFamily: "Cinzel,serif" }}>
            {icon} {rank}
          </div>
        </div>
      </GlassCard>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Classes Attended", val: subjects.reduce((s,x)=>s+x.attended,0), icon: CheckCircle, color: "#22c55e" },
          { label: "Total Classes", val: subjects.reduce((s,x)=>s+x.total,0), icon: Calendar, color: "#3b82f6" },
          { label: "Subjects at Risk", val: subjects.filter(s=>getPct(s.attended,s.total)<75).length, icon: AlertTriangle, color: "#ef4444" },
          { label: "Perfect (≥90%)", val: subjects.filter(s=>getPct(s.attended,s.total)>=90).length, icon: Award, color: "#c9a227" },
        ].map(({ label, val, icon: Icon, color }) => (
          <GlassCard key={label} t={t} className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              <Icon size={18} style={{ color }} />
            </div>
            <div>
              <div className="text-2xl font-black leading-none mb-0.5" style={{ fontFamily: "Cinzel,serif", color }}>{val}</div>
              <div className="text-xs leading-tight" style={{ color: t.sub }}>{label}</div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Attendance gauge + radar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Circular gauge */}
        <GlassCard t={t} className="p-6 flex flex-col items-center justify-center">
          <div className="text-xs font-mono tracking-widest mb-4" style={{ color: "#c9a227" }}>OVERALL ATTENDANCE</div>
          <div className="relative w-36 h-36 mb-4">
            <svg viewBox="0 0 100 100" className="w-full h-full" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="9" />
              <circle cx="50" cy="50" r="42" fill="none"
                stroke={getColor(overall)} strokeWidth="9"
                strokeDasharray={`${2*Math.PI*42*overall/100} ${2*Math.PI*42*(1-overall/100)}`}
                strokeLinecap="round"
                style={{ transition: "stroke-dasharray 1s ease", filter: `drop-shadow(0 0 10px ${getColor(overall)}70)` }}
              />
              {/* 75% mark */}
              <circle cx={50+42*Math.sin(2*Math.PI*0.75)} cy={50-42*Math.cos(2*Math.PI*0.75)} r="2.5"
                fill="#f59e0b" opacity="0.9" style={{ transform: "rotate(90deg)", transformOrigin: "50px 50px" }}/>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-3xl font-black" style={{ fontFamily: "Cinzel,serif", color: getColor(overall) }}>{overall}%</div>
              <div className="text-xs" style={{ color: t.sub }}>attendance</div>
            </div>
          </div>
          <div className="text-2xl mb-1">{icon}</div>
          <div className="text-sm font-bold" style={{ fontFamily: "Cinzel,serif", color }}>{rank}</div>
          <div className="mt-3 text-xs text-center" style={{ color: t.muted }}>
            {overall >= 75 ? `You can miss ${subjects.reduce((s,x)=>s+canBunk(x.attended,x.total),0)} more classes` : "Attend more to reach safety!"}
          </div>
        </GlassCard>

        {/* Radar chart */}
        <GlassCard t={t} className="p-5 md:col-span-2">
          <div className="text-xs font-mono tracking-widest mb-3" style={{ color: "#c9a227" }}>SUBJECT RADAR</div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
              <PolarGrid stroke={t.border} />
              <PolarAngleAxis dataKey="subject" tick={{ fill: t.sub, fontSize: 11, fontFamily: "JetBrains Mono" }} />
              <Radar name="Attendance" dataKey="A" stroke="#c9a227" fill="#c9a227" fillOpacity={0.15} dot={{ fill: "#c9a227", r: 3 }} />
              <Tooltip contentStyle={{ background: t.navBg, border: `1px solid ${t.border}`, borderRadius: 10, color: t.text }}
                formatter={(v) => [`${v}%`, "Attendance"]} />
            </RadarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Monthly trend */}
      <GlassCard t={t} className="p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="text-xs font-mono tracking-widest mb-1" style={{ color: "#c9a227" }}>MONTHLY TREND</div>
            <h3 className="text-lg font-bold" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Attendance Overview</h3>
          </div>
          <TrendingUp size={20} style={{ color: "#c9a227" }} />
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={monthlyData}>
            <defs>
              <linearGradient id="areaGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c9a227" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#c9a227" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="month" tick={{ fill: t.sub, fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
            <YAxis domain={[60,100]} tick={{ fill: t.sub, fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: t.navBg, border: `1px solid ${t.border}`, borderRadius: 12, color: t.text }}
              formatter={v => [`${v}%`,"Attendance"]} />
            <Area type="monotone" dataKey="attendance" stroke="#c9a227" strokeWidth={2.5} fill="url(#areaGold)"
              dot={{ fill: "#c9a227", r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: "#c9a227" }} />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* Subject cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-mono tracking-widest" style={{ color: "#c9a227" }}>SUBJECT ATTENDANCE</div>
          <button onClick={() => setPage("attendance")} className="text-xs flex items-center gap-1 transition-colors hover:text-amber-400"
            style={{ color: t.sub }}>View all <ChevronRight size={13} /></button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {subjects.map(sub => {
            const p = getPct(sub.attended, sub.total);
            const c = getColor(p);
            const Icon = sub.icon;
            return (
              <GlassCard key={sub.id} t={t} className="p-4 cursor-pointer"
                style={{ transition: "all 0.2s" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = t.borderHover; (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = t.border; (e.currentTarget as HTMLElement).style.transform = "none"; }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: `${sub.color}18`, border: `1px solid ${sub.color}28` }}>
                      <Icon size={15} style={{ color: sub.color }} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold leading-tight" style={{ color: t.text }}>{sub.emoji} {sub.name}</div>
                    </div>
                  </div>
                  <Badge label={getLabel(p)} color={c} />
                </div>
                <div className="flex items-end justify-between mb-2">
                  <div className="text-xs font-mono" style={{ color: t.sub }}>{sub.attended}/{sub.total} classes</div>
                  <div className="text-2xl font-black" style={{ fontFamily: "Cinzel,serif", color: c }}>{p}%</div>
                </div>
                <ProgressBar pct={p} color={c} />
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <div className="text-xs font-mono tracking-widest mb-4" style={{ color: "#c9a227" }}>QUICK ACTIONS</div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {qActions.map(({ label, icon: Icon, color }) => (
            <GlassCard key={label} t={t} className="p-3 flex flex-col items-center gap-2 cursor-pointer"
              style={{ transition: "all 0.2s", textAlign: "center" }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = "translateY(-3px)"; el.style.boxShadow = `0 12px 28px ${color}20`; el.style.borderColor = `${color}40`; }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = "none"; el.style.boxShadow = ""; el.style.borderColor = t.border; }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div className="text-xs font-medium leading-tight" style={{ color: t.sub }}>{label}</div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── ATTENDANCE PAGE ───────────────────────────────────────────────────────────
function AttendancePage({ t }: { t: typeof tokens.dark }) {
  const [editSub, setEditSub] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Record<string, {a:number,total:number}>>({});

  const getData = (sub: typeof subjects[0]) => {
    const ov = overrides[sub.id];
    return ov ? { ...sub, attended: ov.a, total: ov.total } : sub;
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-6">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-xs font-mono tracking-widest mb-1" style={{ color: "#c9a227" }}>LOGBOOK</div>
          <h2 className="text-2xl font-bold" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Attendance Details</h2>
        </div>
      </div>

      {/* Detailed cards */}
      <div className="space-y-3">
        {subjects.map(sub => {
          const d = getData(sub);
          const p = getPct(d.attended, d.total);
          const c = getColor(p);
          const need = classesNeeded(d.attended, d.total);
          const bunk = canBunk(d.attended, d.total);
          const Icon = sub.icon;
          const editing = editSub === sub.id;

          return (
            <GlassCard key={sub.id} t={t} className="p-5">
              <div className="flex flex-col gap-3">
                {/* Top row */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${sub.color}18`, border: `1px solid ${sub.color}28` }}>
                      <Icon size={18} style={{ color: sub.color }} />
                    </div>
                    <div>
                      <div className="text-sm font-bold" style={{ color: t.text }}>{sub.emoji} {sub.name}</div>
                      <div className="text-xs font-mono" style={{ color: t.sub }}>{d.attended}/{d.total} · missed {d.total - d.attended}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-2xl font-black" style={{ fontFamily: "Cinzel,serif", color: c }}>{p}%</div>
                    <button onClick={() => setEditSub(editing ? null : sub.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                      style={{ background: editing ? "rgba(201,162,39,0.2)" : `${t.surface}`, border: `1px solid ${t.border}`, color: t.sub }}>
                      <Calculator size={14} />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                <ProgressBar pct={p} color={c} height={8} />

                {/* Status row */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Badge label={getLabel(p)} color={c} />
                    {need > 0
                      ? <span style={{ color: "#f59e0b" }}>⚠ Attend {need} more to reach 75%</span>
                      : <span style={{ color: "#22c55e" }}>✓ Can bunk {bunk} more safely</span>}
                  </div>
                  <span className="font-mono" style={{ color: t.muted }}>75% = {Math.ceil(d.total * 0.75)} classes</span>
                </div>

                {/* Calculator panel */}
                {editing && (
                  <div className="pt-3 border-t" style={{ borderColor: t.border }}>
                    <div className="text-xs font-mono tracking-widest mb-3" style={{ color: "#c9a227" }}>ATTENDANCE CALCULATOR</div>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Attended", key: "a" as const, val: overrides[sub.id]?.a ?? sub.attended },
                        { label: "Total", key: "total" as const, val: overrides[sub.id]?.total ?? sub.total },
                      ].map(({ label, key, val }) => (
                        <div key={key}>
                          <div className="text-xs mb-1.5" style={{ color: t.sub }}>{label}</div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => setOverrides(prev => ({
                              ...prev, [sub.id]: { a: prev[sub.id]?.a ?? sub.attended, total: prev[sub.id]?.total ?? sub.total, [key]: Math.max(0, val-1) }
                            }))} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                              style={{ background: `${t.inputBg}`, border: `1px solid ${t.border}`, color: t.sub }}>
                              <ChevronDown size={13} />
                            </button>
                            <span className="flex-1 text-center font-mono font-bold" style={{ color: t.text }}>{val}</span>
                            <button onClick={() => setOverrides(prev => ({
                              ...prev, [sub.id]: { a: prev[sub.id]?.a ?? sub.attended, total: prev[sub.id]?.total ?? sub.total, [key]: val+1 }
                            }))} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                              style={{ background: `${t.inputBg}`, border: `1px solid ${t.border}`, color: t.sub }}>
                              <ChevronUp size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    {/* Treasure meter */}
                    <div className="mt-3 p-3 rounded-xl" style={{ background: "rgba(201,162,39,0.06)", border: "1px solid rgba(201,162,39,0.12)" }}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span style={{ color: "#c9a227" }}>🗺 Progress to 75%</span>
                        <span className="font-mono" style={{ color: c }}>{p}% / 75%</span>
                      </div>
                      <ProgressBar pct={Math.min(100, (p / 75) * 100)} color={c} height={10} />
                    </div>
                  </div>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Bar chart */}
      <GlassCard t={t} className="p-6">
        <div className="text-xs font-mono tracking-widest mb-1" style={{ color: "#c9a227" }}>SUBJECT COMPARISON</div>
        <h3 className="text-lg font-bold mb-5" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Attendance vs 75% Threshold</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={subjects.map(s => ({ name: s.short, pct: getPct(s.attended,s.total), color: getColor(getPct(s.attended,s.total)) }))} barSize={32}>
            <defs>
              {subjects.map(s => {
                const p = getPct(s.attended, s.total);
                const c = getColor(p);
                return (
                  <linearGradient key={s.id} id={`bar_${s.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={c} stopOpacity={0.9} />
                    <stop offset="100%" stopColor={c} stopOpacity={0.4} />
                  </linearGradient>
                );
              })}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: t.sub, fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
            <YAxis domain={[0,100]} tick={{ fill: t.sub, fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: t.navBg, border: `1px solid ${t.border}`, borderRadius: 12, color: t.text }}
              formatter={(v) => [`${v}%`, "Attendance"]} />
            <Bar dataKey="pct" radius={[6,6,0,0]}>
              {subjects.map(s => <Cell key={s.id} fill={`url(#bar_${s.id})`} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-end gap-2 mt-2">
          <div className="w-8 border-t-2 border-dashed" style={{ borderColor: "#f59e0b" }} />
          <span className="text-xs font-mono" style={{ color: "#f59e0b" }}>75% minimum threshold</span>
        </div>
      </GlassCard>

      {/* Rank reference */}
      <GlassCard t={t} className="p-6">
        <div className="text-xs font-mono tracking-widest mb-4" style={{ color: "#c9a227" }}>CREW RANK SYSTEM</div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { icon:"👑", rank:"Pirate King", range:"95%+",   color:"#c9a227" },
            { icon:"⚓", rank:"Yonko",       range:"85–94%", color:"#a855f7" },
            { icon:"🏴‍☠️", rank:"Captain",   range:"75–84%", color:"#3b82f6" },
            { icon:"⚔️", rank:"Crew Member", range:"65–74%", color:"#22c55e" },
            { icon:"🌊", rank:"Lost at Sea", range:"<65%",   color:"#ef4444" },
          ].map(r => (
            <div key={r.rank} className="flex flex-col items-center p-3 rounded-xl text-center"
              style={{ background: `${r.color}0e`, border: `1px solid ${r.color}20` }}>
              <div className="text-2xl mb-1">{r.icon}</div>
              <div className="text-xs font-bold mb-0.5" style={{ fontFamily: "Cinzel,serif", color: r.color }}>{r.rank}</div>
              <div className="text-xs font-mono" style={{ color: t.sub }}>{r.range}</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

// ─── NOTICES PAGE ──────────────────────────────────────────────────────────────
function NoticesPage({ role, t }: { role: Role; t: typeof tokens.dark }) {
  const [expandD, setExpandD] = useState<number|null>(null);
  const [expandH, setExpandH] = useState<number|null>(null);
  const [filter, setFilter] = useState("All");
  const priorities = ["All","high","medium","low"];

  const catColor: Record<string,string> = { Exam:"#ef4444", Assignment:"#f97316", Placement:"#3b82f6", Lab:"#a855f7", Mess:"#22c55e", Maintenance:"#f59e0b", Curfew:"#ef4444", Utility:"#06b6d4" };
  const filtered = filter === "All" ? deptNotices : deptNotices.filter(n => n.priority === filter);

  return (
    <div className="space-y-5 pb-20 lg:pb-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs font-mono tracking-widest mb-1" style={{ color: "#c9a227" }}>BULLETIN BOARD</div>
          <h2 className="text-2xl font-bold" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Recent Notices</h2>
        </div>
        <div className="flex gap-2">
          {priorities.map(p => (
            <button key={p} onClick={() => setFilter(p)}
              className="px-3 py-1 rounded-xl text-xs font-medium transition-all"
              style={{
                background: filter === p ? "rgba(201,162,39,0.15)" : t.surface,
                color: filter === p ? "#c9a227" : t.sub,
                border: `1px solid ${filter === p ? "rgba(201,162,39,0.4)" : t.border}`,
              }}>
              {p.charAt(0).toUpperCase()+p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Dept notices */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Shield size={15} style={{ color: "#c9a227" }} />
            <span className="text-sm font-bold" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Department Notices</span>
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs ml-auto"
              style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
              {filtered.length}
            </span>
          </div>
          <div className="space-y-2.5">
            {filtered.map(n => (
              <GlassCard key={n.id} t={t} className="p-4 cursor-pointer"
                onClick={() => setExpandD(expandD === n.id ? null : n.id)}
                style={{ transition: "all 0.2s" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = t.borderHover}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = t.border}>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: `${catColor[n.category]||"#c9a227"}15`, border: `1px solid ${catColor[n.category]||"#c9a227"}25` }}>
                    <FileText size={15} style={{ color: catColor[n.category]||"#c9a227" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold mb-1 leading-tight" style={{ color: t.text }}>{n.title}</div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono flex items-center gap-1" style={{ color: t.muted }}>
                        <Clock size={10} />{n.date}
                      </span>
                      <Badge label={n.category} color={catColor[n.category]||"#c9a227"} />
                      <Badge label={n.priority} color={n.priority==="high"?"#ef4444":n.priority==="medium"?"#f59e0b":"#22c55e"} />
                    </div>
                    {expandD === n.id && (
                      <p className="text-xs mt-3 pt-3 leading-relaxed border-t" style={{ color: t.sub, borderColor: t.border }}>{n.desc}</p>
                    )}
                  </div>
                  <ChevronRight size={15} style={{ color: t.muted, flexShrink: 0, transform: expandD===n.id?"rotate(90deg)":"none", transition:"transform 0.2s" }} />
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Hostel notices */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Home size={15} style={{ color: role==="hosteller"?"#22c55e":t.sub }} />
            <span className="text-sm font-bold" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Hostel Notices</span>
          </div>
          {role === "hosteller" ? (
            <div className="space-y-2.5">
              {hostelNotices.map(n => {
                const Icon = n.icon;
                return (
                  <GlassCard key={n.id} t={t} className="p-4 cursor-pointer"
                    onClick={() => setExpandH(expandH === n.id ? null : n.id)}
                    style={{ transition: "all 0.2s" }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = `${n.color}60`}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = t.border}>
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: `${n.color}15`, border: `1px solid ${n.color}25` }}>
                        <Icon size={15} style={{ color: n.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold mb-1 leading-tight" style={{ color: t.text }}>{n.title}</div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono flex items-center gap-1" style={{ color: t.muted }}>
                            <Clock size={10} />{n.date}
                          </span>
                          <Badge label={n.category} color={n.color} />
                        </div>
                        {expandH === n.id && (
                          <p className="text-xs mt-3 pt-3 leading-relaxed border-t" style={{ color: t.sub, borderColor: t.border }}>{n.desc}</p>
                        )}
                      </div>
                      <ChevronRight size={15} style={{ color: t.muted, flexShrink: 0, transform: expandH===n.id?"rotate(90deg)":"none", transition:"transform 0.2s" }} />
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          ) : (
            <GlassCard t={t} className="p-10 flex flex-col items-center justify-center text-center">
              <div className="text-5xl mb-4">🌊</div>
              <div className="text-base font-bold mb-2" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Lost at Sea</div>
              <div className="text-sm" style={{ color: t.sub }}>Hostel notices are unavailable<br />for Day Scholars.</div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── PROFILE PAGE ──────────────────────────────────────────────────────────────
function ProfilePage({ role, onLogout, t }: { role: Role; onLogout: () => void; t: typeof tokens.dark }) {
  const overall = Math.round(subjects.reduce((s,x)=>s+getPct(x.attended,x.total),0)/subjects.length);
  const { rank, icon, color, bg } = getRank(overall);
  const [editing, setEditing] = useState(false);

  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-2xl">
      <div>
        <div className="text-xs font-mono tracking-widest mb-1" style={{ color: "#c9a227" }}>CREW MANIFEST</div>
        <h2 className="text-2xl font-bold" style={{ fontFamily: "Cinzel,serif", color: t.text }}>My Profile</h2>
      </div>

      {/* Profile hero */}
      <GlassCard t={t} className="p-7">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="relative flex-shrink-0">
            <div className="w-28 h-28 rounded-3xl flex items-center justify-center text-5xl"
              style={{ background: "linear-gradient(135deg,rgba(201,162,39,0.2),rgba(59,130,246,0.2))", border: `2px solid ${t.border}` }}>
              🏴‍☠️
            </div>
            <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full flex items-center justify-center text-base"
              style={{ background: "#c9a227", border: `2px solid ${t.bg}`, boxShadow: "0 4px 12px rgba(201,162,39,0.4)" }}>
              {icon}
            </div>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-2xl font-bold mb-1" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Monkey D. Luffy</h3>
            <div className="text-sm font-mono mb-3" style={{ color: t.sub }}>Roll No: GL2024001</div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl text-sm font-bold mb-5"
              style={{ background: bg, color, border: `1px solid ${color}30`, fontFamily: "Cinzel,serif" }}>
              {icon} {rank}
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {[
                ["Semester","4th Semester"],
                ["Branch","CSE"],
                ["Section","Section B"],
                ["Year","3rd Year"],
                ["Status", role==="hosteller"?"Hosteller":"Day Scholar"],
                ["Batch","2022–2026"],
              ].map(([lbl,val]) => (
                <div key={lbl}>
                  <div className="text-xs font-mono tracking-wider mb-0.5" style={{ color: "#c9a227", fontSize: "0.6rem" }}>{lbl.toUpperCase()}</div>
                  <div className="font-medium" style={{ color: t.text }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Overall Attendance", val: `${overall}%`, color: getColor(overall) },
          { label: "Classes Attended", val: subjects.reduce((s,x)=>s+x.attended,0), color: "#3b82f6" },
          { label: "Subjects Safe", val: subjects.filter(s=>getPct(s.attended,s.total)>=75).length, color: "#22c55e" },
        ].map(stat => (
          <GlassCard key={stat.label} t={t} className="p-4 text-center">
            <div className="text-2xl font-black mb-1" style={{ fontFamily: "Cinzel,serif", color: stat.color }}>{stat.val}</div>
            <div className="text-xs leading-tight" style={{ color: t.sub }}>{stat.label}</div>
          </GlassCard>
        ))}
      </div>

      {/* Attendance subject mini-list */}
      <GlassCard t={t} className="p-5">
        <div className="text-xs font-mono tracking-widest mb-3" style={{ color: "#c9a227" }}>SUBJECT SUMMARY</div>
        <div className="space-y-3">
          {subjects.map(sub => {
            const p = getPct(sub.attended, sub.total);
            const c = getColor(p);
            return (
              <div key={sub.id} className="flex items-center gap-3">
                <div className="text-base w-6 text-center">{sub.emoji}</div>
                <div className="text-xs font-medium flex-shrink-0 w-24 truncate" style={{ color: t.text }}>{sub.short}</div>
                <div className="flex-1"><ProgressBar pct={p} color={c} height={5} /></div>
                <div className="text-xs font-mono font-bold w-10 text-right" style={{ color: c }}>{p}%</div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={() => setEditing(!editing)}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl font-bold text-sm transition-all duration-200"
          style={{ background: "rgba(201,162,39,0.12)", border: `1px solid rgba(201,162,39,0.3)`, color: "#c9a227", fontFamily: "Cinzel,serif" }}>
          <Edit3 size={15} /> Edit Profile
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl font-bold text-sm transition-all duration-200"
          style={{ background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.3)", color: "#3b82f6", fontFamily: "Cinzel,serif" }}>
          <Download size={15} /> Download Report
        </button>
        <button onClick={onLogout}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl font-bold text-sm transition-all duration-200"
          style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontFamily: "Cinzel,serif" }}>
          <LogOut size={15} /> Logout
        </button>
      </div>
    </div>
  );
}

// ─── SETTINGS PAGE ─────────────────────────────────────────────────────────────
function SettingsPage({ theme, setTheme, role, t }: { theme: Theme; setTheme: (t: Theme) => void; role: Role; t: typeof tokens.dark }) {
  const [notifDept, setNotifDept] = useState(true);
  const [notifHostel, setNotifHostel] = useState(role === "hosteller");
  const [notifExam, setNotifExam] = useState(true);
  const [lang, setLang] = useState("English");

  const Toggle = ({ on, set }: { on: boolean; set: (v: boolean) => void }) => (
    <button onClick={() => set(!on)} className="w-12 h-6 rounded-full relative transition-all duration-200 flex-shrink-0"
      style={{ background: on ? "linear-gradient(135deg,#c9a227,#a07820)" : "rgba(255,255,255,0.1)", border: `1px solid ${on ? "#c9a22780" : t.border}` }}>
      <div className="w-4 h-4 rounded-full absolute top-0.5 transition-all duration-200"
        style={{ background: "white", left: on ? "calc(100% - 1.25rem)" : "0.125rem", boxShadow: "0 1px 4px rgba(0,0,0,0.3)" }} />
    </button>
  );

  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-2xl">
      <div>
        <div className="text-xs font-mono tracking-widest mb-1" style={{ color: "#c9a227" }}>SHIP SETTINGS</div>
        <h2 className="text-2xl font-bold" style={{ fontFamily: "Cinzel,serif", color: t.text }}>Settings</h2>
      </div>

      {/* Appearance */}
      <GlassCard t={t} className="p-5">
        <div className="text-xs font-mono tracking-widest mb-4" style={{ color: "#c9a227" }}>APPEARANCE</div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm font-semibold mb-0.5" style={{ color: t.text }}>Theme</div>
            <div className="text-xs" style={{ color: t.sub }}>Switch between Dark Ocean and Light Sea</div>
          </div>
          <div className="flex items-center gap-2 p-1 rounded-xl" style={{ background: t.inputBg, border: `1px solid ${t.border}` }}>
            {(["dark","light"] as Theme[]).map(th => (
              <button key={th} onClick={() => setTheme(th)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{ background: theme===th?"linear-gradient(135deg,#c9a227,#a07820)":"transparent", color: theme===th?"#06101e":t.sub }}>
                {th==="dark" ? <Moon size={13} /> : <Sun size={13} />}
                {th.charAt(0).toUpperCase()+th.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard t={t} className="p-5">
        <div className="text-xs font-mono tracking-widest mb-4" style={{ color: "#c9a227" }}>NOTIFICATIONS</div>
        <div className="space-y-4">
          {[
            { label: "Department Notices", desc: "New announcements from faculty", on: notifDept, set: setNotifDept },
            { label: "Hostel Notices", desc: "Mess, maintenance & utility updates", on: notifHostel, set: setNotifHostel },
            { label: "Exam Reminders", desc: "Internal exam & assignment alerts", on: notifExam, set: setNotifExam },
          ].map(({ label, desc, on, set }) => (
            <div key={label} className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold mb-0.5" style={{ color: t.text }}>{label}</div>
                <div className="text-xs" style={{ color: t.sub }}>{desc}</div>
              </div>
              <Toggle on={on} set={set} />
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Account */}
      <GlassCard t={t} className="p-5">
        <div className="text-xs font-mono tracking-widest mb-4" style={{ color: "#c9a227" }}>ACCOUNT</div>
        <div className="space-y-3">
          {["Change Password","Privacy Settings","Data & Storage","Help & Support"].map(item => (
            <button key={item} className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl transition-all"
              style={{ color: t.text }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = t.surfaceHover}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
              <span className="text-sm">{item}</span>
              <ChevronRight size={15} style={{ color: t.muted }} />
            </button>
          ))}
        </div>
      </GlassCard>

      <div className="text-center text-xs font-mono" style={{ color: t.muted }}>
        Grand Line Student Portal v2.0 · AY 2024–2026
      </div>
    </div>
  );
}

// ─── ROOT ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState<Page>("login");
  const [role, setRole] = useState<Role>(null);
  const [theme, setTheme] = useState<Theme>("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const t = tokens[theme];

  const handleLogin = () => setPage("dashboard");
  const handleLogout = () => { setPage("login"); setRole(null); };

  const pageTitles: Record<Page,string> = {
    login: "", dashboard: "Dashboard", attendance: "Attendance", notices: "Notices", profile: "Profile", settings: "Settings",
  };

  if (page === "login") {
    return (
      <>
        <LoginPage onLogin={handleLogin} role={role} setRole={setRole} theme={theme} setTheme={setTheme} />
        <GlobalStyles />
      </>
    );
  }

  return (
    <div className="min-h-screen flex" style={{ background: t.bg, fontFamily: "Inter,sans-serif" }}>
      <SceneBg theme={theme} />
      <Sidebar page={page} setPage={setPage} onLogout={handleLogout} role={role} open={menuOpen} setOpen={setMenuOpen} t={t} />

      <div className="flex-1 flex flex-col min-h-screen min-w-0 relative" style={{ zIndex: 1 }}>
        {/* Topbar */}
        <div className="sticky top-0 flex items-center gap-4 px-4 sm:px-6 py-4 border-b"
          style={{ background: t.topbar, backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)", borderColor: t.border, zIndex: 20 }}>
          <button className="lg:hidden" style={{ color: t.sub }} onClick={() => setMenuOpen(true)}>
            <Menu size={22} />
          </button>
          <div>
            <div className="text-xs font-mono tracking-widest leading-none" style={{ color: "#c9a227", fontSize: "0.6rem" }}>GRAND LINE PORTAL</div>
            <h1 className="text-lg font-bold leading-tight" style={{ fontFamily: "Cinzel,serif", color: t.text }}>{pageTitles[page]}</h1>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:block text-xs font-mono" style={{ color: t.muted }}>
              {new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}
            </div>
            <button onClick={() => setTheme(theme==="dark"?"light":"dark")}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
              style={{ background: t.surface, border: `1px solid ${t.border}`, color: t.sub }}>
              {theme==="dark" ? <Sun size={15}/> : <Moon size={15}/>}
            </button>
            <button onClick={() => setPage("notices")} className="relative">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: t.surface, border: `1px solid ${t.border}`, color: t.sub }}>
                <Bell size={15} />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white" style={{ background: "#ef4444", fontSize: "0.55rem" }}>4</div>
            </button>
            <div className="w-2 h-2 rounded-full" style={{ background: "#22c55e", boxShadow: "0 0 8px #22c55e" }} />
          </div>
        </div>

        {/* Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {page === "dashboard"  && <DashboardPage  role={role} setPage={setPage} t={t} />}
          {page === "attendance" && <AttendancePage  t={t} />}
          {page === "notices"    && <NoticesPage    role={role} t={t} />}
          {page === "profile"    && <ProfilePage    role={role} onLogout={handleLogout} t={t} />}
          {page === "settings"   && <SettingsPage   theme={theme} setTheme={setTheme} role={role} t={t} />}
        </main>
      </div>

      <BottomNav page={page} setPage={setPage} t={t} />
      <GlobalStyles />
    </div>
  );
}

function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
      @keyframes compassSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes float1 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(18px,-28px); } }
      @keyframes float2 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(-22px,18px); } }
      @keyframes float3 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(12px,22px); } }
      @keyframes wave { 0%,100% { d: path("M20 240 Q80 225 140 240 Q200 255 260 240 Q320 225 380 240 Q440 255 500 240"); } 50% { d: path("M20 240 Q80 255 140 240 Q200 225 260 240 Q320 255 380 240 Q440 225 500 240"); } }
      @keyframes flagWave { 0%,100% { transform: scaleX(1); } 50% { transform: scaleX(0.8) skewY(-5deg); } }
      @keyframes twinkle { 0%,100% { opacity: 0.3; } 50% { opacity: 1; } }
      * { scrollbar-width: none; }
      *::-webkit-scrollbar { display: none; }
    `}</style>
  );
}
