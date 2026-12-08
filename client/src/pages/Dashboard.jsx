import { useAuth } from "../context/AuthContext";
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
    subtitle: "Explore clubs, register for campus events, and access study notes.",
    cards: [
      { title: "Explore Clubs", desc: "Browse active BBDNIIT societies", icon: Users, tone: "blue" },
      { title: "Upcoming Events", desc: "Register & view your QR passes", icon: Calendar, tone: "red" },
      { title: "Academic Hub", desc: "Download branch & semester notes", icon: BookOpen, tone: "blue" },
      { title: "Official Notices", desc: "Check pinned college circulars", icon: Bell, tone: "red" },
      { title: "Campus Market", desc: "Buy & sell student essentials", icon: ShoppingBag, tone: "blue" },
      { title: "Lost & Found", desc: "Report or claim lost campus items", icon: Search, tone: "red" },
    ],
  },
  faculty: {
    badge: "Faculty Hub",
    subtitle: "Upload academic resources, manage notes, and share department updates.",
    cards: [
      { title: "Upload Study Notes", desc: "Share PDFs by subject & semester", icon: BookOpen, tone: "blue" },
      { title: "Academic Updates", desc: "Post syllabus & exam updates", icon: FileText, tone: "red" },
      { title: "Achievement Wall", desc: "Submit student/faculty milestones", icon: Award, tone: "blue" },
      { title: "Official Notices", desc: "View faculty circulars", icon: Bell, tone: "red" },
    ],
  },
  club_admin: {
    badge: "Club Admin Console",
    subtitle: "Manage your assigned club profile, host events, and scan QR tickets.",
    cards: [
      { title: "My Assigned Club", desc: "Edit club info, team & gallery", icon: Users, tone: "red" },
      { title: "Manage Events", desc: "Create & update club events", icon: Calendar, tone: "blue" },
      { title: "QR Attendance Scanner", desc: "Scan student tickets at venue", icon: QrCode, tone: "red" },
      { title: "Registrations", desc: "Track event participant lists", icon: FileText, tone: "blue" },
    ],
  },
  admin: {
    badge: "Admin Operations",
    subtitle: "Publish official notices, verify achievements, and moderate portal content.",
    cards: [
      { title: "Notices & Circulars", desc: "Publish & pin official notices", icon: Bell, tone: "red" },
      { title: "Achievement Wall", desc: "Verify & publish submissions", icon: Award, tone: "blue" },
      { title: "Club & Event Oversight", desc: "Monitor campus club activities", icon: Users, tone: "red" },
      { title: "Campus Policies", desc: "Update rules & student guidelines", icon: FileText, tone: "blue" },
    ],
  },
  super_admin: {
    badge: "Super Admin Authority",
    subtitle: "Full system governance, user role management, and portal administration.",
    cards: [
      { title: "User & Role Control", desc: "Assign Club Admin, Faculty & Admin roles", icon: Shield, tone: "red" },
      { title: "Club Directory Control", desc: "Create clubs & assign Club Admins", icon: Users, tone: "blue" },
      { title: "Event Oversight", desc: "Full control over all campus events", icon: Calendar, tone: "red" },
      { title: "Portal Policies & Notices", desc: "System-wide announcements & rules", icon: Bell, tone: "blue" },
    ],
  },
};

const Dashboard = () => {
  const { user } = useAuth();
  const config = roleConfigs[user?.role] || roleConfigs.student;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="glass-card-cream rounded-3xl p-7 mb-8 animate-fade-up flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#e11d38]/12 text-[#e11d38] border border-[#e11d38]/25 mb-2">
            {config.badge}
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1a1d24]">
            Welcome, <span className="text-[#1e3a6e]">{user?.name}</span>
          </h1>
          <p className="text-sm text-[#525866] mt-1">{config.subtitle}</p>
        </div>

        <div className="glass-card-blue px-4 py-3 rounded-2xl text-xs">
          <p className="text-[#525866]">Signed in as</p>
          <p className="font-bold text-[#1e3a6e] text-sm">{user?.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {config.cards.map((card, idx) => {
          const Icon = card.icon;
          const isRed = card.tone === "red";
          return (
            <div
              key={card.title}
              style={{ animationDelay: `${idx * 70}ms` }}
              className={`${
                isRed ? "glass-card-red" : "glass-card-blue"
              } rounded-2xl p-6 animate-fade-up cursor-pointer`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${
                  isRed
                    ? "bg-[#e11d38]/12 text-[#e11d38]"
                    : "bg-[#1e3a6e]/12 text-[#1e3a6e]"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#1a1d24]">{card.title}</h3>
              <p className="text-sm text-[#525866] mt-1">{card.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;