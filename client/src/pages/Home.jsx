import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import {
  Users,
  Calendar,
  BookOpen,
  ShoppingBag,
  Award,
  Bell,
  ArrowRight,
  Sparkles,
  QrCode,
  ShieldCheck,
  Layers,
} from "lucide-react";

const modules = [
  {
    title: "Clubs & Societies",
    desc: "Explore GDG on Campus, Rangbhoomi, Musical, Beauty & technical clubs.",
    icon: Users,
    tone: "blue",
  },
  {
    title: "Campus Events & QR Pass",
    desc: "Register for fests, workshops, and download instant QR entry passes.",
    icon: Calendar,
    tone: "red",
  },
  {
    title: "Academic Hub",
    desc: "Access semester notes, branch resources & faculty study materials.",
    icon: BookOpen,
    tone: "blue",
  },
  {
    title: "Notices & Circulars",
    desc: "Official BBDNIIT announcements, exam schedules & pinned updates.",
    icon: Bell,
    tone: "red",
  },
  {
    title: "Campus Marketplace",
    desc: "Buy, sell, or request books, drafters & essentials within campus.",
    icon: ShoppingBag,
    tone: "blue",
  },
  {
    title: "Achievement Wall",
    desc: "Celebrate hackathon wins, certifications & student milestones.",
    icon: Award,
    tone: "red",
  },
];

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* 3D HERO STAGE */}
      <div className="glass-panel-3d rounded-[2rem] p-8 md:p-12 mb-12 animate-fade-up grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/30 shadow-sm mb-5">
            <Sparkles className="w-3.5 h-3.5 text-[#f41f4e]" />
            BBDNIIT Centralized Campus Ecosystem
          </div>

          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[#0f172a] leading-[1.12]">
            One Unified Platform for{" "}
            <span className="text-[#1d63ff] drop-shadow-sm">Students,</span>{" "}
            <span className="text-[#f41f4e] drop-shadow-sm">
              Clubs & Faculty.
            </span>
          </h1>

          <p className="text-base md:text-lg text-[#475569] mt-4 leading-relaxed max-w-2xl">
            Manage club activities, register for events with instant QR tickets,
            access study materials, and stay updated with official BBDNIIT
            circulars—all inside one 3D smart workspace.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-8">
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

        {/* Right Side Floating 3D Interactive Glass Stack */}
        <div className="lg:col-span-5 flex flex-col gap-4 animate-float">
          <TiltCard
            glowColor="blue"
            className="glass-card-blue rounded-2xl p-5 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#1d63ff] text-white flex items-center justify-center shadow-lg shadow-[#1d63ff]/35">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1d63ff]">
                    Instant Event Pass
                  </p>
                  <p className="text-base font-extrabold text-[#0f172a]">
                    Smart QR Entry & Attendance
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/80 text-[#1d63ff]">
                LIVE
              </span>
            </div>
          </TiltCard>

          <TiltCard
            glowColor="red"
            className="glass-card-red rounded-2xl p-5 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#f41f4e] text-white flex items-center justify-center shadow-lg shadow-[#f41f4e]/35">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#f41f4e]">
                    5-Role Access Control
                  </p>
                  <p className="text-base font-extrabold text-[#0f172a]">
                    Student • Faculty • Club • Admin
                  </p>
                </div>
              </div>
              <Layers className="w-5 h-5 text-[#f41f4e]" />
            </div>
          </TiltCard>
        </div>
      </div>

      {/* 3D MODULE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((item, idx) => {
          const Icon = item.icon;
          const isRed = item.tone === "red";
          return (
            <TiltCard
              key={item.title}
              glowColor={item.tone}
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
    </div>
  );
};

export default Home;