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

const campusBuildings = [
  {
    id: "univ-main",
    name: "University Main Building",
    shortLabel: "Univ. Main Building",
    category: "Academic & Exam HQ",
    tone: "amber",
    x: 162,
    y: 72,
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
    desc: "Large 3-wing Y-shaped main university building positioned right near the Ayodhya Road highway.",
  },
  {
    id: "ganesh-temple",
    name: "Ganesh Temple",
    shortLabel: "Ganesh Temple",
    category: "Temple",
    tone: "amber",
    x: 132,
    y: 232,
    floors: ["Main Temple Courtyard at Ayodhya Road Entrance"],
    desc: "Located at the lower Ayodhya Road entrance.",
  },
  {
    id: "bbd-dental",
    name: "BBD Dental (College of Dental Sciences)",
    shortLabel: "BBD Dental",
    category: "Medical & Dental",
    tone: "red",
    x: 184,
    y: 194,
    floors: ["Dental OPD, Clinics & Lecture Halls"],
    desc: "Situated along the ascending main entrance road right after Ganesh Temple.",
  },
  {
    id: "bbd-hub",
    name: "BBD Hub",
    shortLabel: "BBD Hub",
    category: "Student & Innovation Hub",
    tone: "blue",
    x: 242,
    y: 216,
    floors: ["Central Student Activity & Innovation Center"],
    desc: "Positioned next to BBD Dental just before the University Road turn.",
  },
  {
    id: "parking-north",
    name: "North Campus Parking",
    shortLabel: "North Parking",
    category: "Parking Zone",
    tone: "blue",
    x: 236,
    y: 134,
    floors: ["Dedicated Vehicle Parking inside University Loop"],
    desc: "Located behind BBD Dental and BBD Hub inside the University road loop.",
  },
  {
    id: "main-bbditm",
    name: "Main Block BBDITM",
    shortLabel: "Main Block BBDITM",
    category: "Admin & Library",
    tone: "blue",
    x: 152,
    y: 334,
    floors: [
      "Ground Floor: Account Section",
      "1st Floor: Library & Computer Lab",
      "3rd Floor: Scholarship Department",
    ],
    desc: "Main entrance administrative block housing Accounts, Central Library, Computer Lab & Scholarship office.",
  },
  {
    id: "faculty-parking",
    name: "Faculty Parking",
    shortLabel: "Faculty Parking",
    category: "Parking Zone",
    tone: "blue",
    x: 228,
    y: 304,
    floors: ["Expanded Faculty Vehicle Parking"],
    desc: "Dedicated faculty parking area located right after the side road past Main Block BBDITM.",
  },
  {
    id: "dp-gupta",
    name: "Justice DP Gupta Boys Hostel",
    shortLabel: "DP Gupta Hostel",
    category: "Boys Hostel",
    tone: "red",
    x: 234,
    y: 416,
    floors: ["Boys Residential Wing"],
    desc: "Boys hostel block positioned at the rear aligned side-by-side with BBDITM behind Faculty Parking.",
  },
  {
    id: "dsw",
    name: "D.S.W. (Dean Student Welfare)",
    shortLabel: "D.S.W.",
    category: "Student Welfare",
    tone: "blue",
    x: 284,
    y: 274,
    floors: ["Office of Dean Student Welfare"],
    desc: "Student welfare office situated along the main avenue.",
  },
  {
    id: "bbdec",
    name: "BBDEC Block",
    shortLabel: "BBDEC",
    category: "Academic",
    tone: "amber",
    x: 284,
    y: 348,
    floors: ["Engineering Classrooms & Faculty Cabins"],
    desc: "Tall rectangular academic block positioned directly behind D.S.W.",
  },
  {
    id: "bbditm",
    name: "BBDITM Block",
    shortLabel: "BBDITM",
    category: "Academic",
    tone: "blue",
    x: 324,
    y: 432,
    floors: ["B.Tech & Management Classrooms", "Departmental Labs"],
    desc: "Situated along the southern rear boundary aligned with Justice DP Gupta Boys Hostel.",
  },
  {
    id: "nescafe",
    name: "Nescafe Campus Cafe",
    shortLabel: "Nescafe",
    category: "Food & Hangout",
    tone: "blue",
    x: 348,
    y: 266,
    floors: ["Refreshments & Student Hangout"],
    desc: "Campus Nescafe situated after the road behind D.S.W. & BBDEC, with full parking extending behind it.",
  },
  {
    id: "parking-south",
    name: "Campus Parking (Behind Nescafe)",
    shortLabel: "Parking",
    category: "Parking Zone",
    tone: "blue",
    x: 348,
    y: 336,
    floors: ["Main Student & Visitor Parking Extending Behind Nescafe"],
    desc: "Full-depth parking ground stretching all the way back behind Nescafe.",
  },
  {
    id: "nirmala-devi",
    name: "Dr. Nirmala Devi Girls Hostel",
    shortLabel: "Nirmala Devi",
    category: "Girls Hostel",
    tone: "red",
    x: 312,
    y: 184,
    floors: ["Girls Residential Wing"],
    desc: "Located along the rising main road right after the University Road turn.",
  },
  {
    id: "sheila-devi",
    name: "Smt. Sheila Devi Girls Hostel",
    shortLabel: "Sheila Devi Hostel",
    category: "Girls Hostel",
    tone: "red",
    x: 312,
    y: 132,
    floors: ["Girls Residential Wing"],
    desc: "Situated directly behind Dr. Nirmala Devi Girls Hostel.",
  },
  {
    id: "pmc-roundabout",
    name: "PMC Chowk (BBD Central Roundabout)",
    shortLabel: "PMC",
    category: "Central Landmark",
    tone: "red",
    x: 416,
    y: 224,
    floors: [
      "Central Campus Roundabout & BBD Monumental Pillar",
      "Connects H Block, BBDNIIT, Vidyawati Hostel & Nescafe",
    ],
    desc: "Iconic central roundabout in front of H Block featuring the tall BBD landmark tower.",
  },
  {
    id: "h-block",
    name: "H Block",
    shortLabel: "H Block",
    category: "Academic",
    tone: "amber",
    x: 414,
    y: 162,
    floors: [
      "Ground Floor: School of Legal Studies",
      "1st Floor: School of Computer Application",
      "2nd & 3rd Floor: School of Architecture and Planning",
      "4th & 5th Floor: School of Pharmacy",
      "6th Floor: School of Hotel Management",
    ],
    desc: "Large academic block directly in front of the PMC roundabout.",
  },
  {
    id: "vidyawati-hostel",
    name: "Smt. Vidyawati Girls Hostel",
    shortLabel: "Vidyawati Hostel",
    category: "Girls Hostel",
    tone: "red",
    x: 426,
    y: 326,
    floors: ["Sloped M-Wing & Open-Courtyard Girls Residential Complex"],
    desc: "Sloped M-wing residential complex angled from the Nescafe side toward PMC.",
  },
  {
    id: "bbdniit",
    name: "BBDNIIT Main Campus",
    shortLabel: "BBDNIIT",
    category: "Academic",
    tone: "blue",
    x: 478,
    y: 186,
    floors: [
      "CSE, AI/ML, IT, ECE, EE & Mechanical Engineering Wings",
      "Computer Labs & Seminar Halls",
      "Training & Placement Cell",
    ],
    desc: "Inverted L-shaped BBDNIIT engineering complex facing PMC beside H Block.",
  },
  {
    id: "new-bbdniit",
    name: "New Block BBDNIIT",
    shortLabel: "New Block BBDNIIT",
    category: "Academic",
    tone: "red",
    x: 540,
    y: 158,
    floors: ["New Block BBDNIIT Smart Classrooms & Labs"],
    desc: "Aligned beside BBDNIIT before the Auditorium road.",
  },
  {
    id: "bbd-girls-hostel",
    name: "BBD Girl's Hostel",
    shortLabel: "BBD Girls",
    category: "Girls Hostel",
    tone: "red",
    x: 515,
    y: 330,
    floors: ["Girls Residential Wing"],
    desc: "Located between Vidyawati Hostel and Shail Gupta Hostel.",
  },
  {
    id: "auditorium",
    name: "Main Auditorium",
    shortLabel: "Auditorium",
    category: "Events & Seminars",
    tone: "red",
    x: 604,
    y: 204,
    floors: ["Main BBDNIIT Auditorium (Fests, Hackathons & Seminars)"],
    desc: "Flagship campus auditorium positioned in front of the Admission Cell.",
  },
  {
    id: "admission-cell",
    name: "Admission Cell",
    shortLabel: "Admission Cell",
    category: "Admissions & Counseling",
    tone: "blue",
    x: 604,
    y: 136,
    floors: [
      "B.Tech, MBA, MCA & University Admissions Desk",
      "Counseling & Document Verification Office",
    ],
    desc: "Dedicated Admission Cell situated directly behind the Auditorium.",
  },
  {
    id: "shail-gupta-hostel",
    name: "Smt. Shail Gupta Girls Hostel",
    shortLabel: "Shail Gupta",
    category: "Girls Hostel",
    tone: "red",
    x: 598,
    y: 334,
    floors: ["Girls Residential Wing"],
    desc: "Located below the descending road across from the Auditorium.",
  },
  {
    id: "pnb-bank",
    name: "BBD PNB Bank",
    shortLabel: "BBD PNB Bank",
    category: "Bank & ATM",
    tone: "blue",
    x: 676,
    y: 354,
    floors: ["On-Campus Punjab National Bank Branch & ATM"],
    desc: "Located on the lower side after the side street past Shail Gupta Hostel.",
  },
  {
    id: "stadium-canteen",
    name: "Stadium Canteen",
    shortLabel: "Stadium Canteen",
    category: "Food & Refreshments",
    tone: "amber",
    x: 682,
    y: 222,
    floors: ["Main Campus & Stadium Food Court"],
    desc: "Situated along the upper side just before Dr. Akhilesh Das Gupta Stadium.",
  },
  {
    id: "gym",
    name: "Campus Gym",
    shortLabel: "Gym",
    category: "Fitness",
    tone: "amber",
    x: 682,
    y: 152,
    floors: ["Student & Faculty Gymnasium"],
    desc: "Located directly behind the Stadium Canteen.",
  },
  {
    id: "stadium",
    name: "Dr. Akhilesh Das Gupta Stadium",
    shortLabel: "Akhilesh Das Stadium",
    category: "Sports Arena",
    tone: "green",
    x: 804,
    y: 192,
    floors: [
      "International-Standard Cricket & Athletics Stadium",
      "Utkarsh Sports & EDM Night Arena",
    ],
    desc: "Large circular green stadium positioned high on the east side with the road curving around its lower half.",
  },
  {
    id: "cd-boys-hostel",
    name: "C & D Block Boys Hostel",
    shortLabel: "C & D Boys Hostel",
    category: "Boys Hostel",
    tone: "red",
    x: 938,
    y: 146,
    floors: ["C Block & D Block New Boys Residential Wings"],
    desc: "Upper-right boys hostel block beyond the stadium curve.",
  },
  {
    id: "b-boys-hostel",
    name: "B-Block Boys Hostel",
    shortLabel: "B-Block Hostel",
    category: "Boys Hostel",
    tone: "red",
    x: 938,
    y: 196,
    floors: ["B Block Boys Residential Wing"],
    desc: "Middle-right boys hostel block beyond the stadium curve.",
  },
  {
    id: "a-boys-hostel",
    name: "A-Block Boys Hostel",
    shortLabel: "A-Block Hostel",
    category: "Boys Hostel",
    tone: "red",
    x: 938,
    y: 246,
    floors: ["A Block Boys Residential Wing"],
    desc: "Lower-right boys hostel block beyond the stadium curve.",
  },
];

