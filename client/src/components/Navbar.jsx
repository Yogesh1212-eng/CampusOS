import { useState } from "react";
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
} from "lucide-react";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate("/login");
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-2 sm:top-3 z-50 px-3 sm:px-6">
      <nav className="max-w-7xl mx-auto glass-navbar rounded-2xl px-4 sm:px-6 py-2.5 sm:py-3 bg-white/60 backdrop-blur-2xl backdrop-saturate-150 border border-white/80 shadow-[0_10px_35px_rgba(15,23,42,0.08)] transition-all">
        <div className="flex items-center justify-between gap-2">
          {/* Brand Logo + Title */}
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

          {/* Clean Desktop Navigation (BBD Map + Auth/Dashboard Controls) */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/map"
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
                  className="px-4 py-2 rounded-xl text-sm font-bold text-[#1d63ff] bg-white/75 hover:bg-white border border-[#1d63ff]/25 shadow-sm transition"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="btn-3d-red px-4 py-2 text-sm flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex md:hidden items-center gap-2">
            {isAuthenticated && user && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/25">
                {user.role.replace("_", " ")}
              </span>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="p-2 rounded-xl bg-white/80 border border-[#1d63ff]/20 text-[#0f172a] hover:text-[#1d63ff] transition cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer (All Quick Links) */}
        {mobileOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-[#0f172a]/10 flex flex-col gap-2.5 animate-fade-up">
            <Link
              to="/"
              onClick={closeMenu}
              className="w-full px-4 py-2.5 rounded-xl text-sm font-bold text-[#0f172a] bg-white/75 hover:bg-white border border-[#0f172a]/10 flex items-center gap-2"
            >
              <Home className="w-4 h-4 text-[#1d63ff]" />
              Home
            </Link>

            <Link
              to="/map"
              onClick={closeMenu}
              className="w-full px-4 py-2.5 rounded-xl text-sm font-bold text-[#0f172a] bg-white/75 hover:bg-white border border-[#0f172a]/10 flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-[#1d63ff]" />
              BBD Campus Map
            </Link>

            <Link
              to="/clubs"
              onClick={closeMenu}
              className="w-full px-4 py-2.5 rounded-xl text-sm font-bold text-[#0f172a] bg-white/75 hover:bg-white border border-[#0f172a]/10 flex items-center gap-2"
            >
              <Users className="w-4 h-4 text-[#f41f4e]" />
              Clubs & Societies
            </Link>

            <Link
              to="/events"
              onClick={closeMenu}
              className="w-full px-4 py-2.5 rounded-xl text-sm font-bold text-[#0f172a] bg-white/75 hover:bg-white border border-[#0f172a]/10 flex items-center gap-2"
            >
              <Calendar className="w-4 h-4 text-[#1d63ff]" />
              Event Registration
            </Link>

            {isAuthenticated && user ? (
              <>
                <div className="px-4 py-2 rounded-xl bg-white/65 border border-[#1d63ff]/15 text-xs">
                  <p className="font-bold text-[#0f172a] truncate">{user.name}</p>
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
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-[#f41f4e] bg-white/80 hover:bg-[#f41f4e] hover:text-white border border-[#f41f4e]/35 transition flex items-center justify-center gap-2 cursor-pointer"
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
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-center text-[#1d63ff] bg-white/80 border border-[#1d63ff]/25"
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
        )}
      </nav>
    </header>
  );
};

export default Navbar;