import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Menu,
  X,
  Home,
  Users,
  Calendar,
  MapPin,
  Bell,
  BookOpen,
  GraduationCap,
} from "lucide-react";

const navFeatures = [
  { label: "Home", path: "/", icon: Home, tone: "blue" },
  { label: "BBD Campus Map", path: "/map", icon: MapPin, tone: "blue" },
  { label: "Clubs & Societies", path: "/clubs", icon: Users, tone: "red" },
  { label: "Event Registration", path: "/events", icon: Calendar, tone: "blue" },
  { label: "Notices & Circulars", path: "/notices", icon: Bell, tone: "red" },
  { label: "Academic Hub", path: "/academics", icon: BookOpen, tone: "blue" },
  { label: "Faculty Hub", path: "/faculty", icon: GraduationCap, tone: "red" },
];

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  // Close drawer when clicking outside navbar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header ref={navRef} className="sticky top-2 sm:top-3 z-50 px-3 sm:px-6">
      <nav className="max-w-7xl mx-auto relative glass-navbar rounded-2xl px-4 sm:px-6 py-2.5 sm:py-3 bg-white/60 backdrop-blur-2xl backdrop-saturate-150 border border-white/80 shadow-[0_10px_35px_rgba(15,23,42,0.08)] transition-all">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Brand Logo + Title (Navigates to Home) */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-3 sm:gap-4 group min-w-0"
          >
            <div className="p-1.5 sm:p-2 rounded-2xl bg-white/90 shadow-md border border-white shrink-0 transition-all duration-300 ease-out group-hover:scale-110 group-hover:-rotate-2 group-hover:shadow-lg group-hover:shadow-[#1d63ff]/20">
              <img
                src="/bbd-logo.png"
                alt="BBDNIIT"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="h-9 sm:h-11 w-auto object-contain transition-transform duration-300"
              />
            </div>
            <div className="truncate">
              <div className="flex items-center gap-0.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-[#1d63ff]">
                  Campus
                </span>
                <span className="text-xl sm:text-2xl font-black tracking-tight text-[#f41f4e]">
                  OS
                </span>
              </div>
              <p className="text-[9px] sm:text-[10px] font-bold tracking-[0.14em] text-[#0f172a]/70 uppercase truncate">
                BBDNIIT Smart Portal
              </p>
            </div>
          </Link>

          {/* Right: BBD Map + Auth/Dashboard + Far-Right 3-Line Menu (Both Laptop & Mobile) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Desktop Quick Controls */}
            <div className="hidden md:flex items-center gap-2.5">
              <Link
                to="/map"
                onClick={closeMenu}
                className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition ${
                  location.pathname.startsWith("/map")
                    ? "bg-[#1d63ff] text-white shadow-md shadow-[#1d63ff]/30"
                    : "text-[#0f172a] bg-white/75 hover:bg-white border border-[#0f172a]/12"
                }`}
              >
                <MapPin className="w-4 h-4 text-current" />
                BBD Map
              </Link>

              {isAuthenticated && user ? (
                <>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/30 shadow-sm">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#f41f4e]" />
                    {user.role.replace("_", " ")}
                  </span>

                  <Link
                    to="/dashboard"
                    onClick={closeMenu}
                    className={`px-4 py-2 text-sm flex items-center gap-2 ${
                      location.pathname === "/dashboard"
                        ? "btn-3d-blue"
                        : "rounded-xl font-bold text-[#1d63ff] bg-white/75 hover:bg-white border border-[#1d63ff]/25 shadow-sm transition"
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="px-3.5 py-2 rounded-xl text-sm font-bold text-[#f41f4e] bg-white/75 hover:bg-[#f41f4e] hover:text-white border border-[#f41f4e]/35 shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="px-4 py-2 rounded-xl text-sm font-bold text-[#1d63ff] bg-white/75 hover:bg-white border border-[#1d63ff]/25 shadow-sm transition"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={closeMenu}
                    className="btn-3d-red px-4 py-2 text-sm flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Compact Role Pill */}
            {isAuthenticated && user && (
              <span className="md:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/25">
                {user.role.replace("_", " ")}
              </span>
            )}

            {/* Far-Right 3-Line Menu Button (Visible on Both Laptop & Mobile) */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle Features Menu"
              title="All CampusOS Features"
              className={`p-2.5 rounded-xl border transition cursor-pointer ${
                menuOpen
                  ? "bg-[#1d63ff] text-white border-[#1d63ff] shadow-md shadow-[#1d63ff]/25"
                  : "bg-white/80 hover:bg-white border-[#1d63ff]/20 text-[#0f172a] hover:text-[#1d63ff]"
              }`}
            >
              {menuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Universal 3-Line Features Dropdown (Laptop & Mobile) */}
        {menuOpen && (
          <div className="mt-3 pt-3 border-t border-[#0f172a]/10 md:absolute md:right-0 md:top-full md:mt-2.5 md:w-80 md:p-4 md:rounded-2xl md:bg-white/95 md:backdrop-blur-2xl md:border md:border-white md:shadow-[0_20px_50px_rgba(15,23,42,0.16)] flex flex-col gap-2 animate-fade-up">
            <p className="px-2 text-[10px] font-black uppercase tracking-widest text-[#64748b]">
              CampusOS Modules
            </p>

            {navFeatures.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeMenu}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 transition ${
                    isActive
                      ? "bg-[#1d63ff] text-white shadow-sm"
                      : "text-[#0f172a] bg-white/80 hover:bg-[#1d63ff]/10 border border-[#0f172a]/8"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? "text-white"
                        : item.tone === "red"
                        ? "text-[#f41f4e]"
                        : "text-[#1d63ff]"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* Mobile-Only Account & Auth Controls inside Drawer */}
            <div className="md:hidden pt-2 mt-1 border-t border-[#0f172a]/10 flex flex-col gap-2">
              {isAuthenticated && user ? (
                <>
                  <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-[#1d63ff]/15 text-xs">
                    <p className="font-bold text-[#0f172a] truncate">
                      {user.name}
                    </p>
                    <p className="text-[#475569] truncate">{user.email}</p>
                  </div>

                  <Link
                    to="/dashboard"
                    onClick={closeMenu}
                    className="w-full btn-3d-blue py-2.5 px-4 text-sm flex items-center justify-center gap-2"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Open Dashboard
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-[#f41f4e] bg-white hover:bg-[#f41f4e] hover:text-white border border-[#f41f4e]/35 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-center text-[#1d63ff] bg-white border border-[#1d63ff]/25"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={closeMenu}
                    className="w-full btn-3d-red py-2.5 px-4 text-sm flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;