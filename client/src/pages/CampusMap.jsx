import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Compass,
  Building2,
  MapPin,
  Sparkles,
  ArrowLeft,
  X,
  Search,
  Layers,
  PartyPopper,
} from "lucide-react";

// Staggered pill coordinates so zero labels overlap on any screen size
const campusBuildings = [
  {
    id: "univ-main",
    name: "University Main Building",
    shortLabel: "Univ. Main Building",
    category: "Academic & Exam HQ",
    tone: "amber",
    x: 198,
    y: 158,
    floors: [
      "Lower Ground Floor: Mechanical, Electrical & Civil Engineering",
      "Upper Ground Floor: Dept. of Mechanical & Civil Engineering",
      "1st Floor: School of Basic Sciences",
      "2nd & 4th Floor: School of Management",
      "3rd Floor: Dept. of Electronics & Communication Engg.",
      "5th Floor: Dept. of Electrical & Computer Science Engg.",
      "6th Floor: Dept. of Computer Sciences Engineering",
      "7th Floor: School of Education",
      "9th Floor: Controller of Examination",
    ],
    desc: "Distinctive 3-wing Y-shaped main building at the top-left corner along Ayodhya Road.",
  },
  {
    id: "ganesh-temple",
    name: "Ganesh Temple",
    shortLabel: "Ganesh Temple",
    category: "Temple",
    tone: "amber",
    x: 215,
    y: 356,
    floors: ["Main Temple Courtyard near Front Ayodhya Road Gate"],
    desc: "Located right along the Ayodhya Road entrance beside BBD CODS.",
  },
  {
    id: "bbd-cods",
    name: "BBD CODS (College of Dental Sciences)",
    shortLabel: "BBD CODS",
    category: "Medical & Dental",
    tone: "red",
    x: 282,
    y: 308,
    floors: ["Dental OPD, Clinics & Lecture Halls"],
    desc: "Located behind Ganesh Temple in the front-left academic cluster.",
  },
  {
    id: "main-bbditm",
    name: "Main Block BBDITM",
    shortLabel: "Main Block BBDITM",
    category: "Admin & Library",
    tone: "blue",
    x: 284,
    y: 410,
    floors: [
      "Ground Floor: Account Section",
      "1st Floor: Library & Computer Lab",
      "3rd Floor: Scholarship Department",
    ],
    desc: "Bottom-left corner block of BBDITM housing Accounts, Central Library, Computer Lab & Scholarship office.",
  },
  {
    id: "dp-gupta",
    name: "Justice DP Gupta Boys Hostel",
    shortLabel: "DP Gupta Hostel",
    category: "Boys Hostel",
    tone: "red",
    x: 348,
    y: 444,
    floors: ["Boys Residential Wing"],
    desc: "Separate pink boys hostel block located right beside Main Block BBDITM.",
  },
  {
    id: "sheila-devi",
    name: "Smt. Sheila Devi Girls Hostel",
    shortLabel: "Sheila Devi Hostel",
    category: "Girls Hostel",
    tone: "red",
    x: 295,
    y: 254,
    floors: ["Girls Residential Wing"],
    desc: "Located above the dark road beside Dr. Nirmala Devi Girls Hostel.",
  },
  {
    id: "nirmala-devi",
    name: "Dr. Nirmala Devi Girls Hostel",
    shortLabel: "Nirmala Devi",
    category: "Girls Hostel",
    tone: "red",
    x: 332,
    y: 226,
    floors: ["Girls Residential Wing"],
    desc: "Adjacent to Smt. Sheila Devi Girls Hostel and Nescafe.",
  },
  {
    id: "nescafe",
    name: "Nescafe Campus Cafe",
    shortLabel: "Nescafe",
    category: "Food & Hangout",
    tone: "blue",
    x: 365,
    y: 198,
    floors: ["Refreshments & Student Hangout"],
    desc: "Located right beside Dr. Nirmala Devi Girls Hostel.",
  },
  {
    id: "dsw",
    name: "D.S.W. (Dean Student Welfare)",
    shortLabel: "D.S.W.",
    category: "Student Welfare",
    tone: "blue",
    x: 362,
    y: 306,
    floors: ["Office of Dean Student Welfare"],
    desc: "Located just left of BBDEC near the central junction.",
  },
  {
    id: "bbdec",
    name: "BBDEC Block",
    shortLabel: "BBDEC",
    category: "Academic",
    tone: "amber",
    x: 416,
    y: 334,
    floors: ["Engineering Classrooms & Faculty Cabins"],
    desc: "Orange elongated block between D.S.W. and BBDITM.",
  },
  {
    id: "bbditm",
    name: "BBDITM Block",
    shortLabel: "BBDITM",
    category: "Academic",
    tone: "blue",
    x: 468,
    y: 376,
    floors: ["B.Tech & Management Classrooms", "Departmental Labs"],
    desc: "Bottom-row academic block located to the right of BBDEC.",
  },
  {
    id: "h-block",
    name: "H Block",
    shortLabel: "H Block",
    category: "Academic",
    tone: "amber",
    x: 406,
    y: 168,
    floors: [
      "Ground Floor: School of Legal Studies",
      "1st Floor: School of Computer Application",
      "2nd & 3rd Floor: School of Architecture and Planning",
      "4th & 5th Floor: School of Pharmacy",
      "6th Floor: School of Hotel Management",
    ],
    desc: "Tan L-shaped academic block northwest of the central roundabout.",
  },
  {
    id: "vidyawati-hostel",
    name: "Smt. Vidyawati Girls Hostel",
    shortLabel: "Vidyawati Hostel",
    category: "Girls Hostel",
    tone: "red",
    x: 446,
    y: 256,
    floors: ["Girls Residential Wing"],
    desc: "Pink U-shaped girls hostel right below the central roundabout.",
  },
  {
    id: "bbd-girls-hostel",
    name: "BBD Girl's Hostel",
    shortLabel: "BBD Girls",
    category: "Girls Hostel",
    tone: "red",
    x: 515,
    y: 282,
    floors: ["Girls Residential Wing"],
    desc: "Middle pink girls hostel between Smt. Vidyawati and Smt. Shail Gupta Girls Hostels.",
  },
  {
    id: "shail-gupta-hostel",
    name: "Smt. Shail Gupta Girls Hostel",
    shortLabel: "Shail Gupta",
    category: "Girls Hostel",
    tone: "red",
    x: 562,
    y: 256,
    floors: ["Girls Residential Wing"],
    desc: "Located beside the sports courts and PNB Bank.",
  },
  {
    id: "pnb-bank",
    name: "Punjab National Bank (PNB Bank)",
    shortLabel: "PNB Bank",
    category: "Bank & ATM",
    tone: "blue",
    x: 618,
    y: 294,
    floors: ["On-Campus PNB Branch & ATM"],
    desc: "Located just right of the tennis courts and Smt. Shail Gupta Girls Hostel.",
  },
  {
    id: "bbdniit",
    name: "BBDNIIT Main Campus (Left & Right Wings)",
    shortLabel: "BBDNIIT",
    category: "Academic",
    tone: "blue",
    x: 508,
    y: 174,
    floors: [
      "CSE, AI/ML, IT, ECE, EE & Mechanical Engineering Wings",
      "Computer Labs & Seminar Halls",
      "Training & Placement Cell",
    ],
    desc: "Two large brown engineering wings between H Block and New Block BBDNIIT.",
  },
  {
    id: "new-bbdniit",
    name: "New Block BBDNIIT, Auditorium & Admissions",
    shortLabel: "New Block & Audi",
    category: "Academic & Events",
    tone: "red",
    x: 594,
    y: 214,
    floors: [
      "New Block BBDNIIT (Magenta Building)",
      "Auditorium & Transit Hostel (Top Wing)",
      "Admission Department (Right Wing)",
    ],
    desc: "Modern magenta block housing the Auditorium, Transit Hostel & Admission Department.",
  },
  {
    id: "gym",
    name: "Campus Gym & Stadium Canteen",
    shortLabel: "Gym & Canteen",
    category: "Fitness & Food",
    tone: "amber",
    x: 662,
    y: 184,
    floors: [
      "Campus Gym (Top-Left Edge of Stadium)",
      "Stadium Canteen (Lower-Left Edge of Stadium)",
    ],
    desc: "Located at the west entrance of Dr. Akhilesh Das Gupta Stadium.",
  },
  {
    id: "stadium",
    name: "Dr. Akhilesh Das Gupta Stadium",
    shortLabel: "Akhilesh Das Stadium",
    category: "Sports Arena",
    tone: "green",
    x: 754,
    y: 224,
    floors: [
      "International-Standard Cricket & Athletics Stadium",
      "Utkarsh Sports & EDM Night Arena",
    ],
    desc: "Iconic circular green stadium with orange athletics track on the east side.",
  },
  {
    id: "cd-boys-hostel",
    name: "C & D Block New Boys Hostel",
    shortLabel: "C & D Boys Hostel",
    category: "Boys Hostel",
    tone: "red",
    x: 904,
    y: 186,
    floors: ["C Block & D Block New Boys Residential Wings"],
    desc: "Upper-right pink E-shaped boys hostel block behind the Stadium.",
  },
  {
    id: "b-boys-hostel",
    name: "B Block Boys Hostel",
    shortLabel: "B Block Hostel",
    category: "Boys Hostel",
    tone: "red",
    x: 896,
    y: 228,
    floors: ["B Block Boys Residential Wing"],
    desc: "Middle-right pink boys hostel block behind the Stadium.",
  },
  {
    id: "a-boys-hostel",
    name: "A Block Boys Hostel",
    shortLabel: "A Block Hostel",
    category: "Boys Hostel",
    tone: "red",
    x: 884,
    y: 270,
    floors: ["A Block Boys Residential Wing"],
    desc: "Lower-right pink boys hostel block behind the Stadium.",
  },
];

