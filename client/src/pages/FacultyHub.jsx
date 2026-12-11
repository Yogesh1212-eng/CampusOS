import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import { resolveMediaUrl } from "../utils/mediaUrl";
import {
  GraduationCap,
  Search,
  MapPin,
  Clock,
  Mail,
  Sparkles,
  BookOpen,
  Bell,
  Users,
  Edit3,
  X,
  CheckCircle2,
  Briefcase,
  Camera,
  Trash2,
  Award,
  Crown,
  Maximize2,
} from "lucide-react";

const departments = [
  "All",
  "Administration & Leadership",
  "Computer Science & Engineering (CSE)",
  "AI & Machine Learning",
  "Information Technology (IT)",
  "Electronics & Communication (ECE)",
  "Electrical Engineering (EE)",
  "Mechanical Engineering (ME)",
  "Civil Engineering",
  "Applied Sciences & Humanities",
  "Management & Computer Applications",
];

const positionFilters = [
  { value: "All", label: "All Positions (Hierarchy Order)" },
  { value: "Director", label: "Director" },
  { value: "Dean", label: "Dean" },
  { value: "HOD", label: "Head of Department (HOD)" },
  { value: "Proctor", label: "Proctor Office Head" },
  { value: "Professor", label: "Professor" },
  { value: "Associate Professor", label: "Associate Professor" },
  { value: "Assistant Professor", label: "Assistant Professor" },
];

const designationPresets = [
  "Director",
  "Dean Academics",
  "Dean Student Welfare (DSW)",
  "Head of Department (HOD)",
  "Proctor Office Head",
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Senior Lecturer / Lab Coordinator",
];

