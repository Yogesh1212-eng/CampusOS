import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axiosInstance";
import TiltCard from "../components/TiltCard";
import {
  Users,
  Calendar,
  BookOpen,
  Bell,
  Award,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Search,
  Trash2,
  UserCog,
  AlertCircle,
  MapPin,
  GraduationCap,
} from "lucide-react";

const roleConfig = {
  student: {
    badge: "STUDENT PORTAL",
    tone: "blue",
    subtitle: "Access your enrolled clubs, QR event passes, study notes & notices.",
    cards: [
      {
        title: "BBD Campus Map",
        desc: "Explore interactive 3D map of buildings, labs & hostels",
        icon: MapPin,
        tone: "blue",
        path: "/map",
      },
      {
        title: "Explore Clubs",
        desc: "Browse & join technical and cultural societies",
        icon: Users,
        tone: "red",
        path: "/clubs",
      },
      {
        title: "Events & QR Passes",
        desc: "Register for campus events & view your QR tickets",
        icon: Calendar,
        tone: "blue",
        path: "/events",
      },
      {
        title: "Notices & Circulars",
        desc: "View official AKTU exam schedules & campus updates",
        icon: Bell,
        tone: "red",
        path: "/notices",
      },
      {
        title: "Academic Hub",
        desc: "Download branch & semester notes, timetables & results",
        icon: BookOpen,
        tone: "blue",
        path: "/academics",
      },
      {
        title: "Faculty Hub",
        desc: "Connect with BBDNIIT professors, cabins & mentoring hours",
        icon: GraduationCap,
        tone: "red",
        path: "/faculty",
      },
    ],
  },
  faculty: {
    badge: "FACULTY PORTAL",
    tone: "blue",
    subtitle: "Upload academic resources, post department notices & manage your faculty profile.",
    cards: [
      {
        title: "Faculty Hub & Profile",
        desc: "Update cabin location, mentoring hours & view directory",
        icon: GraduationCap,
        tone: "blue",
        path: "/faculty",
      },
      {
        title: "Department Notices",
        desc: "Publish academic circulars & exam schedules",
        icon: Bell,
        tone: "red",
        path: "/notices",
      },
      {
        title: "Academic Hub Uploads",
        desc: "Share PDFs, timetables, Quiz/CAT/PUT results & PYQs",
        icon: BookOpen,
        tone: "blue",
        path: "/academics",
      },
      // {
      //   title: "Campus Events",
      //   desc: "Browse upcoming BBDNIIT workshops & seminars",
      //   icon: Calendar,
      //   tone: "red",
      //   path: "/events",
      // },
      // {
      //   title: "Club Directory",
      //   desc: "Coordinate with student societies",
      //   icon: Users,
      //   tone: "blue",
      //   path: "/clubs",
      // },
    ],
  },
  club_admin: {
    badge: "CLUB ADMIN WORKSPACE",
    tone: "red",
    subtitle: "Manage your club profile, host events & scan student QR tickets.",
    cards: [
      {
        title: "My Club Profile",
        desc: "Update logo, core team, past events & recruitment",
        icon: Users,
        tone: "blue",
        path: "/clubs",
      },
      {
        title: "Host & Manage Events",
        desc: "Create events, view attendees & scan gate QR passes",
        icon: Calendar,
        tone: "red",
        path: "/events",
      },
      // {
      //   title: "Notices & Circulars",
      //   desc: "View official BBDNIIT announcements & circulars",
      //   icon: Bell,
      //   tone: "blue",
      //   path: "/notices",
      // },
      // {
      //   title: "Academic Hub",
      //   desc: "Browse semester notes, PYQs & AKTU resources",
      //   icon: BookOpen,
      //   tone: "red",
      //   path: "/academics",
      // },
      // {
      //   title: "Faculty Hub",
      //   desc: "Connect with faculty mentors & coordinators",
      //   icon: GraduationCap,
      //   tone: "blue",
      //   path: "/faculty",
      // },
    ],
  },
  admin: {
    badge: "CAMPUS ADMIN PANEL",
    tone: "blue",
    subtitle: "Oversee campus clubs, approve events, moderate posts & issue notices.",
    cards: [
      {
        title: "Clubs & Societies",
        desc: "Manage campus clubs and assignments",
        icon: Users,
        tone: "blue",
        path: "/clubs",
      },
      {
        title: "Event Oversight",
        desc: "Create, edit, scan & monitor all campus events",
        icon: Calendar,
        tone: "red",
        path: "/events",
      },
      {
        title: "Official Notices",
        desc: "Publish & pin campus-wide announcements",
        icon: Bell,
        tone: "blue",
        path: "/notices",
      },
      {
        title: "Academic Hub",
        desc: "Manage & feature AKTU study materials & notes",
        icon: BookOpen,
        tone: "red",
        path: "/academics",
      },
      {
        title: "Faculty Hub",
        desc: "Manage BBDNIIT faculty profiles & departments",
        icon: GraduationCap,
        tone: "blue",
        path: "/faculty",
      },
    ],
  },
  super_admin: {
    badge: "SUPER ADMIN AUTHORITY",
    tone: "red",
    subtitle:
      "Full system governance: assign Faculty, Club Admin, or Admin roles and manage campus operations.",
    cards: [
      {
        title: "Club Directory Control",
        desc: "Create clubs & assign Club Admins",
        icon: Users,
        tone: "blue",
        path: "/clubs",
      },
      {
        title: "Event Oversight",
        desc: "Full control over all campus events & QR check-ins",
        icon: Calendar,
        tone: "red",
        path: "/events",
      },
      {
        title: "Notices & Circulars",
        desc: "Publish & pin system-wide announcements",
        icon: Bell,
        tone: "blue",
        path: "/notices",
      },
      {
        title: "Academic Hub",
        desc: "Oversee & feature AKTU notes, PYQs & syllabus",
        icon: BookOpen,
        tone: "red",
        path: "/academics",
      },
      {
        title: "Faculty Hub",
        desc: "Manage BBDNIIT faculty directory & cabins",
        icon: GraduationCap,
        tone: "blue",
        path: "/faculty",
      },
      {
        title: "BBD Campus Map",
        desc: "Inspect 3D campus blueprint & Utkarsh event zones",
        icon: MapPin,
        tone: "red",
        path: "/map",
      },
    ],
  },
};

