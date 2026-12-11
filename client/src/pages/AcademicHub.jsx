import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import { resolveMediaUrl } from "../utils/mediaUrl";
import {
  BookOpen,
  Search,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  UserCheck,
  X,
  Sparkles,
  FileText,
  Star,
  Download,
  GraduationCap,
  CalendarClock,
  Award,
  Upload,
  Link2,
  FileSpreadsheet,
} from "lucide-react";

const hubSections = [
  {
    id: "Study Materials",
    label: "Study Materials",
    icon: BookOpen,
    buttonLabel: "Upload Study Material",
    types: [
      "All",
      "Lecture Notes",
      "AKTU PYQs",
      "Quantum",
      "Lab Manual",
      "Syllabus",
      "Assignment & Question Bank",
    ],
  },
  {
    id: "Time Table",
    label: "Time Table",
    icon: CalendarClock,
    buttonLabel: "Upload Time Table PDF",
    types: ["All", "Semester / Year Time Table"],
  },
  {
    id: "Results & Marks",
    label: "Results & Marks",
    icon: Award,
    buttonLabel: "Upload Result / Marks",
    types: [
      "All",
      "Quiz Result",
      "CATE/CAPE Result (Internal Sessional)",
      "PUT Marks",
    ],
  },
];

const branches = [
  "All",
  "CSE",
  "AI & ML",
  "IT",
  "ECE",
  "EE",
  "ME",
  "Civil",
  "First Year (Common)",
  "MBA / MCA",
  "All Branches",
];

const semesters = [
  "All",
  "1st Sem",
  "2nd Sem",
  "3rd Sem",
  "4th Sem",
  "5th Sem",
  "6th Sem",
  "7th Sem",
  "8th Sem",
];

const getSemesterOrder = (sem = "") => {
  const idx = semesters.indexOf(sem);
  return idx > 0 ? idx : 99;
};

