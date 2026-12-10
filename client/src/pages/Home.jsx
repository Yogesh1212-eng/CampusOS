import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import {
  Users,
  Calendar,
  BookOpen,
  Bell,
  MapPin,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  SearchCheck,
  Award,
  Bot,
  Briefcase,
  FileCheck2,
  MessageSquare,
  Rocket,
} from "lucide-react";

const modules = [
  {
    title: "BBD Campus Map",
    desc: "Explore interactive 3D map of BBDNIIT, BBDITM, Auditorium, Stadium, Hostels & Labs.",
    icon: MapPin,
    tone: "blue",
    path: "/map",
  },
  {
    title: "Clubs & Societies",
    desc: "Explore GDG on Campus, Rangbhoomi, Musical, Beauty & technical clubs.",
    icon: Users,
    tone: "red",
    path: "/clubs",
  },
  {
    title: "Event Registration",
    desc: "Register for fests, workshops, and download instant QR entry passes.",
    icon: Calendar,
    tone: "blue",
    path: "/events",
  },
  {
    title: "Notices & Circulars",
    desc: "Official BBDNIIT announcements, exam schedules & pinned updates.",
    icon: Bell,
    tone: "red",
    path: "/notices",
  },
  {
    title: "Academic Hub",
    desc: "Access semester notes, branch resources & AKTU study materials.",
    icon: BookOpen,
    tone: "blue",
    path: "/academics",
  },
  {
    title: "Faculty Hub",
    desc: "Faculty portal for sharing lecture notes, circulars & academic mentoring.",
    icon: GraduationCap,
    tone: "red",
    path: "/faculty",
  },
];

const upcomingFeatures = [
  {
    title: "Campus Marketplace",
    desc: "Buy, sell, or exchange engineering books, calculators, lab coats & hostel essentials safely within BBDNIIT.",
    icon: ShoppingBag,
    tone: "blue",
  },
  {
    title: "Lost & Found",
    desc: "Report misplaced ID cards, gadgets, or notebooks on campus and verify rightful owners quickly.",
    icon: SearchCheck,
    tone: "red",
  },
  {
    title: "Achievement Wall",
    desc: "Celebrate student hackathon wins, research papers, sports medals & coding milestones across campus.",
    icon: Award,
    tone: "blue",
  },
  {
    title: "AI Campus Chatbot",
    desc: "24/7 AI assistant trained on BBDNIIT notices, AKTU syllabus, lab locations & event schedules.",
    icon: Bot,
    tone: "red",
  },
  {
    title: "Placement Hub",
    desc: "Track Training & Placement drives, company eligibility criteria, interview experiences & prep material.",
    icon: Briefcase,
    tone: "blue",
  },
  {
    title: "Campus Policy",
    desc: "Centralized digital handbook for attendance rules, hostel guidelines, anti-ragging & exam norms.",
    icon: FileCheck2,
    tone: "red",
  },
  {
    title: "Campus Forum & Discussions",
    desc: "Peer-to-peer Q&A threads for coding doubts, project teammates, AKTU exam prep & campus ideas.",
    icon: MessageSquare,
    tone: "blue",
  },
];

const Building3DTilt = ({ children }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: (-relY * 14).toFixed(2),
      y: (relX * 16).toFixed(2),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition:
          tilt.x === 0 && tilt.y === 0
            ? "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)"
            : "transform 0.08s ease-out",
        transformStyle: "preserve-3d",
      }}
      className="w-full cursor-pointer select-none"
    >
      {children}
    </div>
  );
};