const allRoles = [
  { value: "student", label: "Student" },
  { value: "faculty", label: "Faculty" },
  { value: "club_admin", label: "Club Admin" },
  { value: "admin", label: "Admin" },
  { value: "super_admin", label: "Super Admin" },
];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const config = roleConfig[user?.role] || roleConfig.student;
  const isSuperAdmin = user?.role === "super_admin";

  // Super Admin User Management State
  const [usersList, setUsersList] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [actionMsg, setActionMsg] = useState({ type: "", text: "" });
  const [updatingId, setUpdatingId] = useState("");

  const fetchAllUsers = async () => {
    if (!isSuperAdmin) return;
    setUsersLoading(true);
    try {
      const res = await api.get("/auth/users");
      const list =
        res.data?.users ||
        res.data?.data ||
        (Array.isArray(res.data) ? res.data : []);
      setUsersList(list);
    } catch (err) {
      setActionMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to load registered users.",
      });
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (isSuperAdmin) {
      fetchAllUsers();
    }
  }, [isSuperAdmin]);

  const handleRoleChange = async (targetUserId, newRole) => {
    setUpdatingId(targetUserId);
    setActionMsg({ type: "", text: "" });
    try {
      const res = await api.patch(`/auth/users/${targetUserId}/role`, {
        role: newRole,
      });
      if (res.data?.success) {
        setUsersList((prev) =>
          prev.map((u) => (u._id === targetUserId ? { ...u, role: newRole } : u))
        );
        setActionMsg({
          type: "success",
          text: `Role updated to ${newRole.replace("_", " ").toUpperCase()}.`,
        });
      }
    } catch (err) {
      setActionMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to update user role.",
      });
    } finally {
      setUpdatingId("");
    }
  };

  const handleDeleteUser = async (targetUser) => {
    const currentUserId = (user?._id || user?.id || "").toString();
    if (targetUser._id === currentUserId) {
      setActionMsg({
        type: "error",
        text: "You cannot delete your own Super Admin account.",
      });
      return;
    }

    if (
      !window.confirm(
        `Delete user "${targetUser.name}" (${targetUser.email}) permanently?`
      )
    ) {
      return;
    }

    setUpdatingId(targetUser._id);
    setActionMsg({ type: "", text: "" });
    try {
      const res = await api.delete(`/auth/users/${targetUser._id}`);
      if (res.data?.success) {
        setUsersList((prev) => prev.filter((u) => u._id !== targetUser._id));
        setActionMsg({
          type: "success",
          text: `Deleted ${targetUser.name} (${targetUser.email}).`,
        });
      }
    } catch (err) {
      setActionMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to delete user.",
      });
    } finally {
      setUpdatingId("");
    }
  };

  const filteredUsers = usersList.filter((u) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const query = userSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      (u.name || "").toLowerCase().includes(query) ||
      (u.email || "").toLowerCase().includes(query);
    return matchesRole && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* 3D Role Banner */}
      <div className="glass-panel-3d rounded-3xl p-8 md:p-10 animate-fade-up flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider mb-3 ${
              config.tone === "red"
                ? "bg-[#f41f4e]/12 text-[#f41f4e] border border-[#f41f4e]/30"
                : "bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/30"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {config.badge}
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-[#0f172a]">
            Welcome, <span className="text-[#1d63ff]">{user?.name}</span>
          </h1>
          <p className="text-[#475569] mt-2 text-sm md:text-base max-w-2xl">
            {config.subtitle}
          </p>
        </div>

        <div className="glass-card-blue rounded-2xl px-5 py-4 shrink-0">
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
            Signed in as
          </p>
          <p className="text-sm font-extrabold text-[#0f172a] mt-0.5">
            {user?.email}
          </p>
        </div>
      </div>

      {/* 3D Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {config.cards.map((item, idx) => {
          const Icon = item.icon;
          const isRed = item.tone === "red";
          const isClickable = Boolean(item.path);

          return (
            <TiltCard
              key={item.title}
              glowColor={item.tone}
              onClick={() => isClickable && navigate(item.path)}
              style={{ animationDelay: `${idx * 80}ms` }}
              className={`${
                isRed ? "glass-card-red" : "glass-card-blue"
              } rounded-2xl p-6 animate-fade-up ${
                isClickable ? "cursor-pointer group" : ""
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${
                    isRed
                      ? "bg-gradient-to-br from-[#ff3b6b] to-[#f41f4e] shadow-[#f41f4e]/30"
                      : "bg-gradient-to-br from-[#3b82f6] to-[#1d63ff] shadow-[#1d63ff]/30"
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>

                {isClickable && (
                  <span className="p-2 rounded-xl bg-white/75 text-[#0f172a] group-hover:bg-[#0f172a] group-hover:text-white transition">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                )}
              </div>

              <h3 className="text-lg font-extrabold text-[#0f172a]">
                {item.title}
              </h3>
              <p className="text-sm text-[#475569] mt-1">{item.desc}</p>
            </TiltCard>
          );
        })}
      </div>

      {/* SUPER ADMIN USER & ROLE ASSIGNMENT CONSOLE */}
      {isSuperAdmin && (
        <div className="glass-panel-3d rounded-3xl p-6 sm:p-8 animate-fade-up space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#0f172a]/10 pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] mb-2">
                <UserCog className="w-3.5 h-3.5 text-[#f41f4e]" />
                5-Role Directory & Access Control
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f172a]">
                Registered Campus Accounts ({usersList.length})
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                View email verification status, assign Student, Faculty, Club Admin, Admin, or Super Admin roles, or remove accounts.
              </p>
            </div>

            {/* Search & Role Filter */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="pl-9 pr-3.5 py-2 rounded-xl glass-input text-xs w-full sm:w-60"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl glass-input text-xs font-bold"
              >
                <option value="all">All Roles</option>
                {allRoles.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {actionMsg.text && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 border ${
                actionMsg.type === "error"
                  ? "bg-[#f41f4e]/12 border-[#f41f4e]/30 text-[#be123c]"
                  : "bg-emerald-500/12 border-emerald-500/30 text-emerald-800"
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{actionMsg.text}</span>
            </div>
          )}

          {usersLoading ? (
            <p className="py-8 text-center text-xs font-bold text-[#1d63ff]">
              Loading registered users...
            </p>
          ) : filteredUsers.length === 0 ? (
            <p className="py-8 text-center text-xs font-semibold text-[#64748b]">
              No matching users found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#0f172a]/12 text-[#475569] uppercase text-[10px] font-extrabold">
                    <th className="py-3 px-3">Name</th>
                    <th className="py-3 px-3">Email ID</th>
                    <th className="py-3 px-3">Email Status</th>
                    <th className="py-3 px-3">Current Role</th>
                    <th className="py-3 px-3">Assign Role</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0f172a]/8">
                  {filteredUsers.map((u) => {
                    const currentUserId = (user?._id || user?.id || "").toString();
                    const isSelf = u._id === currentUserId;
                    const isEmailVerified = Boolean(
                      u.isVerified ?? u.isEmailVerified
                    );

                    return (
                      <tr key={u._id} className="hover:bg-white/60 transition">
                        <td className="py-3 px-3 font-extrabold text-[#0f172a]">
                          {u.name}{" "}
                          {isSelf && (
                            <span className="ml-1.5 px-2 py-0.5 rounded-full text-[9px] bg-[#1d63ff]/15 text-[#1d63ff]">
                              YOU
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#334155]">
                          {u.email}
                        </td>
                        <td className="py-3 px-3">
                          {isEmailVerified ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 border border-emerald-500/25">
                              <CheckCircle2 className="w-3 h-3" />
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 border border-amber-500/25">
                              <XCircle className="w-3 h-3" />
                              Unverified
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                              u.role === "super_admin"
                                ? "bg-[#f41f4e]/15 text-[#f41f4e]"
                                : u.role === "admin" || u.role === "club_admin"
                                ? "bg-[#1d63ff]/15 text-[#1d63ff]"
                                : "bg-slate-200/80 text-slate-700"
                            }`}
                          >
                            {u.role.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <select
                            disabled={updatingId === u._id || isSelf}
                            value={u.role}
                            onChange={(e) =>
                              handleRoleChange(u._id, e.target.value)
                            }
                            className="px-3 py-1.5 rounded-xl bg-white/90 border border-[#0f172a]/15 text-xs font-bold text-[#0f172a] cursor-pointer disabled:opacity-50"
                          >
                            {allRoles.map((r) => (
                              <option key={r.value} value={r.value}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            disabled={updatingId === u._id || isSelf}
                            onClick={() => handleDeleteUser(u)}
                            title={
                              isSelf
                                ? "Cannot delete your own account"
                                : "Delete user"
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#f41f4e]/12 hover:bg-[#f41f4e] text-[#f41f4e] hover:text-white font-extrabold text-[11px] transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;