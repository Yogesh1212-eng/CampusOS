import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import ClubManageModal from "../components/ClubManageModal";
import {
  Search,
  Plus,
  Users,
  Sparkles,
  ArrowUpRight,
  Edit3,
  Trash2,
  CheckCircle2,
} from "lucide-react";

const filterCategories = [
  "All",
  "Technical",
  "Developer Community",
  "Cultural",
  "Drama & Theatre",
  "Music & Dance",
  "Fashion & Beauty",
  "Sports",
  "Literary",
  "Social & E-Cell",
];

const Clubs = () => {
  const { user } = useAuth();
  const [clubs, setClubs] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [onlyRecruiting, setOnlyRecruiting] = useState(false);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [clubToEdit, setClubToEdit] = useState(null);
  const [toast, setToast] = useState("");

  const isSystemAdmin = ["admin", "super_admin"].includes(user?.role);

  const fetchClubs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "All") params.append("category", selectedCategory);
      if (search.trim()) params.append("search", search.trim());
      if (onlyRecruiting) params.append("recruitmentOpen", "true");

      const res = await api.get(`/clubs?${params.toString()}`);
      if (res.data?.success) {
        setClubs(res.data.clubs || []);
      }
    } catch (err) {
      console.error("Failed to fetch clubs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchClubs, 250);
    return () => clearTimeout(timer);
  }, [selectedCategory, search, onlyRecruiting]);

  const handleOpenCreate = () => {
    setClubToEdit(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (e, club) => {
    e.preventDefault();
    e.stopPropagation();
    setClubToEdit(club);
    setModalOpen(true);
  };

  const handleDelete = async (e, clubId, clubName) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Remove "${clubName}" from the Club Directory?`)) return;

    try {
      const res = await api.delete(`/clubs/${clubId}`);
      if (res.data?.success) {
        setClubs((prev) => prev.filter((c) => c._id !== clubId));
        setToast(`"${clubName}" removed from directory.`);
        setTimeout(() => setToast(""), 3000);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Unable to remove club.");
    }
  };

  const handleSaved = () => {
    fetchClubs();
    setToast(clubToEdit ? "Club updated successfully!" : "New club created!");
    setTimeout(() => setToast(""), 3000);
  };

  const canEditClub = (club) => {
    if (!user) return false;
    if (isSystemAdmin) return true;
    return (
      user.role === "club_admin" &&
      club.clubAdmin &&
      (club.clubAdmin._id === user._id || club.clubAdmin._id === user.id)
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <div className="glass-panel-3d rounded-3xl p-6 sm:p-8 mb-8 animate-fade-up flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/25 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#f41f4e]" />
            BBDNIIT Student Societies
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0f172a]">
            Campus <span className="text-[#1d63ff]">Club</span>{" "}
            <span className="text-[#f41f4e]">Directory</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Discover technical communities, cultural societies, open recruitments,
            and student leads across BBDNIIT.
          </p>
        </div>

        {isSystemAdmin && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="btn-3d-red px-5 py-3 text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create New Club
          </button>
        )}
      </div>

      {toast && (
        <div className="mb-6 p-3.5 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fade-up">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Search & Category Filter Bar */}
      <div className="glass-panel-3d rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#1d63ff] absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clubs by name, tech stack, or tagline..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm font-medium"
            />
          </div>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/75 border border-[#f41f4e]/25 cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={onlyRecruiting}
              onChange={(e) => setOnlyRecruiting(e.target.checked)}
              className="w-4 h-4 accent-[#f41f4e]"
            />
            <span className="text-xs font-extrabold text-[#f41f4e] uppercase tracking-wider">
              Recruiting Open Only
            </span>
          </label>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {filterCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#1d63ff] text-white shadow-md shadow-[#1d63ff]/30"
                    : "bg-white/75 text-[#475569] hover:text-[#0f172a] border border-[#0f172a]/10"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Club Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm font-bold text-[#1d63ff]">
          Loading BBDNIIT Clubs...
        </div>
      ) : clubs.length === 0 ? (
        <div className="glass-panel-3d rounded-3xl p-12 text-center">
          <Users className="w-10 h-10 text-[#1d63ff] mx-auto mb-3 opacity-75" />
          <h3 className="text-lg font-extrabold text-[#0f172a]">
            No Clubs Found
          </h3>
          <p className="text-sm text-[#475569] mt-1">
            {isSystemAdmin
              ? 'Click "Create New Club" above to launch the first campus society!'
              : "Try clearing filters or check back soon."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubs.map((club, idx) => {
            const isRed = idx % 2 === 1;
            return (
              <Link
                key={club._id}
                to={`/clubs/${club.slug || club._id}`}
                className="block"
              >
                <TiltCard
                  glowColor={isRed ? "red" : "blue"}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  className={`${
                    isRed ? "glass-card-red" : "glass-card-blue"
                  } rounded-3xl p-6 h-full flex flex-col justify-between animate-fade-up`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {club.logo ? (
                          <img
                            src={club.logo}
                            alt={club.name}
                            className="w-12 h-12 rounded-2xl object-cover bg-white border border-white shadow-md shrink-0"
                          />
                        ) : (
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-md shrink-0 ${
                              isRed
                                ? "bg-gradient-to-br from-[#ff3b6b] to-[#f41f4e]"
                                : "bg-gradient-to-br from-[#3b82f6] to-[#1d63ff]"
                            }`}
                          >
                            {club.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/80 text-[#1d63ff] border border-[#1d63ff]/20">
                            {club.category}
                          </span>
                          <h3 className="text-lg font-extrabold text-[#0f172a] truncate mt-1">
                            {club.name}
                          </h3>
                        </div>
                      </div>

                      {club.recruitment?.isOpen && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#f41f4e] text-white shadow-sm shrink-0 animate-pulse">
                          Hiring
                        </span>
                      )}
                    </div>

                    {club.tagline && (
                      <p className="text-xs font-bold text-[#1d63ff] mb-2">
                        {club.tagline}
                      </p>
                    )}

                    <p className="text-sm text-[#475569] line-clamp-3 leading-relaxed">
                      {club.description}
                    </p>
                  </div>

                  <div className="pt-5 mt-5 border-t border-[#0f172a]/10 flex items-center justify-between gap-2">
                    <div className="text-xs text-[#475569] truncate">
                      {club.clubLeader?.name ? (
                        <span>
                          Lead:{" "}
                          <strong className="text-[#0f172a]">
                            {club.clubLeader.name}
                          </strong>
                        </span>
                      ) : (
                        <span>BBDNIIT Official Society</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {canEditClub(club) && (
                        <button
                          type="button"
                          onClick={(e) => handleOpenEdit(e, club)}
                          title="Edit Club"
                          className="p-2 rounded-xl bg-white/85 hover:bg-[#1d63ff] hover:text-white text-[#1d63ff] border border-[#1d63ff]/25 transition cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {isSystemAdmin && (
                        <button
                          type="button"
                          onClick={(e) =>
                            handleDelete(e, club._id, club.name)
                          }
                          title="Remove Club"
                          className="p-2 rounded-xl bg-white/85 hover:bg-[#f41f4e] hover:text-white text-[#f41f4e] border border-[#f41f4e]/25 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <span className="p-2 rounded-xl bg-white/85 text-[#0f172a]">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </TiltCard>
              </Link>
            );
          })}
        </div>
      )}

      <ClubManageModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        clubToEdit={clubToEdit}
        onSaved={handleSaved}
        isSystemAdmin={isSystemAdmin}
      />
    </div>
  );
};

export default Clubs;