const FacultyHub = () => {
  const { user, isAuthenticated } = useAuth();
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedPosition, setSelectedPosition] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Hover Photo-Box Full-Cover & Click Lightbox States
  const [hoveredPhotoId, setHoveredPhotoId] = useState(null);
  const [lightboxFaculty, setLightboxFaculty] = useState(null);

  // Edit Profile Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [removePhoto, setRemovePhoto] = useState(false);

  const [formData, setFormData] = useState({
    userId: "",
    name: "",
    designation: "Assistant Professor",
    department: "Computer Science & Engineering (CSE)",
    subjectsTaught: "",
    timing: "09:00 AM – 05:00 PM",
    cabinLocation: "",
    experience: "",
    isAvailableForMentoring: true,
  });
  const [saving, setSaving] = useState(false);

  const currentUserId = (user?._id || user?.id || "").toString();
  const isSystemAdmin = ["admin", "super_admin"].includes(user?.role);
  const isFaculty = user?.role === "faculty";

  const canEditFaculty = (fac) => {
    if (!isAuthenticated || !user) return false;
    if (isSystemAdmin) return true;
    return isFaculty && fac._id.toString() === currentUserId;
  };

  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedDept !== "All") params.append("department", selectedDept);
      if (selectedPosition !== "All")
        params.append("designation", selectedPosition);
      if (searchQuery.trim()) params.append("search", searchQuery.trim());

      const res = await api.get(`/faculty?${params.toString()}`);
      if (res.data?.success) {
        setFacultyList(res.data.faculty || []);
      }
    } catch (err) {
      console.error("Failed to fetch faculty directory:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchFaculty, 200);
    return () => clearTimeout(timer);
  }, [selectedDept, selectedPosition, searchQuery]);

  const openEditModal = (fac) => {
    setHoveredPhotoId(null);
    setPhotoFile(null);
    setPhotoPreview(resolveMediaUrl(fac.photoUrl));
    setRemovePhoto(false);
    setFormData({
      userId: fac._id,
      name: fac.name || "",
      designation: fac.designation || "Assistant Professor",
      department:
        fac.department || "Computer Science & Engineering (CSE)",
      subjectsTaught: fac.subjectsTaught || "",
      timing: fac.timing || "09:00 AM – 05:00 PM",
      cabinLocation: fac.cabinLocation || "",
      experience: fac.experience || "",
      isAvailableForMentoring: Boolean(fac.isAvailableForMentoring),
    });
    setModalOpen(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setRemovePhoto(false);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleDeletePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview("");
    setRemovePhoto(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("userId", formData.userId);
      payload.append("name", formData.name);
      payload.append("designation", formData.designation);
      payload.append("department", formData.department);
      payload.append("subjectsTaught", formData.subjectsTaught);
      payload.append("timing", formData.timing);
      payload.append("cabinLocation", formData.cabinLocation);
      payload.append("experience", formData.experience);
      payload.append(
        "isAvailableForMentoring",
        String(formData.isAvailableForMentoring)
      );
      payload.append("removePhoto", String(removePhoto));

      if (photoFile) {
        payload.append("photo", photoFile);
      }

      const res = await api.put("/faculty/profile", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.success) {
        setModalOpen(false);
        fetchFaculty();
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to update faculty profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-20 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel-3d rounded-[2rem] p-6 sm:p-9 animate-fade-up flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#f41f4e]/12 text-[#f41f4e] border border-[#f41f4e]/25 mb-3">
            <GraduationCap className="w-3.5 h-3.5" />
            BBDNIIT Leadership & Faculty Directory
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0f172a]">
            Faculty <span className="text-[#1d63ff]">Hub</span>
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 max-w-2xl">
            Meet BBDNIIT&apos;s Director, Deans, HODs, Proctor Office &
            Professors—hover over any portrait box to preview across the card
            or click to open full-screen.
          </p>
        </div>

        {/* Quick Faculty Action Shortcuts */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/academics"
            className="btn-3d-blue px-4 py-2.5 text-xs flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Notes, Timetable & Results
          </Link>
          <Link
            to="/notices"
            className="btn-3d-red px-4 py-2.5 text-xs flex items-center gap-1.5"
          >
            <Bell className="w-3.5 h-3.5" />
            Circulars
          </Link>
          <Link
            to="/clubs"
            className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-white/85 hover:bg-white text-[#0f172a] border border-[#0f172a]/12 shadow-sm flex items-center gap-1.5 transition"
          >
            <Users className="w-3.5 h-3.5 text-[#1d63ff]" />
            Clubs
          </Link>
        </div>
      </div>

      {/* Multi-Filter Console: Search + Department Filter + Position Filter */}
      <div className="glass-panel-3d rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, subject taught, cabin, or experience..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs sm:text-sm"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === "All" ? "All Departments" : dept}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
            >
              {positionFilters.map((pos) => (
                <option key={pos.value} value={pos.value}>
                  {pos.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Department Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {departments.map((dept) => {
            const active = selectedDept === dept;
            const shortDept =
              dept === "All"
                ? "All Departments"
                : dept.includes("(")
                ? dept.split("(")[1].replace(")", "")
                : dept;

            return (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#1d63ff] text-white shadow"
                    : "bg-white/80 text-[#475569] hover:bg-white hover:text-[#0f172a] border border-[#0f172a]/10"
                }`}
              >
                {shortDept}
              </button>
            );
          })}
        </div>
      </div>

      {/* Faculty Directory Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm font-bold text-[#1d63ff]">
          Loading BBDNIIT faculty directory...
        </div>
      ) : facultyList.length === 0 ? (
        <div className="glass-panel-3d rounded-3xl p-12 text-center">
          <GraduationCap className="w-10 h-10 text-[#f41f4e] mx-auto mb-3" />
          <h3 className="text-lg font-extrabold text-[#0f172a]">
            No Matching Faculty Profiles Found
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] mt-1 max-w-md mx-auto">
            Try clearing your department/position filter or assign the{" "}
            <strong>Faculty</strong> role to accounts from the Super Admin
            Dashboard.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facultyList.map((fac, idx) => {
            const isLeadership = fac.rank <= 4;
            const isRed = isLeadership || idx % 2 === 1;
            const editable = canEditFaculty(fac);
            const photoSrc = resolveMediaUrl(fac.photoUrl);
            const isPhotoHovered =
              Boolean(photoSrc) && hoveredPhotoId === fac._id;

            return (
              <TiltCard
                key={fac._id}
                glowColor={isRed ? "red" : "blue"}
                className={`${
                  isRed ? "glass-card-red" : "glass-card-blue"
                } relative overflow-hidden rounded-3xl p-6 flex flex-col justify-between gap-4 animate-fade-up`}
              >
                {/* FULL-CARD PHOTO OVERLAY (pointer-events-none so moving mouse off the photo box immediately restores the card) */}
                {photoSrc && (
                  <div
                    className={`absolute inset-0 z-20 pointer-events-none transition-all duration-300 ease-out ${
                      isPhotoHovered
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-95"
                    }`}
                  >
                    <img
                      src={photoSrc}
                      alt={fac.name}
                      className="w-full h-full object-cover object-top bg-white"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0f172a]/90 via-[#0f172a]/55 to-transparent p-5 pt-14 flex items-end justify-between gap-2 text-white">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#f41f4e] text-white mb-1">
                          {fac.designation}
                        </span>
                        <h3 className="text-lg font-black leading-tight">
                          {fac.name}
                        </h3>
                        <p className="text-[11px] text-blue-200 font-semibold">
                          {fac.department}
                        </p>
                      </div>
                      <span className="p-2 rounded-xl bg-white/20 backdrop-blur-md text-white shrink-0">
                        <Maximize2 className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                )}

                <div className="space-y-3.5">
                  {/* Top Row: Portrait Photo Box + Name + Position + Edit Button */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-4 min-w-0">
                      {photoSrc ? (
                        <div
                          onMouseEnter={() => setHoveredPhotoId(fac._id)}
                          onMouseLeave={() => setHoveredPhotoId(null)}
                          onClick={() => {
                            setHoveredPhotoId(null);
                            setLightboxFaculty({ ...fac, photoUrl: photoSrc });
                          }}
                          title="Hover to expand • Click for full view"
                          className="relative z-30 w-24 h-24 rounded-2xl overflow-hidden border-2 border-white shadow-lg shrink-0 bg-white cursor-zoom-in"
                        >
                          <img
                            src={photoSrc}
                            alt={fac.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                      ) : (
                        <div
                          className={`w-24 h-24 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shrink-0 ${
                            isRed
                              ? "bg-gradient-to-br from-[#ff3b6b] to-[#f41f4e]"
                              : "bg-gradient-to-br from-[#3b82f6] to-[#1d63ff]"
                          }`}
                        >
                          {(fac.name || "F").charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#f41f4e]/15 text-[#f41f4e] mb-1">
                          {isLeadership && <Crown className="w-3 h-3" />}
                          <span>{fac.designation}</span>
                        </div>
                        <h2 className="text-lg font-black text-[#0f172a] leading-tight truncate">
                          {fac.name}
                        </h2>
                        <p className="text-[11px] font-bold text-[#1d63ff] truncate mt-0.5">
                          {fac.department}
                        </p>
                      </div>
                    </div>

                    {editable && (
                      <button
                        type="button"
                        onClick={() => openEditModal(fac)}
                        className="relative z-30 p-2 rounded-xl bg-white/90 hover:bg-[#1d63ff] text-[#1d63ff] hover:text-white border border-[#1d63ff]/20 transition shrink-0 cursor-pointer shadow-sm"
                        title="Edit Photo & Profile"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Experience & Mentoring Status Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-white/90 text-[#0f172a] border border-[#0f172a]/10">
                      <Award className="w-3 h-3 text-[#1d63ff]" />
                      {fac.experience}
                    </span>

                    {fac.isAvailableForMentoring && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 border border-emerald-500/25">
                        <CheckCircle2 className="w-3 h-3" />
                        Mentoring Open
                      </span>
                    )}
                  </div>

                  {/* Subjects Taught, Timing & Cabin Location */}
                  <div className="space-y-2 pt-1 text-xs text-[#334155]">
                    <p className="flex items-start gap-2 font-semibold">
                      <Briefcase className="w-3.5 h-3.5 text-[#f41f4e] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0f172a]">
                          Subjects Taught:
                        </strong>{" "}
                        {fac.subjectsTaught}
                      </span>
                    </p>
                    <p className="flex items-start gap-2 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-[#1d63ff] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0f172a]">Cabin:</strong>{" "}
                        {fac.cabinLocation}
                      </span>
                    </p>
                    <p className="flex items-start gap-2 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-[#f41f4e] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0f172a]">Timing:</strong>{" "}
                        {fac.timing}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Email Contact Footer */}
                <div className="pt-3 border-t border-[#0f172a]/10">
                  <a
                    href={`mailto:${fac.email}?subject=Student%20Academic%20Query%20-%20CampusOS`}
                    className="w-full py-2.5 px-3 rounded-xl bg-white/90 hover:bg-[#1d63ff] text-[#1d63ff] hover:text-white border border-[#1d63ff]/25 text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span className="truncate">{fac.email}</span>
                  </a>
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}

      {/* FULL-SCREEN PHOTO LIGHTBOX MODAL ON CLICK */}
      {lightboxFaculty && (
        <div
          onClick={() => setLightboxFaculty(null)}
          className="fixed inset-0 z-50 bg-[#0f172a]/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-lg w-full bg-white rounded-3xl overflow-hidden shadow-2xl border border-white/20"
          >
            <button
              type="button"
              onClick={() => setLightboxFaculty(null)}
              className="absolute top-3.5 right-3.5 z-10 p-2.5 rounded-full bg-[#0f172a]/70 hover:bg-[#f41f4e] text-white transition cursor-pointer"
              title="Close Full Photo"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-slate-900 max-h-[70vh] flex items-center justify-center overflow-hidden">
              <img
                src={resolveMediaUrl(lightboxFaculty.photoUrl)}
                alt={lightboxFaculty.name}
                className="w-full h-full max-h-[70vh] object-contain"
              />
            </div>

            <div className="p-5 bg-white flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#f41f4e]/15 text-[#f41f4e]">
                  {lightboxFaculty.designation}
                </span>
                <h3 className="text-xl font-black text-[#0f172a] mt-1">
                  {lightboxFaculty.name}
                </h3>
                <p className="text-xs font-bold text-[#1d63ff]">
                  {lightboxFaculty.department} • {lightboxFaculty.cabinLocation}
                </p>
              </div>
              <span className="text-xs font-extrabold text-[#475569] bg-slate-100 px-3 py-1.5 rounded-xl">
                {lightboxFaculty.experience}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Edit Faculty Profile & Photo Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel-3d bg-white/95 rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl animate-fade-up space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#0f172a]/10 pb-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#1d63ff]">
                  <Sparkles className="w-3 h-3 text-[#f41f4e]" />
                  Faculty Card & Hierarchy Settings
                </span>
                <h2 className="text-lg font-black text-[#0f172a]">
                  Edit Faculty Profile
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

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* Professional Photo Upload & Delete Controls */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-[#0f172a]/10">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Faculty Preview"
                    className="w-24 h-24 rounded-2xl object-cover object-top border-2 border-[#1d63ff] shadow shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#1d63ff] text-white font-black text-2xl flex items-center justify-center shrink-0">
                    {(formData.name || "F").charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <p className="text-xs font-extrabold text-[#0f172a]">
                    Professional Portrait Photo
                  </p>
                  <p className="text-[11px] text-[#64748b]">
                    Upload a clear headshot (JPG, PNG, WEBP) or remove the
                    current photo anytime.
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                    <label className="px-3.5 py-1.5 rounded-xl bg-[#1d63ff] hover:bg-[#1e40af] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition">
                      <Camera className="w-3.5 h-3.5" />
                      {photoPreview ? "Change Photo" : "Upload Photo"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>

                    {photoPreview && (
                      <button
                        type="button"
                        onClick={handleDeletePhoto}
                        className="px-3 py-1.5 rounded-xl bg-[#f41f4e]/12 hover:bg-[#f41f4e] text-[#f41f4e] hover:text-white text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Name & Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Faculty Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g., Dr. R. K. Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Position / Rank (Auto-Sorts Top-Down) *
                  </label>
                  <select
                    value={formData.designation}
                    onChange={(e) =>
                      setFormData({ ...formData, designation: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                  >
                    {designationPresets.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                  Department *
                </label>
                <select
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({ ...formData, department: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                >
                  {departments
                    .filter((d) => d !== "All")
                    .map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                </select>
              </div>

              {/* Subjects Taught */}
              <div>
                <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                  Subjects Taught
                </label>
                <input
                  type="text"
                  value={formData.subjectsTaught}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      subjectsTaught: e.target.value,
                    })
                  }
                  placeholder="e.g., Operating Systems, DBMS & Compiler Design"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              {/* Timing & Cabin Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Campus Timing
                  </label>
                  <input
                    type="text"
                    value={formData.timing}
                    onChange={(e) =>
                      setFormData({ ...formData, timing: e.target.value })
                    }
                    placeholder="e.g., 09:00 AM – 05:00 PM"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Cabin Location
                  </label>
                  <input
                    type="text"
                    value={formData.cabinLocation}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        cabinLocation: e.target.value,
                      })
                    }
                    placeholder="e.g., BBDNIIT 3rd Floor, Right Wing"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                  />
                </div>
              </div>

              {/* Experience / Tenure */}
              <div>
                <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                  Experience & Tenure at BBDNIIT
                </label>
                <input
                  type="text"
                  value={formData.experience}
                  onChange={(e) =>
                    setFormData({ ...formData, experience: e.target.value })
                  }
                  placeholder="e.g., 14+ Years Experience • At BBDNIIT since 2015"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0f172a] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isAvailableForMentoring}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      isAvailableForMentoring: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-[#1d63ff]"
                />
                Available for student mentoring & project guidance
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold text-[#475569] bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-3d-blue px-5 py-2 text-xs cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Faculty Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyHub;