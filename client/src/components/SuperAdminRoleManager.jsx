import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import {
  Search,
  Shield,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  Crown,
} from "lucide-react";

const assignableRoles = [
  { value: "student", label: "Student" },
  { value: "faculty", label: "Faculty" },
  { value: "club_admin", label: "Club Admin" },
  { value: "admin", label: "Admin" },
];

const roleBadgeStyles = {
  super_admin: "bg-[#f41f4e]/15 text-[#f41f4e] border-[#f41f4e]/35",
  admin: "bg-purple-500/15 text-purple-700 border-purple-500/30",
  club_admin: "bg-[#1d63ff]/15 text-[#1d63ff] border-[#1d63ff]/35",
  faculty: "bg-amber-500/15 text-amber-800 border-amber-500/35",
  student: "bg-slate-500/12 text-slate-700 border-slate-500/25",
};

const SuperAdminRoleManager = () => {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [toast, setToast] = useState({ type: "", text: "" });

  const fetchUsers = async (query = "") => {
    setLoading(true);
    try {
      const res = await api.get(`/auth/users?search=${encodeURIComponent(query)}`);
      if (res.data?.success) {
        setUsers(res.data.users || []);
      }
    } catch (err) {
      setToast({
        type: "error",
        text: err.response?.data?.message || "Failed to load users.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    setToast({ type: "", text: "" });

    try {
      const res = await api.patch(`/auth/users/${userId}/role`, {
        role: newRole,
      });
      if (res.data?.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
        );
        setToast({
          type: "success",
          text: `${res.data.user.name} is now assigned as ${newRole.replace(
            "_",
            " "
          )}.`,
        });
      }
    } catch (err) {
      setToast({
        type: "error",
        text: err.response?.data?.message || "Unable to update user role.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="glass-panel-3d rounded-3xl p-5 sm:p-8 mt-8 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#f41f4e]/12 text-[#f41f4e] border border-[#f41f4e]/25 mb-2">
            <Shield className="w-3.5 h-3.5" />
            Super Admin Access Control
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f172a]">
            User & Role <span className="text-[#1d63ff]">Assignment</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Search any registered campus user by name or email to assign Faculty,
            Club Admin, or Admin permissions.
          </p>
        </div>

        {/* Live Search Box */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#1d63ff] absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search email or name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm font-medium"
          />
        </div>
      </div>

      {toast.text && (
        <div
          className={`mb-5 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            toast.type === "success"
              ? "bg-emerald-500/12 border-emerald-500/35 text-emerald-800"
              : "bg-[#f41f4e]/12 border-[#f41f4e]/35 text-[#be123c]"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-sm font-bold text-[#1d63ff]">
          Loading registered campus accounts...
        </div>
      ) : users.length === 0 ? (
        <div className="py-10 text-center text-sm text-[#475569]">
          No users found matching "{search}".
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#0f172a]/10 text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
                <th className="py-3 px-3">User</th>
                <th className="py-3 px-3">Current Role</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Assign Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0f172a]/8 text-sm">
              {users.map((u) => (
                <tr
                  key={u._id}
                  className="hover:bg-white/55 transition-colors"
                >
                  <td className="py-3.5 px-3">
                    <p className="font-bold text-[#0f172a]">{u.name}</p>
                    <p className="text-xs text-[#475569]">{u.email}</p>
                  </td>

                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide border ${
                        roleBadgeStyles[u.role] || roleBadgeStyles.student
                      }`}
                    >
                      {u.role === "super_admin" && (
                        <Crown className="w-3 h-3" />
                      )}
                      {u.role.replace("_", " ")}
                    </span>
                  </td>

                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold ${
                        u.isEmailVerified
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      {u.isEmailVerified ? "Verified" : "Unverified"}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-right">
                    {u.role === "super_admin" ? (
                      <span className="text-xs font-extrabold text-[#f41f4e] uppercase tracking-wider">
                        Protected Authority
                      </span>
                    ) : (
                      <select
                        value={u.role}
                        disabled={updatingId === u._id}
                        onChange={(e) =>
                          handleRoleChange(u._id, e.target.value)
                        }
                        className="px-3 py-1.5 rounded-xl glass-input text-xs font-bold text-[#0f172a] cursor-pointer disabled:opacity-50"
                      >
                        {assignableRoles.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SuperAdminRoleManager;