// Official Utkarsh Event Venue Markers (1 to 22)
const utkarshVenues = [
  { id: "u1", num: "1", name: "Registration Counter", x: 175, y: 242 },
  { id: "u2", num: "2", name: "Cultural Stage 2", x: 156, y: 302 },
  { id: "u3", num: "3", name: "Food Court", x: 348, y: 288 },
  { id: "u4", num: "4", name: "Life Style Stalls", x: 215, y: 242 },
  { id: "u5", num: "5", name: "Literary", x: 324, y: 404 },
  { id: "u6", num: "6", name: "Discipline Help Desk", x: 162, y: 262 },
  { id: "u7", num: "7", name: "Fine Arts Arena", x: 342, y: 228 },
  { id: "u8", num: "8", name: "Hotel Management Event", x: 392, y: 204 },
  { id: "u9", num: "9", name: "NSS Stall", x: 446, y: 226 },
  { id: "u10", num: "10", name: "Technical Events", x: 478, y: 218 },
  { id: "u11", num: "11", name: "Science Exhibition", x: 540, y: 218 },
  { id: "u12", num: "12", name: "Cultural Stage 1", x: 586, y: 242 },
  { id: "u13", num: "13", name: "Cultural Stage 3", x: 632, y: 242 },
  { id: "u14", num: "14", name: "Sports (Stadium)", x: 765, y: 185 },
  { id: "u15", num: "15", name: "EDM Night (DJ Night)", x: 842, y: 195 },
  { id: "u16", num: "16", name: "Accommodation Male (Outside Participants)", x: 912, y: 212 },
  { id: "u17", num: "17", name: "Accommodation Female (Outside Participants)", x: 515, y: 308 },
  { id: "u18", num: "18", name: "Parking (Authorities, Judges & Guests)", x: 348, y: 318 },
  { id: "u19", num: "19", name: "Parking (Faculties & Students)", x: 228, y: 304 },
  { id: "u20", num: "20", name: "Architecture Consultancy Stall", x: 325, y: 252 },
  { id: "u21", num: "21", name: "Promotional Stall", x: 375, y: 246 },
  { id: "u22", num: "22", name: "Fire Fighter Stall", x: 192, y: 232 },
];