const Home = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
      {/* FULL-VIEWPORT HERO WRAPPER */}
      <div className="min-h-[calc(100vh-5rem)] flex flex-col justify-center pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="glass-panel-3d rounded-[2rem] min-h-[calc(100vh-10rem)] p-7 sm:p-10 lg:px-12 lg:py-14 animate-fade-up grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/30 shadow-sm mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#f41f4e]" />
              BBDNIIT Centralized Campus Ecosystem
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-black tracking-tight text-[#0f172a] leading-[1.12]">
              One Unified Platform for{" "}
              <span className="text-[#1d63ff] drop-shadow-sm">Students,</span>{" "}
              <span className="text-[#f41f4e] drop-shadow-sm">
                Clubs & Faculty.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#475569] mt-4 leading-relaxed max-w-xl">
              Manage club activities, register for events with instant QR tickets,
              access study materials, and stay updated with official BBDNIIT
              circulars—all inside one 3D smart workspace.
            </p>

            {/* Compact Single-Line 5-Role Access Control Pill */}
            <div className="mt-5 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/80 border border-[#f41f4e]/25 shadow-sm max-w-full">
              <div className="w-6 h-6 rounded-lg bg-[#f41f4e] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <p className="text-[11px] sm:text-xs leading-snug">
                <span className="font-extrabold uppercase tracking-wider text-[#f41f4e] mr-1.5">
                  5-Role Access:
                </span>
                <span className="font-bold text-[#0f172a]">
                  Student • Faculty • Club Admin • Admin • Super Admin
                </span>
              </p>
            </div>

            {/* Primary Auth / Dashboard CTA Only */}
            <div className="flex flex-wrap items-center gap-3.5 mt-7">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="btn-3d-blue px-7 py-3.5 text-sm flex items-center gap-2"
                >
                  Open My Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/signup"
                    className="btn-3d-red px-7 py-3.5 text-sm flex items-center gap-2"
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="btn-3d-blue px-7 py-3.5 text-sm flex items-center gap-2"
                  >
                    Portal Login
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right Side: Pure Standalone Floating & 3D-Tilting BBDNIIT Building */}
          <div className="lg:col-span-6 animate-float">
            <Building3DTilt>
              <svg
                viewBox="0 0 540 315"
                className="w-full h-auto drop-shadow-[0_22px_24px_rgba(15,23,42,0.22)]"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="creamSunlit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFDF5" />
                    <stop offset="55%" stopColor="#F9F1DC" />
                    <stop offset="100%" stopColor="#EDE0C4" />
                  </linearGradient>

                  <linearGradient id="creamShaded" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F5ECD5" />
                    <stop offset="100%" stopColor="#E2D3B3" />
                  </linearGradient>

                  <linearGradient id="towerFace" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFDF7" />
                    <stop offset="100%" stopColor="#E6D8B8" />
                  </linearGradient>

                  <linearGradient id="terracottaSun" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E3655B" />
                    <stop offset="100%" stopColor="#BD4339" />
                  </linearGradient>

                  <linearGradient id="terracottaShade" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#D3574D" />
                    <stop offset="100%" stopColor="#A6372E" />
                  </linearGradient>

                  <linearGradient id="windowGlass" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#334155" />
                    <stop offset="45%" stopColor="#1E293B" />
                    <stop offset="50%" stopColor="#475569" />
                    <stop offset="100%" stopColor="#0F172A" />
                  </linearGradient>

                  <linearGradient id="archRecess" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#C8B894" stopOpacity="0.85" />
                    <stop offset="45%" stopColor="#EFE5CE" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#FFFDF7" stopOpacity="0.1" />
                  </linearGradient>

                  <radialGradient id="roundaboutGrass" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#4ADE80" />
                    <stop offset="65%" stopColor="#22C55E" />
                    <stop offset="100%" stopColor="#15803D" />
                  </radialGradient>

                  <radialGradient id="treeCanopyLight" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#4ADE80" />
                    <stop offset="55%" stopColor="#16A34A" />
                    <stop offset="100%" stopColor="#14532D" />
                  </radialGradient>
                  <radialGradient id="treeCanopyDark" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#22C55E" />
                    <stop offset="60%" stopColor="#15803D" />
                    <stop offset="100%" stopColor="#052E16" />
                  </radialGradient>
                </defs>

                {/* Rooftop Communication Masts on Right Tower */}
                <g stroke="#64748B" strokeWidth="1.2" opacity="0.8">
                  <line x1="452" y1="14" x2="452" y2="46" />
                  <line x1="448" y1="22" x2="456" y2="22" />
                  <line x1="447" y1="30" x2="457" y2="30" />
                  <line x1="458" y1="20" x2="458" y2="46" />
                  <line x1="354" y1="36" x2="354" y2="60" />
                </g>

                {/* Far Left Curved Stairwell / Balcony Tower */}
                <path
                  d="M28 110 C14 110, 14 254, 28 254 L50 254 L50 110 Z"
                  fill="url(#creamShaded)"
                  stroke="#B8A88A"
                  strokeWidth="1.2"
                />
                {[134, 160, 186, 212, 234].map((y, idx) => (
                  <g key={`balcony-${idx}`}>
                    <path
                      d={`M18 ${y} Q32 ${y + 3} 50 ${y}`}
                      stroke="#8C7B5E"
                      strokeWidth="2.4"
                    />
                    <path
                      d={`M19 ${y - 6} Q32 ${y - 3} 50 ${y - 6}`}
                      stroke="#475569"
                      strokeWidth="1"
                    />
                  </g>
                ))}

                {/* LEFT ACADEMIC WING */}
                <polygon
                  points="50,102 252,120 252,220 50,220"
                  fill="url(#creamSunlit)"
                  stroke="#C2B293"
                  strokeWidth="1.2"
                />
                <polygon
                  points="50,220 252,220 252,260 50,260"
                  fill="url(#terracottaSun)"
                  stroke="#99322A"
                  strokeWidth="1.2"
                />
                <polygon
                  points="46,96 252,115 252,121 46,103"
                  fill="#FFFDF8"
                  stroke="#B8A88A"
                  strokeWidth="1"
                />
                <line x1="50" y1="144" x2="252" y2="154" stroke="#D1C2A5" strokeWidth="1.2" />
                <line x1="50" y1="170" x2="252" y2="176" stroke="#D1C2A5" strokeWidth="1.2" />
                <line x1="50" y1="195" x2="252" y2="198" stroke="#D1C2A5" strokeWidth="1.2" />

                {[62, 89, 116, 143, 170, 197, 224].map((xPos, cIdx) => {
                  const slopeOffset = cIdx * 2.2;
                  return (
                    <g key={`lw-col-${cIdx}`}>
                      <path
                        d={`M${xPos} ${134 + slopeOffset} V${124 + slopeOffset} C${xPos} ${118 + slopeOffset}, ${xPos + 17} ${118 + slopeOffset}, ${xPos + 17} ${124 + slopeOffset} V${134 + slopeOffset} Z`}
                        fill="url(#windowGlass)"
                        stroke="#A39274"
                        strokeWidth="1.1"
                      />
                      <line
                        x1={xPos + 8.5}
                        y1={119 + slopeOffset}
                        x2={xPos + 8.5}
                        y2={134 + slopeOffset}
                        stroke="#94A3B8"
                        strokeWidth="0.7"
                      />
                      <rect
                        x={xPos}
                        y={148 + slopeOffset * 0.75}
                        width="17"
                        height="13"
                        rx="1"
                        fill="url(#windowGlass)"
                        stroke="#A39274"
                        strokeWidth="1"
                      />
                      <line
                        x1={xPos + 8.5}
                        y1={148 + slopeOffset * 0.75}
                        x2={xPos + 8.5}
                        y2={161 + slopeOffset * 0.75}
                        stroke="#94A3B8"
                        strokeWidth="0.7"
                      />
                      <rect
                        x={xPos}
                        y={173 + slopeOffset * 0.5}
                        width="17"
                        height="13"
                        rx="1"
                        fill="url(#windowGlass)"
                        stroke="#A39274"
                        strokeWidth="1"
                      />
                      <line
                        x1={xPos + 8.5}
                        y1={173 + slopeOffset * 0.5}
                        x2={xPos + 8.5}
                        y2={186 + slopeOffset * 0.5}
                        stroke="#94A3B8"
                        strokeWidth="0.7"
                      />
                      <rect
                        x={xPos}
                        y={198 + slopeOffset * 0.25}
                        width="17"
                        height="13"
                        rx="1"
                        fill="url(#windowGlass)"
                        stroke="#A39274"
                        strokeWidth="1"
                      />
                      <rect
                        x={xPos + 1}
                        y="230"
                        width="15"
                        height="28"
                        rx="1.5"
                        fill="#5C1914"
                        fillOpacity="0.65"
                      />
                    </g>
                  );
                })}

                {/* CENTER-RIGHT PERSPECTIVE WING */}
                <polygon
                  points="252,120 396,62 396,210 252,220"
                  fill="url(#creamShaded)"
                  stroke="#B8A88A"
                  strokeWidth="1.2"
                />
                <polygon
                  points="252,220 396,210 396,260 252,260"
                  fill="url(#terracottaShade)"
                  stroke="#8F2D25"
                  strokeWidth="1.2"
                />
                <polygon
                  points="252,115 396,56 396,63 252,121"
                  fill="#FFFDF8"
                  stroke="#B8A88A"
                  strokeWidth="1"
                />
                <line x1="252" y1="154" x2="396" y2="106" stroke="#C7B697" strokeWidth="1.2" />
                <line x1="252" y1="176" x2="396" y2="142" stroke="#C7B697" strokeWidth="1.2" />
                <line x1="252" y1="198" x2="396" y2="176" stroke="#C7B697" strokeWidth="1.2" />

                {[
                  { x: 263, yTop: 121, h: 13 },
                  { x: 289, yTop: 110, h: 14 },
                  { x: 316, yTop: 99, h: 14.5 },
                  { x: 344, yTop: 88, h: 15 },
                  { x: 371, yTop: 77, h: 15.5 },
                ].map((col, idx) => (
                  <g key={`pw-col-${idx}`}>
                    <path
                      d={`M${col.x} ${col.yTop + col.h} V${col.yTop + 4} C${col.x} ${col.yTop - 2}, ${col.x + 15} ${col.yTop - 2}, ${col.x + 15} ${col.yTop + 4} V${col.yTop + col.h} Z`}
                      fill="url(#windowGlass)"
                      stroke="#9E8D6E"
                      strokeWidth="1"
                    />
                    <polygon
                      points={`${col.x},${col.yTop + 26} ${col.x + 15},${col.yTop + 21} ${col.x + 15},${col.yTop + 35} ${col.x},${col.yTop + 40}`}
                      fill="url(#windowGlass)"
                      stroke="#9E8D6E"
                      strokeWidth="1"
                    />
                    <polygon
                      points={`${col.x},${col.yTop + 50} ${col.x + 15},${col.yTop + 46} ${col.x + 15},${col.yTop + 60} ${col.x},${col.yTop + 64}`}
                      fill="url(#windowGlass)"
                      stroke="#9E8D6E"
                      strokeWidth="1"
                    />
                    <polygon
                      points={`${col.x},${col.yTop + 73} ${col.x + 15},${col.yTop + 70} ${col.x + 15},${col.yTop + 84} ${col.x},${col.yTop + 87}`}
                      fill="url(#windowGlass)"
                      stroke="#9E8D6E"
                      strokeWidth="1"
                    />
                    <path
                      d={`M${col.x + 1} 258 V232 C${col.x + 1} 226, ${col.x + 14} 226, ${col.x + 14} 232 V258 Z`}
                      fill="#521611"
                      fillOpacity="0.65"
                    />
                  </g>
                ))}

                {/* ICONIC TALL 5-STOREY RIGHT CORNER TOWER */}
                <polygon
                  points="396,50 430,40 430,208 396,210"
                  fill="#EFE4CA"
                  stroke="#B09F80"
                  strokeWidth="1.2"
                />
                <polygon
                  points="396,210 430,208 430,260 396,260"
                  fill="url(#terracottaShade)"
                  stroke="#8F2D25"
                  strokeWidth="1.2"
                />

                {[64, 92, 120, 148, 176].map((y, idx) => (
                  <polygon
                    key={`tower-left-win-${idx}`}
                    points={`406,${y} 420,${y - 3.5} 420,${y + 12} 406,${y + 15.5}`}
                    fill="url(#windowGlass)"
                    stroke="#9E8D6E"
                    strokeWidth="1"
                  />
                ))}

                <polygon
                  points="430,40 512,70 512,214 430,208"
                  fill="url(#towerFace)"
                  stroke="#B8A88A"
                  strokeWidth="1.2"
                />
                <polygon
                  points="430,208 512,214 512,260 430,260"
                  fill="url(#terracottaSun)"
                  stroke="#99322A"
                  strokeWidth="1.2"
                />
                <polygon
                  points="393,46 430,34 515,66 515,72 430,41 393,52"
                  fill="#FFFDF8"
                  stroke="#A89778"
                  strokeWidth="1.1"
                />
                <line
                  x1="430"
                  y1="124"
                  x2="512"
                  y2="140"
                  stroke="#C2B293"
                  strokeWidth="2.4"
                />

                {[
                  { x: 438, w: 18, topY: 64, midY: 134 },
                  { x: 463, w: 18, topY: 73, midY: 140 },
                  { x: 488, w: 17, topY: 82, midY: 146 },
                ].map((bay, idx) => (
                  <g key={`monumental-bay-${idx}`}>
                    <path
                      d={`M${bay.x} ${bay.midY - 12} V${bay.topY + 10} C${bay.x} ${bay.topY - 2}, ${bay.x + bay.w} ${bay.topY + 2}, ${bay.x + bay.w} ${bay.topY + 14} V${bay.midY - 9} Z`}
                      fill="url(#archRecess)"
                      stroke="#B8A88A"
                      strokeWidth="1.2"
                    />
                    {idx === 1 && (
                      <>
                        <rect
                          x={bay.x + 3}
                          y={bay.topY + 12}
                          width="12"
                          height="13"
                          fill="url(#windowGlass)"
                        />
                        <rect
                          x={bay.x + 3}
                          y={bay.topY + 32}
                          width="12"
                          height="13"
                          fill="url(#windowGlass)"
                        />
                      </>
                    )}

                    <path
                      d={`M${bay.x} 202 V${bay.midY + 12} C${bay.x} ${bay.midY + 2}, ${bay.x + bay.w} ${bay.midY + 5}, ${bay.x + bay.w} ${bay.midY + 16} V205 Z`}
                      fill="url(#archRecess)"
                      stroke="#B8A88A"
                      strokeWidth="1.2"
                    />
                    {idx === 1 && (
                      <>
                        <rect
                          x={bay.x + 3}
                          y={bay.midY + 16}
                          width="12"
                          height="13"
                          fill="url(#windowGlass)"
                        />
                        <rect
                          x={bay.x + 3}
                          y={bay.midY + 36}
                          width="12"
                          height="13"
                          fill="url(#windowGlass)"
                        />
                      </>
                    )}

                    <path
                      d={`M${bay.x} 258 V224 C${bay.x} 216, ${bay.x + bay.w} 217, ${bay.x + bay.w} 225 V258 Z`}
                      fill="#5C1914"
                      fillOpacity="0.72"
                      stroke="#8F2D25"
                      strokeWidth="1"
                    />
                  </g>
                ))}

                {/* Blue "Babu Banarasi Das" Entrance Signboard */}
                <g>
                  <rect
                    x="212"
                    y="204"
                    width="74"
                    height="14"
                    rx="2"
                    fill="#1D4ED8"
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                  />
                  <text
                    x="249"
                    y="213.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="6.2"
                    fontWeight="800"
                    letterSpacing="0.3"
                  >
                    Babu Banarasi Das
                  </text>
                </g>

                {/* High-Mast Floodlight Pole */}
                <g>
                  <line
                    x1="448"
                    y1="116"
                    x2="448"
                    y2="262"
                    stroke="#475569"
                    strokeWidth="2.2"
                  />
                  <rect x="444" y="256" width="8" height="7" rx="1" fill="#334155" />
                  <line
                    x1="436"
                    y1="116"
                    x2="460"
                    y2="116"
                    stroke="#334155"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  {[438, 444, 452, 458].map((lx, i) => (
                    <rect
                      key={`lamp-${i}`}
                      x={lx - 2}
                      y="111"
                      width="4"
                      height="4"
                      rx="0.8"
                      fill="#E2E8F0"
                      stroke="#1E293B"
                      strokeWidth="0.8"
                    />
                  ))}
                </g>

                {/* Lush Campus Trees Along Perimeter */}
                {[
                  { x: 56, y: 234, r: 17, dark: true },
                  { x: 84, y: 232, r: 19, dark: false },
                  { x: 118, y: 210, r: 28, dark: false },
                  { x: 152, y: 234, r: 17, dark: true },
                  { x: 182, y: 235, r: 16, dark: false },
                  { x: 298, y: 233, r: 17, dark: true },
                  { x: 332, y: 230, r: 20, dark: false },
                  { x: 368, y: 232, r: 18, dark: true },
                  { x: 484, y: 230, r: 22, dark: false },
                  { x: 506, y: 236, r: 18, dark: true },
                ].map((tree, idx) => (
                  <g key={`campus-tree-${idx}`}>
                    <rect
                      x={tree.x - 2}
                      y={tree.y + tree.r * 0.4}
                      width="4"
                      height={262 - (tree.y + tree.r * 0.4)}
                      fill="#5C4033"
                    />
                    <circle
                      cx={tree.x}
                      cy={tree.y}
                      r={tree.r}
                      fill={
                        tree.dark
                          ? "url(#treeCanopyDark)"
                          : "url(#treeCanopyLight)"
                      }
                    />
                    <circle
                      cx={tree.x - tree.r * 0.28}
                      cy={tree.y - tree.r * 0.22}
                      r={tree.r * 0.55}
                      fill="#86EFAC"
                      fillOpacity="0.28"
                    />
                  </g>
                ))}

                {/* Perimeter Boundary Railing */}
                <line
                  x1="28"
                  y1="260"
                  x2="514"
                  y2="260"
                  stroke="#7F1D1D"
                  strokeWidth="2"
                />

                {/* Central Circular Green Roundabout Lawn */}
                <ellipse
                  cx="268"
                  cy="280"
                  rx="116"
                  ry="14"
                  fill="#FFFFFF"
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                />
                <ellipse
                  cx="268"
                  cy="279"
                  rx="108"
                  ry="11"
                  fill="url(#roundaboutGrass)"
                />
                {[198, 232, 268, 304, 338].map((sx, i) => (
                  <ellipse
                    key={`shrub-${i}`}
                    cx={sx}
                    cy="277"
                    rx="8"
                    ry="4"
                    fill="#14532D"
                    fillOpacity="0.55"
                  />
                ))}
              </svg>
            </Building3DTilt>
          </div>
        </div>
      </div>

      {/* 3D ACTIVE MODULE GRID */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((item, idx) => {
          const Icon = item.icon;
          const isRed = item.tone === "red";
          return (
            <TiltCard
              key={item.title}
              glowColor={item.tone}
              onClick={() => item.path && navigate(item.path)}
              style={{ animationDelay: `${idx * 70}ms` }}
              className={`${
                isRed ? "glass-card-red" : "glass-card-blue"
              } rounded-2xl p-6 animate-fade-up cursor-pointer`}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg ${
                  isRed
                    ? "bg-gradient-to-br from-[#ff3b6b] to-[#f41f4e] shadow-[#f41f4e]/30"
                    : "bg-gradient-to-br from-[#3b82f6] to-[#1d63ff] shadow-[#1d63ff]/30"
                }`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-[#0f172a]">
                {item.title}
              </h3>
              <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
                {item.desc}
              </p>
            </TiltCard>
          );
        })}
      </div>

      {/* UPCOMING FEATURES ROADMAP SHOWCASE PANEL */}
      <section className="mt-16 glass-panel-3d rounded-[2rem] p-7 sm:p-10 lg:p-12 animate-fade-up space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#0f172a]/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#f41f4e]/12 text-[#f41f4e] border border-[#f41f4e]/25 mb-3">
              <Rocket className="w-3.5 h-3.5" />
              Phase 2 Product Roadmap
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0f172a]">
              Our Next <span className="text-[#1d63ff]">Upcoming</span>{" "}
              <span className="text-[#f41f4e]">Features</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5 max-w-2xl">
              Expanding CampusOS into a complete student life, career &
              AI-powered ecosystem for BBDNIIT Lucknow.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/85 border border-[#1d63ff]/20 text-xs font-extrabold text-[#1d63ff] self-start lg:self-auto">
            <Sparkles className="w-4 h-4 text-[#f41f4e]" />
            7 Modules Under Active Development
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {upcomingFeatures.map((feat) => {
            const Icon = feat.icon;
            const isRed = feat.tone === "red";
            return (
              <div
                key={feat.title}
                className={`${
                  isRed ? "glass-card-red" : "glass-card-blue"
                } rounded-2xl p-5 flex flex-col justify-between gap-4 transition-transform duration-300 hover:-translate-y-1`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md ${
                        isRed
                          ? "bg-gradient-to-br from-[#ff3b6b] to-[#f41f4e]"
                          : "bg-gradient-to-br from-[#3b82f6] to-[#1d63ff]"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/90 text-[#0f172a] border border-[#0f172a]/10">
                      Coming Soon
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#0f172a]">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Home;