const AcademicHub = () => {
  const { user, isAuthenticated } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeSection, setActiveSection] = useState("Study Materials");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedSemester, setSelectedSemester] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Upload / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [uploadMode, setUploadMode] = useState("file"); // "file" | "link"
  const [selectedFile, setSelectedFile] = useState(null);
  const [formData, setFormData] = useState({
    section: "Study Materials",
    title: "",
    subjectName: "",
    subjectCode: "",
    branch: "CSE",
    semester: "1st Sem",
    materialType: "Lecture Notes",
    fileUrl: "",
    description: "",
    isFeatured: false,
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const currentSectionObj =
    hubSections.find((s) => s.id === activeSection) || hubSections[0];

  const currentUserId = (user?._id || user?.id || "").toString();
  const isSystemAdmin = ["admin", "super_admin"].includes(user?.role);
  const isFaculty = user?.role === "faculty";
  const canUpload = isAuthenticated && (isSystemAdmin || isFaculty);

  const canModifyResource = (item) => {
    if (!isAuthenticated || !user) return false;
    if (isSystemAdmin) return true;
    const uploaderId = (item.uploadedBy?._id || item.uploadedBy || "").toString();
    return isFaculty && uploaderId === currentUserId;
  };

  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("section", activeSection);
      if (selectedBranch !== "All") params.append("branch", selectedBranch);
      if (selectedSemester !== "All") params.append("semester", selectedSemester);
      if (selectedType !== "All") params.append("materialType", selectedType);
      if (searchQuery.trim()) params.append("search", searchQuery.trim());

      const res = await api.get(`/resources?${params.toString()}`);
      if (res.data?.success) {
        const fetched = [...(res.data.resources || [])];

        // Enforce strict ascending semester hierarchy: 1st Sem -> 2nd Sem -> ... -> 8th Sem
        fetched.sort((a, b) => {
          if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) {
            return a.isFeatured ? -1 : 1;
          }
          const semDiff =
            getSemesterOrder(a.semester) - getSemesterOrder(b.semester);
          if (semDiff !== 0) return semDiff;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

        setResources(fetched);
      }
    } catch (err) {
      console.error("Failed to fetch academic resources:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchResources, 180);
    return () => clearTimeout(timer);
  }, [
    activeSection,
    selectedBranch,
    selectedSemester,
    selectedType,
    searchQuery,
  ]);

  const handleSwitchSection = (secId) => {
    setActiveSection(secId);
    setSelectedType("All");
  };

  const getDefaultTypeForSection = (secId) => {
    if (secId === "Time Table") return "Semester / Year Time Table";
    if (secId === "Results & Marks") return "Quiz Result";
    return "Lecture Notes";
  };

  const openCreateModal = () => {
    setEditingResource(null);
    setUploadMode("file");
    setSelectedFile(null);
    setFormData({
      section: activeSection,
      title: "",
      subjectName: "",
      subjectCode: "",
      branch: "CSE",
      semester: "1st Sem",
      materialType: getDefaultTypeForSection(activeSection),
      fileUrl: "",
      description: "",
      isFeatured: false,
    });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingResource(item);
    setUploadMode(item.fileName ? "file" : "link");
    setSelectedFile(null);
    const normalizedType =
      item.materialType === "AKTU PYQs / Quantum"
        ? "AKTU PYQs"
        : item.materialType || getDefaultTypeForSection(activeSection);

    setFormData({
      section: item.section || activeSection,
      title: item.title || "",
      subjectName: item.subjectName || "",
      subjectCode: item.subjectCode || "",
      branch: item.branch || "CSE",
      semester: item.semester || "1st Sem",
      materialType: normalizedType,
      fileUrl: item.fileUrl || "",
      description: item.description || "",
      isFeatured: Boolean(item.isFeatured),
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSaveResource = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.title.trim()) {
      setFormError("Please enter a title.");
      return;
    }

    if (
      formData.section === "Study Materials" &&
      !formData.subjectName.trim()
    ) {
      setFormError("Please enter the subject name.");
      return;
    }

    if (uploadMode === "file" && !selectedFile && !editingResource) {
      setFormError(
        "Please select a PDF, Image, or Excel file from your computer."
      );
      return;
    }

    if (uploadMode === "link" && !formData.fileUrl.trim()) {
      setFormError("Please paste a valid Google Drive or PDF link.");
      return;
    }

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("section", formData.section);
      payload.append("title", formData.title.trim());
      payload.append("subjectName", formData.subjectName.trim());
      payload.append("subjectCode", formData.subjectCode.trim());
      payload.append("branch", formData.branch);
      payload.append("semester", formData.semester);
      payload.append("materialType", formData.materialType);
      payload.append("description", formData.description.trim());
      payload.append("isFeatured", String(formData.isFeatured));

      if (uploadMode === "file" && selectedFile) {
        payload.append("file", selectedFile);
      } else {
        payload.append("fileUrl", formData.fileUrl.trim());
      }

      const config = {
        headers: { "Content-Type": "multipart/form-data" },
      };

      if (editingResource) {
        const res = await api.patch(
          `/resources/${editingResource._id}`,
          payload,
          config
        );
        if (res.data?.success) {
          setModalOpen(false);
          setEditingResource(null);
          fetchResources();
        }
      } else {
        const res = await api.post("/resources", payload, config);
        if (res.data?.success) {
          setModalOpen(false);
          fetchResources();
        }
      }
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to upload. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResource = async (item) => {
    if (!window.confirm(`Remove "${item.title}" from Academic Hub?`)) return;
    try {
      const res = await api.delete(`/resources/${item._id}`);
      if (res.data?.success) {
        setResources((prev) => prev.filter((r) => r._id !== item._id));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete resource.");
    }
  };

  const handleOpenResource = async (item) => {
    try {
      const res = await api.patch(`/resources/${item._id}/access`);
      if (res.data?.success) {
        setResources((prev) =>
          prev.map((r) =>
            r._id === item._id
              ? { ...r, downloadsCount: res.data.downloadsCount }
              : r
          )
        );
      }
    } catch {
      // Non-blocking counter update
    }
  };

  const activeModalSectionObj =
    hubSections.find((s) => s.id === formData.section) || hubSections[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-20 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel-3d rounded-[2rem] p-6 sm:p-9 animate-fade-up flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/25 mb-3">
            <BookOpen className="w-3.5 h-3.5 text-[#f41f4e]" />
            BBDNIIT & AKTU Digital Academic Portal
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0f172a]">
            Academic <span className="text-[#1d63ff]">Hub</span>
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 max-w-2xl">
            Access AKTU lecture notes, PYQs & Quantum series (sorted 1st to
            8th Semester), combined class time tables, and official Quiz, CAT &
            PUT result sheets.
          </p>
        </div>

        {canUpload && (
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-3d-blue px-5 py-3.5 text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {currentSectionObj.buttonLabel}
          </button>
        )}
      </div>

      {/* 3 Main Section Tabs: Study Materials | Time Table | Results & Marks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {hubSections.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleSwitchSection(sec.id)}
              className={`p-4 rounded-2xl border text-left transition flex items-center gap-3 cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-[#1d63ff] to-[#1e40af] text-white border-[#1d63ff] shadow-lg shadow-[#1d63ff]/25"
                  : "glass-panel-3d text-[#0f172a] hover:bg-white border-white"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-[#1d63ff]/12 text-[#1d63ff]"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-black">{sec.label}</p>
                <p
                  className={`text-[11px] font-semibold ${
                    isActive ? "text-blue-100" : "text-[#64748b]"
                  }`}
                >
                  {sec.id === "Study Materials"
                    ? "Notes, PYQs, Quantum, Lab Manuals & Syllabus"
                    : sec.id === "Time Table"
                    ? "Combined Semester & Year Schedules"
                    : "Quiz, CAT Sessional & PUT Marks Sheets"}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Multi-Filter & Search Console */}
      <div className="glass-panel-3d rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-6">
            <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeSection === "Time Table"
                  ? "Search 3rd Year Time Table, Odd Sem 2026 Schedule..."
                  : activeSection === "Results & Marks"
                  ? "Search CAT-1 Result, Quiz Marks, PUT Result..."
                  : "Search by subject, AKTU code (e.g. BCS501), Quantum, PYQs..."
              }
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs sm:text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
            >
              {branches.map((b) => (
                <option key={b} value={b}>
                  {b === "All" ? "All Branches" : b}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
            >
              {semesters.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All Semesters (1st – 8th)" : s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sub-Category Filter Pills */}
        {currentSectionObj.types.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {currentSectionObj.types.map((type) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? "bg-[#f41f4e] text-white shadow-md shadow-[#f41f4e]/25"
                      : "bg-white/75 text-[#475569] hover:bg-white hover:text-[#0f172a] border border-[#0f172a]/10"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm font-bold text-[#1d63ff]">
          Loading {activeSection.toLowerCase()}...
        </div>
      ) : resources.length === 0 ? (
        <div className="glass-panel-3d rounded-3xl p-12 text-center">
          <FileText className="w-10 h-10 text-[#1d63ff] mx-auto mb-3" />
          <h3 className="text-lg font-extrabold text-[#0f172a]">
            No {activeSection} Uploaded Yet
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            {canUpload
              ? `Click "${currentSectionObj.buttonLabel}" above to upload a PDF, image, Excel sheet, or Google Drive link.`
              : "Check back soon for updates from your department faculty."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map((item, idx) => {
            const canEdit = canModifyResource(item);
            const isFeatured = Boolean(item.isFeatured);
            const resolvedUrl = resolveMediaUrl(item.fileUrl);

            return (
              <TiltCard
                key={item._id}
                glowColor={isFeatured || idx % 2 === 1 ? "red" : "blue"}
                className={`${
                  isFeatured ? "glass-card-red" : "glass-card-blue"
                } rounded-3xl p-6 flex flex-col justify-between gap-4 animate-fade-up`}
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {isFeatured && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#f41f4e] text-white">
                          <Star className="w-3 h-3" />
                          Pinned
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#1d63ff]/12 text-[#1d63ff]">
                        {item.branch}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-white/85 text-[#334155] border border-[#0f172a]/10">
                        {item.semester}
                      </span>
                    </div>

                    {item.subjectCode && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-[#0f172a] text-white">
                        {item.subjectCode}
                      </span>
                    )}
                  </div>

                  {/* Type & Title */}
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#f41f4e] flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5" />
                      {item.materialType}
                      {item.subjectName &&
                      item.section === "Study Materials"
                        ? ` • ${item.subjectName}`
                        : ""}
                    </p>
                    <h2 className="text-lg font-black text-[#0f172a] mt-1 leading-snug">
                      {item.title}
                    </h2>
                  </div>

                  {item.fileName && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-[#0f172a]/10 text-[11px] font-bold text-[#334155] max-w-full">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-[#1d63ff] shrink-0" />
                      <span className="truncate">{item.fileName}</span>
                    </div>
                  )}

                  {item.description && (
                    <p className="text-xs text-[#475569] leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="space-y-3 pt-3 border-t border-[#0f172a]/10">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#64748b]">
                    <span className="inline-flex items-center gap-1 text-[#0f172a] truncate max-w-[65%]">
                      <UserCheck className="w-3.5 h-3.5 text-[#1d63ff] shrink-0" />
                      <span className="truncate">
                        {item.uploadedBy?.name || "BBDNIIT Faculty"}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#1d63ff]">
                      <Download className="w-3.5 h-3.5" />
                      {item.downloadsCount || 0} opens
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={resolvedUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => handleOpenResource(item)}
                      className="flex-1 btn-3d-blue py-2.5 px-3 text-xs flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View / Download File
                    </a>

                    {canEdit && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-2.5 rounded-xl bg-white/90 hover:bg-[#1d63ff] text-[#1d63ff] hover:text-white border border-[#1d63ff]/20 transition cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteResource(item)}
                          className="p-2.5 rounded-xl bg-white/90 hover:bg-[#f41f4e] text-[#f41f4e] hover:text-white border border-[#f41f4e]/20 transition cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}

      {/* Upload / Edit Modal (Local Computer File OR Google Drive Link) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel-3d bg-white/95 rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl animate-fade-up space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#0f172a]/10 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#1d63ff]">
                  <Sparkles className="w-3 h-3 text-[#f41f4e]" />
                  Academic Hub Publisher
                </span>
                <h2 className="text-xl font-black text-[#0f172a]">
                  {editingResource
                    ? `Edit ${formData.section}`
                    : `Upload to ${formData.section}`}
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

            <form onSubmit={handleSaveResource} className="space-y-4">
              {/* Section Selector */}
              <div>
                <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                  Academic Hub Section
                </label>
                <select
                  value={formData.section}
                  onChange={(e) => {
                    const nextSec = e.target.value;
                    setFormData({
                      ...formData,
                      section: nextSec,
                      materialType: getDefaultTypeForSection(nextSec),
                    });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                >
                  {hubSections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder={
                    formData.section === "Time Table"
                      ? "e.g., B.Tech 3rd Year Odd Semester Class Time Table 2026"
                      : formData.section === "Results & Marks"
                      ? "e.g., CSE 5th Sem CAT-1 Sessional Result Sheet"
                      : "e.g., Unit 1–5 Complete DBMS Lecture Notes / Quantum"
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs sm:text-sm"
                />
              </div>

              {formData.section === "Study Materials" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                      Subject Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.subjectName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          subjectName: e.target.value,
                        })
                      }
                      placeholder="e.g., Database Management System"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                      AKTU Code
                    </label>
                    <input
                      type="text"
                      value={formData.subjectCode}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          subjectCode: e.target.value,
                        })
                      }
                      placeholder="e.g., BCS501"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs uppercase"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Branch
                  </label>
                  <select
                    value={formData.branch}
                    onChange={(e) =>
                      setFormData({ ...formData, branch: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-xs font-bold"
                  >
                    {branches
                      .filter((b) => b !== "All")
                      .map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Semester
                  </label>
                  <select
                    value={formData.semester}
                    onChange={(e) =>
                      setFormData({ ...formData, semester: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-xs font-bold"
                  >
                    {semesters
                      .filter((s) => s !== "All")
                      .map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    <option value="All">All Semesters</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Type
                  </label>
                  <select
                    value={formData.materialType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        materialType: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-xs font-bold"
                  >
                    {activeModalSectionObj.types
                      .filter((t) => t !== "All")
                      .map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Dual Upload Switcher: Local Computer File vs Google Drive Link */}
              <div className="space-y-2.5">
                <label className="block text-xs font-extrabold text-[#0f172a]">
                  Attachment Source (Desktop File or Google Drive Link) *
                </label>

                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-[#0f172a]/10">
                  <button
                    type="button"
                    onClick={() => setUploadMode("file")}
                    className={`py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      uploadMode === "file"
                        ? "bg-[#1d63ff] text-white shadow"
                        : "text-[#475569] hover:text-[#0f172a]"
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Select From Computer
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadMode("link")}
                    className={`py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      uploadMode === "link"
                        ? "bg-[#1d63ff] text-white shadow"
                        : "text-[#475569] hover:text-[#0f172a]"
                    }`}
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    Google Drive / URL
                  </button>
                </div>

                {uploadMode === "file" ? (
                  <label className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-[#1d63ff]/35 bg-[#1d63ff]/5 hover:bg-[#1d63ff]/10 transition cursor-pointer text-center">
                    <Upload className="w-6 h-6 text-[#1d63ff] mb-1.5" />
                    <span className="text-xs font-extrabold text-[#0f172a]">
                      {selectedFile
                        ? selectedFile.name
                        : "Click to choose PDF, Photo (JPG/PNG), or Excel Sheet (.xlsx/.csv)"}
                    </span>
                    <span className="text-[10px] text-[#64748b] mt-0.5">
                      Max file size: 25 MB
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.xlsx,.xls,.csv,.doc,.docx"
                      onChange={(e) =>
                        setSelectedFile(e.target.files?.[0] || null)
                      }
                      className="hidden"
                    />
                  </label>
                ) : (
                  <input
                    type="url"
                    value={formData.fileUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, fileUrl: e.target.value })
                    }
                    placeholder="https://drive.google.com/file/d/..."
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                  Notes / Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Mention sections covered, exam date, or instructions for students..."
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              {isSystemAdmin && (
                <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0f172a] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) =>
                      setFormData({ ...formData, isFeatured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#f41f4e]"
                  />
                  Pin this resource to the top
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
                    ? "Uploading..."
                    : editingResource
                    ? "Save Changes"
                    : "Publish Now"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AcademicHub;