// Official Utkarsh Event Venue Markers (1 to 22)
const utkarshVenues = [
  { id: "u1", num: "1", name: "Registration Counter", x: 242, y: 318 },
  { id: "u2", num: "2", name: "Cultural Stage 2", x: 302, y: 405 },
  { id: "u3", num: "3", name: "Food Court", x: 328, y: 382 },
  { id: "u4", num: "4", name: "Life Style Stalls", x: 304, y: 315 },
  { id: "u5", num: "5", name: "Literary", x: 422, y: 392 },
  { id: "u6", num: "6", name: "Discipline Help Desk", x: 305, y: 342 },
  { id: "u7", num: "7", name: "Fine Arts Arena", x: 368, y: 242 },
  { id: "u8", num: "8", name: "Hotel Management Event", x: 372, y: 185 },
  { id: "u9", num: "9", name: "NSS Stall", x: 432, y: 196 },
  { id: "u10", num: "10", name: "Technical Events", x: 515, y: 215 },
  { id: "u11", num: "11", name: "Science Exhibition", x: 540, y: 206 },
  { id: "u12", num: "12", name: "Cultural Stage 1", x: 568, y: 224 },
  { id: "u13", num: "13", name: "Cultural Stage 3", x: 625, y: 205 },
  { id: "u14", num: "14", name: "Sports (Stadium)", x: 695, y: 218 },
  { id: "u15", num: "15", name: "EDM Night (DJ Night)", x: 790, y: 218 },
  { id: "u16", num: "16", name: "Accommodation Male (Outside Participants)", x: 858, y: 274 },
  { id: "u17", num: "17", name: "Accommodation Female (Outside Participants)", x: 562, y: 276 },
  { id: "u18", num: "18", name: "Parking (Authorities, Judges & Guests)", x: 245, y: 275 },
  { id: "u19", num: "19", name: "Parking (Faculties & Students)", x: 212, y: 175 },
  { id: "u20", num: "20", name: "Architecture Consultancy Stall", x: 355, y: 266 },
  { id: "u21", num: "21", name: "Promotional Stall", x: 345, y: 334 },
  { id: "u22", num: "22", name: "Fire Fighter Stall", x: 288, y: 345 },
];

