import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import {
  Bell,
  Pin,
  Search,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Calendar,
  UserCheck,
  X,
  Sparkles,
  FileText,
} from "lucide-react";

const noticeCategories = [
  "All",
  "Exam & AKTU",
  "Academic",
  "Placement",
  "Events & Cultural",
  "Hostel & Admin",
  "General",
];

const emptyForm = {
  title: "",
  content: "",
  category: "Exam & AKTU",
  targetAudience: "All",
  attachmentUrl: "",
  isPinned: false,
};

const Notices = () => {
  const { user, isAuthenticated } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const currentUserId = (user?._id || user?.id || "").toString();
  const isSystemAdmin = ["admin", "super_admin"].includes(user?.role);
  const isFaculty = user?.role === "faculty";
  const canPublish = isAuthenticated && (isSystemAdmin || isFaculty);

  const canModifyNotice = (notice) => {
    if (!isAuthenticated || !user) return false;
    if (isSystemAdmin) return true;
    const posterId = (notice.postedBy?._id || notice.postedBy || "").toString();
    return isFaculty && posterId === currentUserId;
  };

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "All") params.append("category", selectedCategory);
      if (searchQuery.trim()) params.append("search", searchQuery.trim());

      const res = await api.get(`/notices?${params.toString()}`);
      if (res.data?.success) {
        setNotices(res.data.notices || []);
      }
    } catch (err) {
      console.error("Failed to fetch notices:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchNotices, 200);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery]);

  const openCreateModal = () => {
    setEditingNotice(null);
    setFormData(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (notice) => {
    setEditingNotice(notice);
    setFormData({
      title: notice.title || "",
      content: notice.content || "",
      category: notice.category || "General",
      targetAudience: notice.targetAudience || "All",
      attachmentUrl: notice.attachmentUrl || "",
      isPinned: Boolean(notice.isPinned),
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSaveNotice = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.title.trim() || !formData.content.trim()) {
      setFormError("Please enter both a notice title and full circular details.");
      return;
    }

    setSaving(true);
    try {
      if (editingNotice) {
        const res = await api.patch(`/notices/${editingNotice._id}`, formData);
        if (res.data?.success) {
          setModalOpen(false);
          setEditingNotice(null);
          fetchNotices();
        }
      } else {
        const res = await api.post("/notices", formData);
        if (res.data?.success) {
          setModalOpen(false);
          fetchNotices();
        }
      }
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to save notice. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (notice) => {
    try {
      const res = await api.patch(`/notices/${notice._id}/pin`);
      if (res.data?.success) {
        fetchNotices();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update pin status.");
    }
  };

  const handleDeleteNotice = async (notice) => {
    if (!window.confirm(`Delete circular "${notice.title}"?`)) return;
    try {
      const res = await api.delete(`/notices/${notice._id}`);
      if (res.data?.success) {
        setNotices((prev) => prev.filter((item) => item._id !== notice._id));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete notice.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-20 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel-3d rounded-[2rem] p-6 sm:p-9 animate-fade-up flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#f41f4e]/12 text-[#f41f4e] border border-[#f41f4e]/25 mb-3">
            <Bell className="w-3.5 h-3.5" />
            Official BBDNIIT Notice Board
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0f172a]">
            Notices & <span className="text-[#1d63ff]">Circulars</span>
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 max-w-2xl">
            Stay updated with official AKTU examination schedules, academic
            circulars, placement drives, and campus announcements.
          </p>
        </div>

        {canPublish && (
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-3d-red px-5 py-3.5 text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Publish Notice
          </button>
        )}
      </div>

      {/* Search & Category Filter Bar */}
      <div className="glass-panel-3d rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search circulars by title, AKTU exam notice, placement drive..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs sm:text-sm"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {noticeCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#1d63ff] text-white shadow-md shadow-[#1d63ff]/25"
                    : "bg-white/75 text-[#475569] hover:bg-white hover:text-[#0f172a] border border-[#0f172a]/10"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notices Feed */}
      {loading ? (
        <div className="py-16 text-center text-sm font-bold text-[#1d63ff]">
          Loading official circulars...
        </div>
      ) : notices.length === 0 ? (
        <div className="glass-panel-3d rounded-3xl p-12 text-center">
          <FileText className="w-10 h-10 text-[#f41f4e] mx-auto mb-3" />
          <h3 className="text-lg font-extrabold text-[#0f172a]">
            No Notices Found
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            No circulars match your current filter. Check back soon for campus
            updates.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {notices.map((notice, idx) => {
            const canEdit = canModifyNotice(notice);
            const isPinned = Boolean(notice.isPinned);

            return (
              <TiltCard
                key={notice._id}
                glowColor={isPinned || idx % 2 === 1 ? "red" : "blue"}
                className={`${
                  isPinned ? "glass-card-red" : "glass-card-blue"
                } rounded-3xl p-6 sm:p-7 animate-fade-up`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    {/* Badges Row */}
                    <div className="flex flex-wrap items-center gap-2">
                      {isPinned && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#f41f4e] text-white shadow-sm">
                          <Pin className="w-3 h-3" />
                          Pinned Circular
                        </span>
                      )}
                      <span className="px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/20">
                        {notice.category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/80 text-[#475569] border border-[#0f172a]/10">
                        For: {notice.targetAudience}
                      </span>
                    </div>

                    {/* Title */}
                    <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] leading-snug">
                      {notice.title}
                    </h2>

                    {/* Body */}
                    <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                      {notice.content}
                    </p>

                    {/* Attachment Link */}
                    {notice.attachmentUrl && (
                      <div className="pt-1">
                        <a
                          href={notice.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/90 hover:bg-[#1d63ff] text-[#1d63ff] hover:text-white border border-[#1d63ff]/25 text-xs font-extrabold shadow-sm transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          View Attached Circular / PDF
                        </a>
                      </div>
                    )}

                    {/* Author & Timestamp Footer */}
                    <div className="pt-3 border-t border-[#0f172a]/8 flex flex-wrap items-center gap-4 text-[11px] font-bold text-[#64748b]">
                      <span className="inline-flex items-center gap-1 text-[#0f172a]">
                        <UserCheck className="w-3.5 h-3.5 text-[#1d63ff]" />
                        Issued by {notice.postedBy?.name || "BBDNIIT Office"} (
                        {(notice.postedBy?.role || "admin")
                          .replace("_", " ")
                          .toUpperCase()}
                        )
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#f41f4e]" />
                        {new Date(notice.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Admin / Faculty Controls */}
                  {(isSystemAdmin || canEdit) && (
                    <div className="flex flex-row md:flex-col items-center md:items-end gap-2 shrink-0">
                      {isSystemAdmin && (
                        <button
                          type="button"
                          onClick={() => handleTogglePin(notice)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1 border transition cursor-pointer ${
                            isPinned
                              ? "bg-[#f41f4e] text-white border-[#f41f4e]"
                              : "bg-white/85 hover:bg-[#f41f4e]/10 text-[#0f172a] border-[#0f172a]/15"
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                          {isPinned ? "Unpin" : "Pin Top"}
                        </button>
                      )}

                      {canEdit && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(notice)}
                            className="px-3 py-1.5 rounded-xl text-[11px] font-extrabold bg-[#1d63ff]/12 hover:bg-[#1d63ff] text-[#1d63ff] hover:text-white transition inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNotice(notice)}
                            className="px-3 py-1.5 rounded-xl text-[11px] font-extrabold bg-[#f41f4e]/12 hover:bg-[#f41f4e] text-[#f41f4e] hover:text-white transition inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}

      {/* Publish / Edit Notice Modal (Faculty, Admin, Super Admin) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel-3d bg-white/95 rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl animate-fade-up space-y-5">
            <div className="flex items-center justify-between border-b border-[#0f172a]/10 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#f41f4e]">
                  <Sparkles className="w-3 h-3" />
                  Official Campus Circular
                </span>
                <h2 className="text-xl font-black text-[#0f172a]">
                  {editingNotice ? "Edit Circular" : "Publish New Notice"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-[#f41f4e] text-[#0f172a] hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-[#f41f4e]/12 border border-[#f41f4e]/30 text-xs font-bold text-[#be123c]">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveNotice} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                  Circular Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g., AKTU Odd Semester Practical Exam Schedule 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                  >
                    {noticeCategories
                      .filter((c) => c !== "All")
                      .map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Target Audience
                  </label>
                  <select
                    value={formData.targetAudience}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        targetAudience: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                  >
                    <option value="All">All (Students & Faculty)</option>
                    <option value="Students">Students Only</option>
                    <option value="Faculty">Faculty Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                  Circular Details / Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="Write complete announcement instructions, dates, room numbers, or deadlines..."
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                  Attachment / PDF Link (Optional)
                </label>
                <input
                  type="url"
                  value={formData.attachmentUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, attachmentUrl: e.target.value })
                  }
                  placeholder="https://drive.google.com/... or official circular URL"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              {isSystemAdmin && (
                <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0f172a] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isPinned}
                    onChange={(e) =>
                      setFormData({ ...formData, isPinned: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#f41f4e]"
                  />
                  Pin this circular to the top of the notice board
                </label>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-extrabold text-[#475569] bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-3d-blue px-5 py-2.5 text-xs cursor-pointer disabled:opacity-50"
                >
                  {saving
                    ? "Publishing..."
                    : editingNotice
                    ? "Save Changes"
                    : "Publish Notice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notices;