const CampusMap = () => {
  const [mapMode, setMapMode] = useState("campus");
  const [selectedId, setSelectedId] = useState("pmc-roundabout");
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
              Campus Blocks (30)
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
                  ? "Search PMC, BBDNIIT, Faculty Parking..."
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

      {/* Main Split Viewport */}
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
              Hostels / Auditorium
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
                <linearGradient id="blueBldg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#1d4ed8" />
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

              {/* ================= CAMPUS COMPOUND & LAWNS ================= */}

              <path
                d="M 102 36 L 325 36 L 365 98 L 885 98 L 985 118 L 985 305 L 875 335 L 705 385 L 205 462 L 102 462 Z"
                fill="#e2e8f0"
                stroke="#94a3b8"
                strokeWidth="2.5"
              />

              {/* Green Campus Lawns */}
              <polygon
                points="120,54 305,54 335,212 120,248"
                fill="url(#campusGrass)"
              />
              <polygon
                points="120,285 382,255 382,452 120,452"
                fill="url(#campusGrass)"
              />
              <polygon
                points="385,112 715,112 715,245 385,212"
                fill="url(#campusGrass)"
              />
              <polygon
                points="385,252 695,295 695,375 385,375"
                fill="url(#campusGrass)"
              />

              {/* ================= ROAD NETWORK ================= */}

              {/* 1. Ayodhya Road (Left Vertical Highway) */}
              <rect x="42" y="34" width="56" height="432" fill="#475569" />
              <line
                x1="70"
                y1="34"
                x2="70"
                y2="466"
                stroke="#f8fafc"
                strokeWidth="2.5"
                strokeDasharray="11 9"
              />
              <text
                x="70"
                y="255"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="11"
                fontWeight="900"
                letterSpacing="2.5"
                transform="rotate(-90 70 255)"
              >
                AYODHYA ROAD
              </text>

              {/* 2. Main Campus Spine */}
              <path
                d="M 98 268 L 416 224 L 688 278 Q 716 284 736 302 Q 804 336 868 292 Q 892 268 892 198 L 916 198"
                fill="none"
                stroke="#334155"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <path
                d="M 98 268 L 416 224 L 688 278 Q 716 284 736 302 Q 804 336 868 292 Q 892 268 892 198 L 916 198"
                fill="none"
                stroke="#f8fafc"
                strokeWidth="1.4"
                strokeDasharray="8 8"
                opacity="0.7"
              />

              {/* 3. Curved Road to Univ. Main Building */}
              <path
                d="M 278 242 L 278 138 Q 278 88 228 88 L 145 88"
                fill="none"
                stroke="#475569"
                strokeWidth="9.5"
                strokeLinecap="round"
              />

              {/* 4. Side Road After Main Block BBDITM (Before Faculty Parking & DP Gupta Hostel) */}
              <line
                x1="194"
                y1="256"
                x2="194"
                y2="444"
                stroke="#64748b"
                strokeWidth="8.5"
                strokeLinecap="round"
              />

              {/* 5. Road Behind D.S.W. & BBDEC (Separating them from Nescafe & Parking) */}
              <line
                x1="316"
                y1="238"
                x2="316"
                y2="398"
                stroke="#64748b"
                strokeWidth="8.5"
                strokeLinecap="round"
              />

              {/* 6. Side Street Between New Block BBDNIIT & Auditorium */}
              <path
                d="M 568 254 L 568 158 L 635 158"
                fill="none"
                stroke="#64748b"
                strokeWidth="8"
                strokeLinecap="round"
              />

              {/* 7. Side Street Between Auditorium & Stadium Canteen */}
              <path
                d="M 646 268 L 646 168 L 710 168"
                fill="none"
                stroke="#64748b"
                strokeWidth="8"
                strokeLinecap="round"
              />

              {/* 8. Side Street Between Shail Gupta Hostel & BBD PNB Bank */}
              <line
                x1="638"
                y1="268"
                x2="638"
                y2="372"
                stroke="#64748b"
                strokeWidth="8.5"
                strokeLinecap="round"
              />

              {/* 9. Front-Only Stubs to C&D, B-Block & A-Block Boys Hostels */}
              <line x1="892" y1="146" x2="914" y2="146" stroke="#64748b" strokeWidth="7" />
              <line x1="892" y1="246" x2="914" y2="246" stroke="#64748b" strokeWidth="7" />
              <line x1="892" y1="146" x2="892" y2="246" stroke="#64748b" strokeWidth="7.5" strokeLinecap="round" />

              {/* ================= ALL CAMPUS BUILDINGS ================= */}

              {/* 1. University Main Building (UNCHANGED) */}
              <g filter="url(#bldgShadow)">
                <path
                  d="M 130 48 L 162 72 L 194 48 L 206 62 L 173 86 L 173 122 L 151 122 L 151 86 L 118 62 Z"
                  fill="#78350f"
                />
                <path
                  d="M 130 40 L 162 64 L 194 40 L 206 54 L 173 78 L 173 114 L 151 114 L 151 78 L 118 54 Z"
                  fill="url(#tanBldg)"
                />
              </g>

              {/* 2. North Parking (UNCHANGED) */}
              <g opacity="0.95">
                <rect
                  x="206"
                  y="114"
                  width="64"
                  height="38"
                  rx="6"
                  fill="#dbeafe"
                  stroke="#3b82f6"
                  strokeWidth="1.5"
                />
              </g>

              {/* 3. Ganesh Temple (UNCHANGED) */}
              <g filter="url(#bldgShadow)">
                <polygon points="132,212 150,248 114,248" fill="#92400e" />
                <polygon points="132,206 150,242 114,242" fill="#facc15" />
              </g>

              {/* 4. BBD Dental (UNCHANGED) */}
              <g filter="url(#bldgShadow)">
                <rect x="162" y="182" width="46" height="32" rx="5" fill="#7f1d1d" />
                <rect x="162" y="176" width="46" height="32" rx="5" fill="url(#brownBldg)" />
              </g>

              {/* 5. BBD Hub (UNCHANGED) */}
              <g filter="url(#bldgShadow)">
                <rect x="220" y="200" width="46" height="32" rx="5" fill="#1e3a8a" />
                <rect x="220" y="194" width="46" height="32" rx="5" fill="url(#blueBldg)" />
              </g>

              {/* 6. Main Block BBDITM (UNCHANGED) */}
              <g filter="url(#bldgShadow)">
                <rect x="118" y="294" width="66" height="78" rx="6" fill="#451a03" />
                <rect x="118" y="288" width="66" height="78" rx="6" fill="url(#brownBldg)" />
              </g>

              {/* 7. Larger Faculty Parking (Expanded Size) */}
              <g opacity="0.95">
                <rect
                  x="202"
                  y="272"
                  width="54"
                  height="72"
                  rx="6"
                  fill="#dbeafe"
                  stroke="#3b82f6"
                  strokeWidth="1.5"
                />
              </g>

              {/* 8. Justice DP Gupta Boys Hostel (Moved Down & Back, Aligned With BBDITM, Slightly Larger) */}
              <g filter="url(#bldgShadow)">
                <rect x="204" y="388" width="62" height="58" rx="6" fill="#9d174d" />
                <rect x="204" y="382" width="62" height="58" rx="6" fill="url(#pinkBldg)" />
              </g>

              {/* 9. D.S.W. & 10. BBDEC */}
              <g filter="url(#bldgShadow)">
                <rect x="264" y="262" width="40" height="26" rx="4" fill="#475569" />
                <rect x="264" y="257" width="40" height="26" rx="4" fill="#f8fafc" />
                <rect x="262" y="302" width="44" height="96" rx="5" fill="#9a3412" />
                <rect x="262" y="296" width="44" height="96" rx="5" fill="#fb923c" />
              </g>

              {/* 11. Nescafe & 12. Full Parking Behind Nescafe */}
              <g filter="url(#bldgShadow)">
                <rect x="328" y="254" width="42" height="26" rx="4" fill="#1e3a8a" />
                <rect x="328" y="249" width="42" height="26" rx="4" fill="#38bdf8" />
              </g>
              <g opacity="0.95">
                <rect
                  x="326"
                  y="286"
                  width="48"
                  height="112"
                  rx="6"
                  fill="#dbeafe"
                  stroke="#3b82f6"
                  strokeWidth="1.5"
                />
              </g>

              {/* 13. BBDITM (Aligned at Rear Beside DP Gupta Hostel) */}
              <g filter="url(#bldgShadow)">
                <rect x="282" y="416" width="84" height="34" rx="6" fill="#451a03" />
                <rect x="282" y="410" width="84" height="34" rx="6" fill="url(#brownBldg)" />
              </g>

              {/* 14. Dr. Nirmala Devi & 15. Smt. Sheila Devi Girls Hostels */}
              <g filter="url(#bldgShadow)">
                <rect x="292" y="116" width="40" height="34" rx="5" fill="#9d174d" />
                <rect x="292" y="110" width="40" height="34" rx="5" fill="url(#pinkBldg)" />
                <rect x="292" y="170" width="40" height="34" rx="5" fill="#9d174d" />
                <rect x="292" y="164" width="40" height="34" rx="5" fill="url(#pinkBldg)" />
              </g>

              {/* 16. H Block */}
              <g filter="url(#bldgShadow)">
                <rect x="386" y="146" width="56" height="40" rx="6" fill="#78350f" />
                <rect x="386" y="140" width="56" height="40" rx="6" fill="url(#tanBldg)" />
              </g>

              {/* PMC ROUNDABOUT + TALL CENTER POLE WITH HIGH "BBD" BANNER */}
              <g filter="url(#bldgShadow)">
                <circle
                  cx="416"
                  cy="224"
                  r="17"
                  fill="#22c55e"
                  stroke="#334155"
                  strokeWidth="5"
                />
                <line
                  x1="416"
                  y1="224"
                  x2="416"
                  y2="188"
                  stroke="#0f172a"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <rect
                  x="398"
                  y="174"
                  width="36"
                  height="16"
                  rx="4"
                  fill="#f41f4e"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x="416"
                  y="185"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9.5"
                  fontWeight="900"
                  letterSpacing="0.8"
                >
                  BBD
                </text>
              </g>

              {/* 17. Smt. Vidyawati Girls Hostel (Sloped Face Starting From Nescafe Side Angling Back) */}
              <g filter="url(#bldgShadow)">
                {/* 3D Extruded Base */}
                <path
                  d="M 384 274 L 468 294 L 468 364 L 452 364 L 452 324 L 430 342 L 408 320 L 408 358 L 392 358 Z"
                  fill="#9d174d"
                />
                {/* Top Roof: Sloped Front Bar Starting From Nescafe Side & Angling Back With M-Wings */}
                <path
                  d="M 384 268 L 468 288 L 468 358 L 452 358 L 452 318 L 430 336 L 408 314 L 408 352 L 392 352 Z"
                  fill="url(#pinkBldg)"
                />
              </g>

              {/* 18. BBDNIIT Main Campus */}
              <g filter="url(#bldgShadow)">
                <path
                  d="M 452 162 L 506 162 L 506 208 L 486 208 L 486 180 L 452 180 Z"
                  fill="#451a03"
                />
                <path
                  d="M 452 156 L 506 156 L 506 202 L 486 202 L 486 174 L 452 174 Z"
                  fill="url(#brownBldg)"
                />
              </g>

              {/* 19. New Block BBDNIIT */}
              <g filter="url(#bldgShadow)">
                <rect x="514" y="144" width="48" height="36" rx="5" fill="#701a75" />
                <rect x="514" y="138" width="48" height="36" rx="5" fill="url(#magentaBldg)" />
              </g>

              {/* 20. BBD Girl's Hostel */}
              <g filter="url(#bldgShadow)">
                <rect x="488" y="310" width="54" height="42" rx="6" fill="#9d174d" />
                <rect x="488" y="304" width="54" height="42" rx="6" fill="url(#pinkBldg)" />
              </g>

              {/* 21. Auditorium & 22. Admission Cell */}
              <g filter="url(#bldgShadow)">
                <rect x="578" y="124" width="54" height="26" rx="5" fill="#1e3a8a" />
                <rect x="578" y="118" width="54" height="26" rx="5" fill="url(#blueBldg)" />
                <rect x="576" y="186" width="58" height="42" rx="6" fill="#701a75" />
                <rect x="576" y="180" width="58" height="42" rx="6" fill="url(#magentaBldg)" />
              </g>

              {/* 23. Smt. Shail Gupta Girls Hostel */}
              <g filter="url(#bldgShadow)">
                <rect x="574" y="314" width="50" height="42" rx="6" fill="#9d174d" />
                <rect x="574" y="308" width="50" height="42" rx="6" fill="url(#pinkBldg)" />
              </g>

              {/* 24. BBD PNB Bank */}
              <g filter="url(#bldgShadow)">
                <rect x="650" y="334" width="52" height="40" rx="6" fill="#1e3a8a" />
                <rect x="650" y="328" width="52" height="40" rx="6" fill="#60a5fa" />
              </g>

              {/* 25. Stadium Canteen & 26. Campus Gym */}
              <g filter="url(#bldgShadow)">
                <rect x="658" y="138" width="48" height="26" rx="5" fill="#9a3412" />
                <rect x="658" y="132" width="48" height="26" rx="5" fill="#fb923c" />
                <rect x="656" y="204" width="52" height="36" rx="5" fill="#9a3412" />
                <rect x="656" y="198" width="52" height="36" rx="5" fill="#f59e0b" />
              </g>

              {/* 27. Dr. Akhilesh Das Gupta Stadium */}
              <g filter="url(#bldgShadow)">
                <circle cx="804" cy="198" r="78" fill="#c2410c" />
                <circle cx="804" cy="191" r="78" fill="#f97316" />
                <circle cx="804" cy="191" r="65" fill="url(#stadiumTurf)" />
              </g>

              {/* 28, 29, 30. C&D Block, B-Block & A-Block Boys Hostels */}
              <g filter="url(#bldgShadow)">
                <rect x="912" y="130" width="54" height="36" rx="5" fill="#9d174d" />
                <rect x="912" y="124" width="54" height="36" rx="5" fill="url(#pinkBldg)" />

                <rect x="912" y="180" width="54" height="36" rx="5" fill="#9d174d" />
                <rect x="912" y="174" width="54" height="36" rx="5" fill="url(#pinkBldg)" />

                <rect x="912" y="230" width="54" height="36" rx="5" fill="#9d174d" />
                <rect x="912" y="224" width="54" height="36" rx="5" fill="url(#pinkBldg)" />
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
                      46,
                      item.shortLabel.length * 5.2 + 10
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
                          y={item.y - 8.5}
                          width={pillWidth}
                          height="16.5"
                          rx="8.2"
                          fill={isSelected ? badgeBg : "#ffffff"}
                          stroke={badgeBg}
                          strokeWidth={isSelected ? "2.2" : "1.4"}
                        />
                        <text
                          x={item.x}
                          y={item.y + 2.6}
                          textAnchor="middle"
                          fill={isSelected ? "#ffffff" : "#0f172a"}
                          fontSize="7.6"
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