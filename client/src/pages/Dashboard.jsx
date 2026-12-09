import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import SuperAdminRoleManager from "../components/SuperAdminRoleManager";
import {
  Users,
  Calendar,
  BookOpen,
  Bell,
  ShoppingBag,
  Search,
  Award,
  FileText,
  Shield,
  QrCode,
} from "lucide-react";

const roleConfigs = {
  student: {
    badge: "Student Portal",
    subtitle:
      "Explore BBDNIIT clubs, register for events with QR passes, and download academic notes.",
    cards: [
      { title: "Explore Clubs", desc: "Browse active BBDNIIT societies", icon: Users, tone: "blue", path: "/clubs" },
      { title: "Upcoming Events", desc: "Register & view your QR passes", icon: Calendar, tone: "red" },
      { title: "Academic Hub", desc: "Download branch & semester notes", icon: BookOpen, tone: "blue" },
      { title: "Official Notices", desc: "Check pinned college circulars", icon: Bell, tone: "red" },
      { title: "Campus Market", desc: "Buy & sell student essentials", icon: ShoppingBag, tone: "blue" },
      { title: "Lost & Found", desc: "Report or claim lost campus items", icon: Search, tone: "red" },
    ],
  },
  faculty: {
    badge: "Faculty Hub",
    subtitle:
      "Upload subject-wise study materials, share syllabus updates, and highlight student achievements.",
    cards: [
      { title: "Upload Study Notes", desc: "Share PDFs by subject & semester", icon: BookOpen, tone: "blue" },
      { title: "Academic Updates", desc: "Post syllabus & exam updates", icon: FileText, tone: "red" },
      { title: "Achievement Wall", desc: "Submit student/faculty milestones", icon: Award, tone: "blue" },
      { title: "Official Notices", desc: "View faculty circulars", icon: Bell, tone: "red" },
    ],
  },
  club_admin: {
    badge: "Club Admin Console",
    subtitle:
      "Manage your assigned club profile, host events, and scan student QR entry tickets.",
    cards: [
      { title: "My Assigned Club", desc: "Edit club info, team & gallery", icon: Users, tone: "red", path: "/clubs" },
      { title: "Manage Events", desc: "Create & update club events", icon: Calendar, tone: "blue" },
      { title: "QR Attendance Scanner", desc: "Scan student tickets at venue", icon: QrCode, tone: "red" },
      { title: "Registrations", desc: "Track event participant lists", icon: FileText, tone: "blue" },
    ],
  },
  admin: {
    badge: "Admin Operations",
    subtitle:
      "Publish official notices, verify achievements, and moderate portal content.",
    cards: [
      { title: "Notices & Circulars", desc: "Publish & pin official notices", icon: Bell, tone: "red" },
      { title: "Achievement Wall", desc: "Verify & publish submissions", icon: Award, tone: "blue" },
      { title: "Club & Event Oversight", desc: "Monitor campus club activities", icon: Users, tone: "red", path: "/clubs" },
      { title: "Campus Policies", desc: "Update rules & student guidelines", icon: FileText, tone: "blue" },
    ],
  },
  super_admin: {
    badge: "Super Admin Authority",
    subtitle:
      "Full system governance: assign Faculty, Club Admin, or Admin roles and manage campus operations.",
    cards: [
      { title: "Club Directory Control", desc: "Create clubs & assign Club Admins", icon: Users, tone: "blue", path: "/clubs" },
      { title: "Event Oversight", desc: "Full control over all campus events", icon: Calendar, tone: "red" },
      { title: "Notices & Circulars", desc: "Publish system-wide announcements", icon: Bell, tone: "blue" },
      { title: "Portal Policies", desc: "Configure BBDNIIT rules & guidelines", icon: Shield, tone: "red" },
    ],
  },
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const config = roleConfigs[user?.role] || roleConfigs.student;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-10">
      {/* Header Banner */}
      <div className="glass-panel-3d rounded-3xl p-6 sm:p-8 mb-8 animate-fade-up flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#f41f4e]/12 text-[#f41f4e] border border-[#f41f4e]/25 mb-2">
            {config.badge}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a]">
            Welcome, <span className="text-[#1d63ff]">{user?.name}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            {config.subtitle}
          </p>
        </div>

        <div className="glass-card-blue px-4 py-3 rounded-2xl text-xs shrink-0">
          <p className="text-[#475569] font-medium">Signed in as</p>
          <p className="font-extrabold text-[#1d63ff] text-sm break-all">
            {user?.email}
          </p>
        </div>
      </div>

      {/* Role Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {config.cards.map((card, idx) => {
          const Icon = card.icon;
          const isRed = card.tone === "red";
          return (
            <TiltCard
              key={card.title}
              glowColor={card.tone}
              onClick={() => card.path && navigate(card.path)}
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
                {card.title}
              </h3>
              <p className="text-sm text-[#475569] mt-1">{card.desc}</p>
            </TiltCard>
          );
        })}
      </div>

      {/* Super Admin Live Role & User Management Console */}
      {user?.role === "super_admin" && <SuperAdminRoleManager />}
    </div>
  );
};

export default Dashboard;