const CampusMap = () => {
  const [mapMode, setMapMode] = useState("campus"); // "campus" | "utkarsh"
  const [selectedId, setSelectedId] = useState("bbdniit");
  const [searchQuery, setSearchQuery] = useState("");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const selectedLandmark =
    campusBuildings.find((l) => l.id === selectedId) || null;

  const filteredBuildings = campusBuildings.filter(
    (l) =>
      l.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      l.category.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      l.floors.some((f) =>
        f.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
  );

  const filteredUtkarsh = utkarshVenues.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      v.num === searchQuery.trim()
  );

  const handleZoomIn = () =>
    setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, +(z - 0.25).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e) => {
    if (!isDragging || zoom <= 1) return;
    setPan({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="pt-6 sm:pt-7 lg:h-[calc(100vh-116px)] lg:overflow-hidden max-w-[1440px] mx-auto px-3 sm:px-6 pb-4 lg:pb-3 flex flex-col gap-3.5">
      {/* Top Control Bar */}
      <div className="glass-panel-3d rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="p-2 rounded-xl bg-white/85 hover:bg-[#1d63ff] text-[#0f172a] hover:text-white border border-[#0f172a]/10 transition"
            title="Back to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff]">
                <Sparkles className="w-3 h-3 text-[#f41f4e]" />
                Exact 3D Campus Blueprint
              </span>
              <h1 className="text-base sm:text-lg font-black text-[#0f172a]">
                BBD Campus <span className="text-[#1d63ff]">Lucknow</span>
              </h1>
            </div>
            <p className="text-[11px] text-[#475569] hidden sm:block">
              Switch between Campus Buildings & Utkarsh Event Venues (1–22)
            </p>
          </div>
        </div>

        {/* Mode Switcher + Search + Zoom */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Campus vs Utkarsh Mode Switcher */}
          <div className="flex items-center bg-white/85 p-1 rounded-xl border border-[#0f172a]/12 shadow-sm">
            <button
              type="button"
              onClick={() => setMapMode("campus")}
              className={`px-3 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                mapMode === "campus"
                  ? "bg-[#1d63ff] text-white shadow"
                  : "text-[#475569] hover:text-[#0f172a]"
              }`}
            >
              Campus Blocks
            </button>
            <button
              type="button"
              onClick={() => setMapMode("utkarsh")}
              className={`px-3 py-1 rounded-lg text-[11px] font-extrabold transition inline-flex items-center gap-1 cursor-pointer ${
                mapMode === "utkarsh"
                  ? "bg-[#f41f4e] text-white shadow"
                  : "text-[#475569] hover:text-[#0f172a]"
              }`}
            >
              <PartyPopper className="w-3 h-3" />
              Utkarsh (22 Venues)
            </button>
          </div>

          <div className="relative hidden xl:block">
            <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                mapMode === "campus"
                  ? "Search BBDNIIT, BBDITM, H Block..."
                  : "Search Stage 1, EDM Night, Food Court..."
              }
              className="pl-8 pr-3 py-1.5 rounded-xl glass-input text-xs w-56"
            />
          </div>

          <div className="flex items-center gap-1 bg-white/80 p-1 rounded-xl border border-[#0f172a]/12 shadow-sm">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              className="p-1.5 rounded-lg hover:bg-[#1d63ff]/10 text-[#0f172a] disabled:opacity-40 cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2 text-[11px] font-extrabold text-[#1d63ff] min-w-[44px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 2.5}
              className="p-1.5 rounded-lg hover:bg-[#1d63ff]/10 text-[#0f172a] disabled:opacity-40 cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 rounded-lg hover:bg-[#f41f4e]/10 text-[#f41f4e] cursor-pointer"
              title="Reset Fit View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Viewport: Single Screen on Laptop, Scrollable Stack on Phone */}
      <div className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Interactive 3D SVG Campus Map Canvas */}
        <div
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`min-h-[340px] sm:min-h-[430px] lg:min-h-0 lg:col-span-8 xl:col-span-9 glass-panel-3d rounded-3xl relative overflow-hidden select-none flex items-center justify-center bg-gradient-to-br from-[#eef4ff] via-[#f8fafc] to-[#fff1f4] ${
            zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-default"
          }`}
        >
          {/* Floating Legend */}
          <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white shadow-sm text-[10px] font-extrabold">
            <span className="inline-flex items-center gap-1 text-[#b45309]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#d97706]" /> Univ /
              BBDNIIT / BBDITM
            </span>
            <span className="inline-flex items-center gap-1 text-[#e11d48] ml-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f41f4e]" />{" "}
              Hostels / New Block
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-600 ml-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />{" "}
              Stadium
            </span>
          </div>

        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-[#0f172a]/15 shadow-md text-[11px] font-black text-[#0f172a]">
            <Compass className="w-4 h-4 text-[#f41f4e] animate-pulse" />
            <span className="text-[#0f172a]">N ← AYODHYA ROAD</span>
          </div>

          {/* Scalable & Pannable 1:1 3D Campus Vector Map */}
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
              transition: isDragging ? "none" : "transform 0.25s ease-out",
            }}
            className="w-full h-full flex items-center justify-center p-2"
          >
            <svg
              viewBox="0 0 1000 500"
              className="w-full h-full max-h-full object-contain drop-shadow-xl"
            >
              <defs>
                <linearGradient id="campusGrass" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#86efac" />
                  <stop offset="100%" stopColor="#4ade80" />
                </linearGradient>
                <linearGradient id="stadiumTurf" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#4ade80" />
                  <stop offset="100%" stopColor="#15803d" />
                </linearGradient>
                <linearGradient id="brownBldg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c27838" />
                  <stop offset="100%" stopColor="#854d1e" />
                </linearGradient>
                <linearGradient id="tanBldg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
                <linearGradient id="pinkBldg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f472b6" />
                  <stop offset="100%" stopColor="#db2777" />
                </linearGradient>
                <linearGradient id="magentaBldg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e879f9" />
                  <stop offset="100%" stopColor="#a21caf" />
                </linearGradient>
                <filter
                  id="bldgShadow"
                  x="-15%"
                  y="-15%"
                  width="130%"
                  height="140%"
                >
                  <feDropShadow
                    dx="0"
                    dy="5"
                    stdDeviation="3"
                    floodColor="#0f172a"
                    floodOpacity="0.24"
                  />
                </filter>
              </defs>

              {/* Ayodhya Road Highway */}
              <polygon
                points="65,65 112,65 305,465 255,465"
                fill="#64748b"
              />
              <line
                x1="88"
                y1="65"
                x2="280"
                y2="465"
                stroke="#f8fafc"
                strokeWidth="2.5"
                strokeDasharray="11 9"
              />
              <text
                x="148"
                y="275"
                fill="#150101"
                fontSize="11"
                fontWeight="900"
                letterSpacing="2"
                transform="rotate(64 148 275)"
              >
                AYODHYA ROAD
              </text>

              {/* Campus Outer Compound */}
              <path
                d="M 122 78 L 235 122 L 298 205 L 368 135 L 435 112 L 560 128 L 655 158 L 745 128 L 962 178 L 948 312 L 665 318 L 495 395 L 315 458 Z"
                fill="#cbd5e1"
                stroke="#64748b"
                strokeWidth="2.5"
              />

              {/* Green Lawns & Grounds */}
              <polygon
                points="145,105 225,132 285,205 195,235"
                fill="url(#campusGrass)"
              />
              <polygon
                points="220,312 315,285 375,425 288,448"
                fill="url(#campusGrass)"
              />
              <polygon
                points="395,135 555,142 548,225 385,215"
                fill="url(#campusGrass)"
              />
              <polygon
                points="555,225 655,225 655,285 555,285"
                fill="url(#campusGrass)"
              />
              <polygon
                points="828,245 942,265 935,308 820,295"
                fill="url(#campusGrass)"
              />

              {/* Dark Road Band Below University Main Building */}
              <path
                d="M 185 258 L 308 215 L 352 142 L 425 112"
                fill="none"
                stroke="#0f172a"
                strokeWidth="10"
                strokeLinecap="round"
              />

              {/* Main Campus Internal Road Network */}
              <path
                d="M 215 292 L 355 248 L 425 142 L 565 152 L 655 182 L 855 192"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <path
                d="M 322 262 L 368 382 L 535 312 L 655 285 L 655 182"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="8.5"
                strokeLinecap="round"
              />
              {/* Central Chauraha Roundabout */}
              <circle
                cx="422"
                cy="218"
                r="13"
                fill="#22c55e"
                stroke="#475569"
                strokeWidth="4"
              />

              {/* ================= 1:1 EXACT 3D BUILDINGS ================= */}

              {/* 1. University Main Building */}
              <g filter="url(#bldgShadow)">
                <path
                  d="M 178 136 L 205 156 L 232 136 L 242 147 L 214 168 L 214 198 L 196 198 L 196 168 L 168 147 Z"
                  fill="#78350f"
                />
                <path
                  d="M 178 129 L 205 149 L 232 129 L 242 140 L 214 161 L 214 191 L 196 191 L 196 161 L 168 140 Z"
                  fill="url(#tanBldg)"
                />
              </g>

              {/* 2. Ganesh Temple */}
              <g filter="url(#bldgShadow)">
                <ellipse cx="225" cy="356" rx="11" ry="15" fill="#92400e" />
                <ellipse cx="225" cy="351" rx="11" ry="15" fill="#facc15" />
              </g>

              {/* 3. BBD CODS */}
              <g filter="url(#bldgShadow)">
                <polygon
                  points="248,308 302,288 318,328 292,338 284,318 256,328"
                  fill="#7f1d1d"
                />
                <polygon
                  points="248,302 302,282 318,322 292,332 284,312 256,322"
                  fill="url(#brownBldg)"
                />
              </g>

              {/* 4. Main Block BBDITM */}
              <g filter="url(#bldgShadow)">
                <polygon
                  points="262,398 312,382 328,432 278,448"
                  fill="#451a03"
                />
                <polygon
                  points="262,392 312,376 328,426 278,442"
                  fill="url(#brownBldg)"
                />
              </g>

              {/* 5. Justice DP Gupta Boys Hostel */}
              <g filter="url(#bldgShadow)">
                <rect
                  x="332"
                  y="432"
                  width="32"
                  height="18"
                  rx="4"
                  fill="#9d174d"
                />
                <rect
                  x="332"
                  y="427"
                  width="32"
                  height="18"
                  rx="4"
                  fill="url(#pinkBldg)"
                />
              </g>

              {/* 6. Smt. Sheila Devi, 7. Dr. Nirmala Devi & 8. Nescafe (Spaced cleanly) */}
              <g filter="url(#bldgShadow)">
                {/* Sheila Devi */}
                <rect
                  x="290"
                  y="238"
                  width="22"
                  height="28"
                  rx="4"
                  fill="#9d174d"
                />
                <rect
                  x="290"
                  y="233"
                  width="22"
                  height="28"
                  rx="4"
                  fill="url(#pinkBldg)"
                />
                {/* Dr. Nirmala Devi */}
                <rect
                  x="324"
                  y="214"
                  width="22"
                  height="28"
                  rx="4"
                  fill="#9d174d"
                />
                <rect
                  x="324"
                  y="209"
                  width="22"
                  height="28"
                  rx="4"
                  fill="url(#pinkBldg)"
                />
                {/* Nescafe */}
                <rect
                  x="356"
                  y="192"
                  width="18"
                  height="16"
                  rx="3"
                  fill="#1e3a8a"
                />
                <rect
                  x="356"
                  y="188"
                  width="18"
                  height="16"
                  rx="3"
                  fill="#38bdf8"
                />
              </g>

              {/* 9. D.S.W. & 10. BBDEC */}
              <g filter="url(#bldgShadow)">
                <rect
                  x="356"
                  y="300"
                  width="20"
                  height="22"
                  rx="4"
                  fill="#475569"
                />
                <rect
                  x="356"
                  y="295"
                  width="20"
                  height="22"
                  rx="4"
                  fill="#f8fafc"
                />
                <polygon
                  points="388,314 444,334 438,354 382,334"
                  fill="#9a3412"
                />
                <polygon
                  points="388,308 444,328 438,348 382,328"
                  fill="#fb923c"
                />
              </g>

              {/* 11. BBDITM */}
              <g filter="url(#bldgShadow)">
                <polygon
                  points="434,368 492,350 502,378 444,396"
                  fill="#451a03"
                />
                <polygon
                  points="434,362 492,344 502,372 444,390"
                  fill="url(#brownBldg)"
                />
              </g>

              {/* 12. H Block */}
              <g filter="url(#bldgShadow)">
                <polygon
                  points="384,158 416,144 434,184 404,198"
                  fill="#78350f"
                />
                <polygon
                  points="384,152 416,138 434,178 404,192"
                  fill="url(#tanBldg)"
                />
              </g>

              {/* 13. Smt. Vidyawati, 14. BBD Girl's, 15. Smt. Shail Gupta + 16. PNB Bank (Staggered cleanly) */}
              <g filter="url(#bldgShadow)">
                {/* Smt. Vidyawati Girls Hostel */}
                <path
                  d="M 424 248 L 480 262 L 476 278 L 420 264 Z"
                  fill="#9d174d"
                />
                <path
                  d="M 424 242 L 480 256 L 476 272 L 420 258 Z"
                  fill="url(#pinkBldg)"
                />
                {/* BBD Girl's Hostel */}
                <rect
                  x="496"
                  y="266"
                  width="34"
                  height="30"
                  rx="5"
                  fill="#9d174d"
                />
                <rect
                  x="496"
                  y="260"
                  width="34"
                  height="30"
                  rx="5"
                  fill="url(#pinkBldg)"
                />
                {/* Smt. Shail Gupta Girls Hostel */}
                <rect
                  x="544"
                  y="246"
                  width="34"
                  height="26"
                  rx="5"
                  fill="#9d174d"
                />
                <rect
                  x="544"
                  y="240"
                  width="34"
                  height="26"
                  rx="5"
                  fill="url(#pinkBldg)"
                />
                {/* Tennis Courts & PNB Bank */}
                <rect
                  x="584"
                  y="272"
                  width="22"
                  height="20"
                  rx="3"
                  fill="#f8fafc"
                  stroke="#64748b"
                />
                <rect
                  x="610"
                  y="286"
                  width="22"
                  height="18"
                  rx="4"
                  fill="#1e3a8a"
                />
                <rect
                  x="610"
                  y="281"
                  width="22"
                  height="18"
                  rx="4"
                  fill="#60a5fa"
                />
              </g>

              {/* 17. BBDNIIT Main Campus */}
              <g filter="url(#bldgShadow)">
                <polygon
                  points="456,144 508,154 498,202 478,198 484,168 452,162"
                  fill="#451a03"
                />
                <polygon
                  points="456,138 508,148 498,196 478,192 484,162 452,156"
                  fill="url(#brownBldg)"
                />
                <polygon
                  points="518,162 566,172 554,218 508,208"
                  fill="#451a03"
                />
                <polygon
                  points="518,156 566,166 554,212 508,202"
                  fill="url(#brownBldg)"
                />
              </g>

              {/* 18. New Block BBDNIIT, Auditorium & Transit Hostel */}
              <g filter="url(#bldgShadow)">
                <rect
                  x="570"
                  y="198"
                  width="54"
                  height="36"
                  rx="7"
                  fill="#701a75"
                />
                <rect
                  x="570"
                  y="192"
                  width="54"
                  height="36"
                  rx="7"
                  fill="url(#magentaBldg)"
                />
                <rect
                  x="576"
                  y="174"
                  width="36"
                  height="12"
                  rx="3"
                  fill="#9d174d"
                />
              </g>

              {/* 19. Campus Gym & Stadium Canteen */}
              <g filter="url(#bldgShadow)">
                <rect
                  x="652"
                  y="180"
                  width="22"
                  height="16"
                  rx="3"
                  fill="#9a3412"
                />
                <rect
                  x="652"
                  y="176"
                  width="22"
                  height="16"
                  rx="3"
                  fill="#fb923c"
                />
                <rect
                  x="648"
                  y="214"
                  width="26"
                  height="26"
                  rx="4"
                  fill="#9a3412"
                />
                <rect
                  x="648"
                  y="209"
                  width="26"
                  height="26"
                  rx="4"
                  fill="#f59e0b"
                />
              </g>

              {/* 20. Dr. Akhilesh Das Gupta Stadium */}
              <g filter="url(#bldgShadow)">
                <circle cx="754" cy="226" r="74" fill="#c2410c" />
                <circle cx="754" cy="219" r="74" fill="#f97316" />
                <circle cx="754" cy="219" r="61" fill="url(#stadiumTurf)" />
              </g>

              {/* 21, 22, 23. Three Separate Boys Hostels on Far-Right */}
              <g filter="url(#bldgShadow)">
                <rect
                  x="868"
                  y="176"
                  width="68"
                  height="26"
                  rx="5"
                  fill="#9d174d"
                />
                <rect
                  x="868"
                  y="170"
                  width="68"
                  height="26"
                  rx="5"
                  fill="url(#pinkBldg)"
                />
                <rect
                  x="864"
                  y="218"
                  width="64"
                  height="24"
                  rx="5"
                  fill="#9d174d"
                />
                <rect
                  x="864"
                  y="212"
                  width="64"
                  height="24"
                  rx="5"
                  fill="url(#pinkBldg)"
                />
                <rect
                  x="854"
                  y="258"
                  width="62"
                  height="24"
                  rx="5"
                  fill="#9d174d"
                />
                <rect
                  x="854"
                  y="252"
                  width="62"
                  height="24"
                  rx="5"
                  fill="url(#pinkBldg)"
                />
              </g>

              {/* ================= INTERACTIVE OVERLAY PINS ================= */}
              {mapMode === "campus"
                ? campusBuildings.map((item) => {
                    const isSelected = item.id === selectedId;
                    const badgeBg =
                      item.tone === "red"
                        ? "#f41f4e"
                        : item.tone === "green"
                        ? "#16a34a"
                        : item.tone === "amber"
                        ? "#d97706"
                        : "#1d63ff";

                    const pillWidth = Math.max(
                      56,
                      item.shortLabel.length * 5.4 + 12
                    );

                    return (
                      <g
                        key={item.id}
                        onClick={() => setSelectedId(item.id)}
                        className="cursor-pointer"
                      >
                        {isSelected && (
                          <circle
                            cx={item.x}
                            cy={item.y}
                            r="18"
                            fill={badgeBg}
                            opacity="0.25"
                          >
                            <animate
                              attributeName="r"
                              from="10"
                              to="26"
                              dur="1.4s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              from="0.45"
                              to="0"
                              dur="1.4s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        )}

                        <rect
                          x={item.x - pillWidth / 2}
                          y={item.y - 9}
                          width={pillWidth}
                          height="17"
                          rx="8.5"
                          fill={isSelected ? badgeBg : "#ffffff"}
                          stroke={badgeBg}
                          strokeWidth={isSelected ? "2.2" : "1.4"}
                        />
                        <text
                          x={item.x}
                          y={item.y + 2.8}
                          textAnchor="middle"
                          fill={isSelected ? "#ffffff" : "#0f172a"}
                          fontSize="8"
                          fontWeight="800"
                        >
                          {item.shortLabel}
                        </text>
                      </g>
                    );
                  })
                : utkarshVenues.map((v) => {
                    const isSelected = selectedId === v.id;
                    return (
                      <g
                        key={v.id}
                        onClick={() => setSelectedId(v.id)}
                        className="cursor-pointer"
                      >
                        {isSelected && (
                          <circle
                            cx={v.x}
                            cy={v.y}
                            r="15"
                            fill="#f41f4e"
                            opacity="0.3"
                          >
                            <animate
                              attributeName="r"
                              from="9"
                              to="22"
                              dur="1.3s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              from="0.5"
                              to="0"
                              dur="1.3s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        )}
                        <circle
                          cx={v.x}
                          cy={v.y}
                          r={isSelected ? "11.5" : "9.5"}
                          fill={isSelected ? "#f41f4e" : "#1d63ff"}
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        <text
                          x={v.x}
                          y={v.y + 3.2}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="8.5"
                          fontWeight="900"
                        >
                          {v.num}
                        </text>
                      </g>
                    );
                  })}
            </svg>
          </div>
        </div>

        {/* Right Side: Interactive Details & Directory */}
        <div className="lg:col-span-4 xl:col-span-3 glass-panel-3d rounded-3xl p-4 flex flex-col lg:min-h-0 lg:overflow-hidden">
          {mapMode === "utkarsh" ? (
            <div className="flex flex-col h-full min-h-0">
              <div className="pb-2.5 border-b border-[#0f172a]/10 shrink-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#f41f4e]/15 text-[#f41f4e]">
                  Utkarsh Official Guide
                </span>
                <h2 className="text-sm font-black text-[#0f172a] mt-1">
                  All 22 Festival Venues
                </h2>
              </div>

              <div className="flex-1 max-h-[340px] lg:max-h-none overflow-y-auto py-2 space-y-1.5 pr-1">
                {filteredUtkarsh.map((v) => {
                  const active = selectedId === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedId(v.id)}
                      className={`w-full p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                        active
                          ? "bg-[#f41f4e] text-white border-[#f41f4e] shadow"
                          : "bg-white/85 hover:bg-white text-[#0f172a] border-[#0f172a]/10"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 ${
                          active
                            ? "bg-white text-[#f41f4e]"
                            : "bg-[#1d63ff] text-white"
                        }`}
                      >
                        {v.num}
                      </span>
                      <span className="text-xs font-extrabold leading-tight">
                        {v.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : selectedLandmark ? (
            <div className="flex flex-col h-full min-h-0">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#0f172a]/10 shrink-0">
                <div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      selectedLandmark.tone === "red"
                        ? "bg-[#f41f4e]/15 text-[#f41f4e]"
                        : selectedLandmark.tone === "green"
                        ? "bg-emerald-500/15 text-emerald-700"
                        : selectedLandmark.tone === "amber"
                        ? "bg-amber-500/15 text-amber-700"
                        : "bg-[#1d63ff]/15 text-[#1d63ff]"
                    }`}
                  >
                    {selectedLandmark.category}
                  </span>
                  <h2 className="text-base font-black text-[#0f172a] mt-1 leading-snug">
                    {selectedLandmark.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId("")}
                  className="p-1.5 rounded-lg bg-white/80 hover:bg-[#f41f4e] text-[#0f172a] hover:text-white transition cursor-pointer"
                  title="Show All Locations"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 max-h-[300px] lg:max-h-none overflow-y-auto py-3 space-y-3 pr-1">
                <p className="text-xs text-[#475569] leading-relaxed">
                  {selectedLandmark.desc}
                </p>

                <div className="space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1d63ff] flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    Floors & Key Facilities
                  </p>
                  {selectedLandmark.floors.map((floor) => (
                    <div
                      key={floor}
                      className="p-2.5 rounded-xl bg-white/85 border border-[#0f172a]/8 text-[11px] font-bold text-[#0f172a] flex items-start gap-2"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#f41f4e] shrink-0 mt-0.5" />
                      <span>{floor}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Switcher Strip */}
              <div className="pt-2.5 border-t border-[#0f172a]/10 shrink-0">
                <p className="text-[10px] font-extrabold uppercase text-[#64748b] mb-1.5">
                  Quick Jump ({campusBuildings.length} Zones)
                </p>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {campusBuildings.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => setSelectedId(loc.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap transition cursor-pointer ${
                        loc.id === selectedId
                          ? "bg-[#1d63ff] text-white"
                          : "bg-white/80 text-[#334155] hover:bg-white"
                      }`}
                    >
                      {loc.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full min-h-0">
              <div className="pb-2.5 border-b border-[#0f172a]/10 shrink-0">
                <h2 className="text-sm font-black text-[#0f172a] flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#1d63ff]" />
                  All Campus Zones ({filteredBuildings.length})
                </h2>
              </div>
              <div className="flex-1 max-h-[340px] lg:max-h-none overflow-y-auto py-2 space-y-1.5 pr-1">
                {filteredBuildings.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setSelectedId(loc.id)}
                    className="w-full p-2.5 rounded-xl bg-white/80 hover:bg-white border border-[#0f172a]/8 text-left transition flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-[#0f172a]">
                        {loc.name}
                      </p>
                      <p className="text-[10px] font-semibold text-[#64748b]">
                        {loc.category}
                      </p>
                    </div>
                    <MapPin className="w-3.5 h-3.5 text-[#1d63ff] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampusMap;