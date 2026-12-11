import { useState, useEffect, useMemo } from "react";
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
  Folder,
  FolderOpen,
  ArrowLeft,
  ChevronRight,
  Layers,
  Calendar,
} from "lucide-react";

const YEAR_FOLDERS = [
  {
    id: "1st-year",
    title: "1st Year",
    subtitle: "Foundation & Common Engineering",
    semesters: ["1st Sem", "2nd Sem"],
    badge: "Sem 1 & Sem 2",
    accent: "blue",
  },
  {
    id: "2nd-year",
    title: "2nd Year",
    subtitle: "Core Departmental Fundamentals",
    semesters: ["3rd Sem", "4th Sem"],
    badge: "Sem 3 & Sem 4",
    accent: "red",
  },
  {
    id: "3rd-year",
    title: "3rd Year",
    subtitle: "Advanced Specialization & Labs",
    semesters: ["5th Sem", "6th Sem"],
    badge: "Sem 5 & Sem 6",
    accent: "blue",
  },
  {
    id: "4th-year",
    title: "4th Year",
    subtitle: "Electives, Capstone & Final Semesters",
    semesters: ["7th Sem", "8th Sem"],
    badge: "Sem 7 & Sem 8",
    accent: "red",
  },
];

const studyMaterialTypes = [
  "All",
  "Lecture Notes",
  "AKTU PYQs",
  "Quantum",
  "Lab Manual",
  "Syllabus",
  "Assignment & Question Bank",
];

const timeTableTypes = ["All", "Semester / Year Time Table"];

const resultTypes = [
  "All",
  "Quiz Result",
  "CATE/CAPE Result (Internal Sessional)",
  "PUT Marks",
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

const allSemesters = [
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
  const idx = allSemesters.indexOf(sem);
  return idx >= 0 ? idx : 99;
};

// Natural ascending sort for Unit 1, Unit 2, Unit 3... and newest PYQ sessions
const sortSubjectItems = (a, b, materialTypeFilter) => {
  if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) {
    return a.isFeatured ? -1 : 1;
  }

  // If PYQs, sort newest session first (e.g. 2025-26 before 2024-25)
  if (
    materialTypeFilter === "AKTU PYQs" ||
    a.materialType === "AKTU PYQs" ||
    b.materialType === "AKTU PYQs"
  ) {
    const sessA = a.examSession || a.title || "";
    const sessB = b.examSession || b.title || "";
    const cmp = sessB.localeCompare(sessA, undefined, { numeric: true });
    if (cmp !== 0) return cmp;
  }

  // Natural numeric title order so Unit 1 -> Unit 2 -> Unit 3 -> Unit 4 -> Unit 5
  return (a.title || "").localeCompare(b.title || "", undefined, {
    numeric: true,
    sensitivity: "base",
  });
};

const AcademicHub = () => {
  const { user, isAuthenticated } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  // Top-level section: "Study Materials" | "Time Table" | "Results & Marks"
  const [topTab, setTopTab] = useState("Study Materials");

  // Level 1 folder across ALL tabs: null = 4 Year Folder Cards; or selected year object
  const [selectedYear, setSelectedYear] = useState(null);

  // Level 2 folder inside Study Materials -> Year Folder: null = Subject Folders; or selected subject key
  const [selectedSubjectKey, setSelectedSubjectKey] = useState(null);

  // Filters scoped inside active folder
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedSemester, setSelectedSemester] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Upload / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [uploadMode, setUploadMode] = useState("file");
  const [selectedFile, setSelectedFile] = useState(null);
  const [formData, setFormData] = useState({
    section: "Study Materials",
    title: "",
    subjectName: "",
    subjectCode: "",
    examSession: "",
    branch: "CSE",
    semester: "1st Sem",
    materialType: "Lecture Notes",
    fileUrl: "",
    description: "",
    isFeatured: false,
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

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

  // Fetch all resources for the active topTab
  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("section", topTab);
      const res = await api.get(`/resources?${params.toString()}`);
      if (res.data?.success) {
        setResources(res.data.resources || []);
      }
    } catch (err) {
      console.error("Failed to fetch academic resources:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [topTab]);

  // Reset folder levels cleanly when switching top tabs
  const handleSelectTopTab = (tabName) => {
    setTopTab(tabName);
    setSelectedYear(null);
    setSelectedSubjectKey(null);
    setSelectedBranch("All");
    setSelectedSemester("All");
    setSelectedType("All");
    setSearchQuery("");
  };

  const handleOpenYearFolder = (yearObj) => {
    setSelectedYear(yearObj);
    setSelectedSubjectKey(null);
    setSelectedBranch("All");
    setSelectedSemester("All");
    setSelectedType("All");
    setSearchQuery("");
  };

  const handleBackToYearFolders = () => {
    setSelectedYear(null);
    setSelectedSubjectKey(null);
    setSelectedSemester("All");
    setSelectedType("All");
    setSearchQuery("");
  };

  // Live resource counts per year folder for the active section (Study Materials, Time Table, or Results & Marks)
  const yearCounts = useMemo(() => {
    const counts = {};
    YEAR_FOLDERS.forEach((yf) => {
      counts[yf.id] = resources.filter((r) =>
        yf.semesters.includes(r.semester)
      ).length;
    });
    return counts;
  }, [resources]);

  // Filtered items inside the selected Year Folder
  const filteredResources = useMemo(() => {
    let list = [...resources];

    if (selectedYear) {
      list = list.filter((r) => selectedYear.semesters.includes(r.semester));
    }

    if (selectedBranch !== "All") {
      list = list.filter((r) => r.branch === selectedBranch);
    }

    if (selectedSemester !== "All") {
      list = list.filter((r) => r.semester === selectedSemester);
    }

    if (selectedType !== "All") {
      if (selectedType === "AKTU PYQs") {
        list = list.filter(
          (r) =>
            r.materialType === "AKTU PYQs" ||
            r.materialType === "AKTU PYQs / Quantum"
        );
      } else if (selectedType === "Quantum") {
        list = list.filter(
          (r) =>
            r.materialType === "Quantum" ||
            r.materialType === "AKTU PYQs / Quantum"
        );
      } else {
        list = list.filter((r) => r.materialType === selectedType);
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (r) =>
          (r.title || "").toLowerCase().includes(q) ||
          (r.subjectName || "").toLowerCase().includes(q) ||
          (r.subjectCode || "").toLowerCase().includes(q) ||
          (r.examSession || "").toLowerCase().includes(q) ||
          (r.branch || "").toLowerCase().includes(q) ||
          (r.description || "").toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) {
        return a.isFeatured ? -1 : 1;
      }
      const semDiff =
        getSemesterOrder(a.semester) - getSemesterOrder(b.semester);
      if (semDiff !== 0) return semDiff;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return list;
  }, [
    resources,
    selectedYear,
    selectedBranch,
    selectedSemester,
    selectedType,
    searchQuery,
  ]);

  // Group Study Materials into Subject Folders (Subject Name + Subject Code)
  const subjectFolders = useMemo(() => {
    if (topTab !== "Study Materials" || !selectedYear) {
      return [];
    }

    const map = new Map();
    filteredResources.forEach((item) => {
      const cleanName = (
        item.subjectName ||
        item.title ||
        "General Subject"
      ).trim();
      const cleanCode = (item.subjectCode || "").trim().toUpperCase();
      const key = `${cleanName.toLowerCase()}__${cleanCode}`;

      if (!map.has(key)) {
        map.set(key, {
          key,
          subjectName: cleanName,
          subjectCode: cleanCode,
          semester: item.semester,
          branch: item.branch,
          categories: new Set(),
          items: [],
        });
      }
      const entry = map.get(key);
      entry.items.push(item);
      if (item.materialType) entry.categories.add(item.materialType);
    });

    const folders = Array.from(map.values()).map((folder) => ({
      ...folder,
      categoryList: Array.from(folder.categories),
      items: [...folder.items].sort((a, b) =>
        sortSubjectItems(a, b, selectedType)
      ),
    }));

    folders.sort((a, b) => {
      const semDiff =
        getSemesterOrder(a.semester) - getSemesterOrder(b.semester);
      if (semDiff !== 0) return semDiff;
      return a.subjectName.localeCompare(b.subjectName);
    });

    return folders;
  }, [filteredResources, topTab, selectedYear, selectedType]);

  const activeSubjectFolder = useMemo(() => {
    if (!selectedSubjectKey) return null;
    return (
      subjectFolders.find((f) => f.key === selectedSubjectKey) || null
    );
  }, [subjectFolders, selectedSubjectKey]);

  // Modal helpers
  const getDefaultTypeForSection = (secId) => {
    if (secId === "Time Table") return "Semester / Year Time Table";
    if (secId === "Results & Marks") return "Quiz Result";
    if (selectedType !== "All") return selectedType;
    return "Lecture Notes";
  };

  const openCreateModal = () => {
    const defaultSem = selectedYear
      ? selectedSemester !== "All"
        ? selectedSemester
        : selectedYear.semesters[0]
      : "1st Sem";

    const defaultBranch =
      selectedYear?.id === "1st-year"
        ? "First Year (Common)"
        : selectedBranch !== "All"
        ? selectedBranch
        : "CSE";

    setEditingResource(null);
    setUploadMode("file");
    setSelectedFile(null);
    setFormData({
      section: topTab,
      title: "",
      subjectName: activeSubjectFolder?.subjectName || "",
      subjectCode: activeSubjectFolder?.subjectCode || "",
      examSession: "",
      branch: defaultBranch,
      semester: defaultSem,
      materialType: getDefaultTypeForSection(topTab),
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
        : item.materialType || getDefaultTypeForSection(topTab);

    setFormData({
      section: item.section || topTab,
      title: item.title || "",
      subjectName: item.subjectName || "",
      subjectCode: item.subjectCode || "",
      examSession: item.examSession || "",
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
      payload.append("examSession", formData.examSession.trim());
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

  const activeFilterTypes =
    topTab === "Time Table"
      ? timeTableTypes
      : topTab === "Results & Marks"
      ? resultTypes
      : studyMaterialTypes;

  const modalSectionTypes =
    formData.section === "Time Table"
      ? timeTableTypes.filter((t) => t !== "All")
      : formData.section === "Results & Marks"
      ? resultTypes.filter((t) => t !== "All")
      : studyMaterialTypes.filter((t) => t !== "All");

  const availableSemestersForFilter = selectedYear
    ? selectedYear.semesters
    : allSemesters;

  const sectionLabelSingular =
    topTab === "Time Table"
      ? "Time Table"
      : topTab === "Results & Marks"
      ? "Result Sheet"
      : "Study Material";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-20 space-y-7">
      {/* Top Header Banner with Upload Button */}
      <div className="glass-panel-3d rounded-[2rem] p-6 sm:p-8 animate-fade-up flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/25 mb-2.5">
            <BookOpen className="w-3.5 h-3.5 text-[#f41f4e]" />
            BBDNIIT & AKTU Digital Academic Portal
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0f172a]">
            Academic <span className="text-[#1d63ff]">Hub</span>
          </h1>
          <p className="text-sm text-[#475569] mt-1 max-w-2xl">
            Clean year-by-year folders (1st to 4th Year) with Subject-wise Unit
            notes, Quantum, session-wise AKTU PYQs, branch timetables, and
            result sheets.
          </p>
        </div>

        {canUpload && (
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-3d-blue px-5 py-3.5 text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {selectedYear
              ? `Upload ${sectionLabelSingular} (${selectedYear.title})`
              : `Upload ${sectionLabelSingular}`}
          </button>
        )}
      </div>

      {/* Primary Section Switcher: Study Materials | Time Table | Results & Marks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            id: "Study Materials",
            label: "Study Materials",
            desc: "Year → Subject Folders → Unit 1–5, PYQs & Quantum",
            icon: Folder,
          },
          {
            id: "Time Table",
            label: "Time Table",
            desc: "1st – 4th Year Branch-Wise Class Schedules",
            icon: CalendarClock,
          },
          {
            id: "Results & Marks",
            label: "Results & Marks",
            desc: "1st – 4th Year Quiz, CAT Sessional & PUT Sheets",
            icon: Award,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = topTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTopTab(tab.id)}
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
                <p className="text-sm font-black">{tab.label}</p>
                <p
                  className={`text-[11px] font-semibold ${
                    isActive ? "text-blue-100" : "text-[#64748b]"
                  }`}
                >
                  {tab.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* LEVEL 1 (ALL SECTIONS): 4 CLEAN YEAR FOLDER BOXES (1st – 4th Year)  */}
      {/* =================================================================== */}
      {!selectedYear ? (
        <div className="space-y-4 animate-fade-up">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-black text-[#0f172a] flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#1d63ff]" />
              Select Academic Year Folder — {topTab}
            </h2>
            <span className="text-xs font-bold text-[#64748b]">
              {resources.length} total items across all years
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {YEAR_FOLDERS.map((yf) => {
              const count = yearCounts[yf.id] || 0;
              const isRed = yf.accent === "red";
              return (
                <TiltCard
                  key={yf.id}
                  glowColor={yf.accent}
                  className={`${
                    isRed ? "glass-card-red" : "glass-card-blue"
                  } rounded-3xl p-6 cursor-pointer group transition-all`}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenYearFolder(yf)}
                    className="w-full text-left flex flex-col justify-between h-full space-y-5 cursor-pointer"
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-md transition-transform group-hover:scale-105 ${
                          isRed
                            ? "bg-gradient-to-br from-[#ff3b6b] to-[#f41f4e] text-white"
                            : "bg-gradient-to-br from-[#3b82f6] to-[#1d63ff] text-white"
                        }`}
                      >
                        <Folder className="w-7 h-7" />
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-black uppercase ${
                          isRed
                            ? "bg-[#f41f4e]/12 text-[#f41f4e]"
                            : "bg-[#1d63ff]/12 text-[#1d63ff]"
                        }`}
                      >
                        {yf.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-black text-[#0f172a] group-hover:text-[#1d63ff] transition">
                        {yf.title}
                      </h3>
                      <p className="text-xs font-semibold text-[#475569] mt-1">
                        {topTab === "Time Table"
                          ? `${yf.title} Branch Time Tables`
                          : topTab === "Results & Marks"
                          ? `${yf.title} Quiz, CAT & PUT Results`
                          : yf.subtitle}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#0f172a]/10 flex items-center justify-between text-xs font-extrabold">
                      <span className="text-[#0f172a]">
                        {loading
                          ? "Loading..."
                          : `${count} ${count === 1 ? "File" : "Files"}`}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#1d63ff] group-hover:translate-x-1 transition-transform">
                        Open Folder
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                </TiltCard>
              );
            })}
          </div>
        </div>
      ) : (
        /* =================================================================== */
        /* LEVEL 2: INSIDE SELECTED YEAR FOLDER                                */
        /* =================================================================== */
        <div className="space-y-6 animate-fade-up">
          {/* Breadcrumb Bar */}
          <div className="glass-panel-3d rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-extrabold">
              <button
                type="button"
                onClick={handleBackToYearFolders}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#1d63ff] text-[#0f172a] hover:text-white border border-[#0f172a]/10 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All Years
              </button>
              <ChevronRight className="w-4 h-4 text-[#94a3b8]" />
              <button
                type="button"
                onClick={() => setSelectedSubjectKey(null)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg cursor-pointer ${
                  !activeSubjectFolder
                    ? "bg-[#1d63ff]/12 text-[#1d63ff]"
                    : "text-[#475569] hover:text-[#0f172a]"
                }`}
              >
                <FolderOpen className="w-4 h-4" />
                {selectedYear.title} ({selectedYear.badge})
              </button>

              {selectedType !== "All" && (
                <>
                  <ChevronRight className="w-4 h-4 text-[#94a3b8]" />
                  <span className="text-[#f41f4e]">{selectedType}</span>
                </>
              )}

              {activeSubjectFolder && (
                <>
                  <ChevronRight className="w-4 h-4 text-[#94a3b8]" />
                  <span className="px-2.5 py-1 rounded-lg bg-[#f41f4e]/12 text-[#f41f4e]">
                    {activeSubjectFolder.subjectName}
                    {activeSubjectFolder.subjectCode
                      ? ` (${activeSubjectFolder.subjectCode})`
                      : ""}
                  </span>
                </>
              )}
            </div>

            <span className="text-xs font-bold text-[#64748b]">
              {topTab} • {selectedYear.title}
            </span>
          </div>

          {/* Scoped Filters: Search | Branch | Scoped Semesters (only 2 semesters of selected year) */}
          <div className="glass-panel-3d rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="relative md:col-span-6">
                <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    topTab === "Time Table"
                      ? `Search ${selectedYear.title} branch time table (CSE, AI & ML, IT...)`
                      : topTab === "Results & Marks"
                      ? `Search ${selectedYear.title} Quiz, CAT, PUT result...`
                      : `Search ${selectedYear.title} subject name, AKTU code, Unit 1–5...`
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
                  <option value="All">
                    All Semesters ({selectedYear.badge})
                  </option>
                  {availableSemestersForFilter.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sub-Category Filter Pills */}
            {activeFilterTypes.length > 2 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {activeFilterTypes.map((type) => {
                  const active = selectedType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setSelectedType(type);
                        setSelectedSubjectKey(null);
                      }}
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

          {/* =============================================================== */}
          {/* STUDY MATERIALS -> SUBJECT FOLDERS -> UNIT-BY-UNIT LIST         */}
          {/* =============================================================== */}
          {topTab === "Study Materials" ? (
            loading ? (
              <div className="py-16 text-center text-sm font-bold text-[#1d63ff]">
                Loading {selectedYear.title} subjects...
              </div>
            ) : subjectFolders.length === 0 ? (
              <div className="glass-panel-3d rounded-3xl p-12 text-center">
                <Folder className="w-10 h-10 text-[#1d63ff] mx-auto mb-3" />
                <h3 className="text-lg font-extrabold text-[#0f172a]">
                  No Subject Folders in {selectedYear.title} Yet
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] mt-1">
                  {canUpload
                    ? `Click "Upload Study Material (${selectedYear.title})" at the top right to create a subject folder with Unit notes, Quantum, or PYQs.`
                    : "Check back soon for updates from your department faculty."}
                </p>
              </div>
            ) : !activeSubjectFolder ? (
              /* Subject Folder Cards (1 card per Subject Name + Subject Code) */
              <div className="space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748b]">
                  Select a Subject Folder in {selectedYear.title} to view Unit 1–5 notes, Quantum & PYQs
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {subjectFolders.map((folder, idx) => (
                    <TiltCard
                      key={folder.key}
                      glowColor={idx % 2 === 0 ? "blue" : "red"}
                      className={`${
                        idx % 2 === 0 ? "glass-card-blue" : "glass-card-red"
                      } rounded-3xl p-6 cursor-pointer group`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedSubjectKey(folder.key)}
                        className="w-full text-left flex flex-col justify-between h-full space-y-4 cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${
                              idx % 2 === 0
                                ? "bg-[#1d63ff]/12 text-[#1d63ff]"
                                : "bg-[#f41f4e]/12 text-[#f41f4e]"
                            }`}
                          >
                            <Folder className="w-6 h-6" />
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#1d63ff]/12 text-[#1d63ff]">
                              {folder.semester}
                            </span>
                            {folder.subjectCode && (
                              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black bg-[#0f172a] text-white">
                                {folder.subjectCode}
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-lg font-black text-[#0f172a] group-hover:text-[#1d63ff] transition leading-snug">
                            {folder.subjectName}
                          </h3>
                          <p className="text-xs font-semibold text-[#64748b] mt-1">
                            {folder.branch} •{" "}
                            {folder.categoryList.slice(0, 2).join(", ")}
                            {folder.categoryList.length > 2 ? "..." : ""}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#0f172a]/10 flex items-center justify-between text-xs font-extrabold">
                          <span className="text-[#f41f4e]">
                            {folder.items.length}{" "}
                            {folder.items.length === 1
                              ? "Unit / File"
                              : "Units / Files"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#1d63ff] group-hover:translate-x-1 transition-transform">
                            Open Subject
                            <ChevronRight className="w-4 h-4" />
                          </span>
                        </div>
                      </button>
                    </TiltCard>
                  ))}
                </div>
              </div>
            ) : (
              /* Inside a Subject Folder -> Clean Line-by-Line Unit 1, Unit 2, Unit 3, PYQ List */
              <div className="glass-panel-3d rounded-3xl p-5 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0f172a]/10 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#1d63ff]/12 text-[#1d63ff]">
                        {activeSubjectFolder.semester}
                      </span>
                      {activeSubjectFolder.subjectCode && (
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black bg-[#0f172a] text-white">
                          {activeSubjectFolder.subjectCode}
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-[#475569] border border-[#0f172a]/10">
                        {activeSubjectFolder.branch}
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] mt-1.5">
                      {activeSubjectFolder.subjectName}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedSubjectKey(null)}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold bg-white hover:bg-[#0f172a] text-[#0f172a] hover:text-white border border-[#0f172a]/12 inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Subjects
                  </button>
                </div>

                {/* Line-by-Line Rows */}
                <div className="divide-y divide-[#0f172a]/10">
                  {activeSubjectFolder.items.map((item, index) => {
                    const resolvedUrl = resolveMediaUrl(item.fileUrl);
                    const canEdit = canModifyResource(item);

                    return (
                      <div
                        key={item._id}
                        className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/60 px-3 rounded-2xl transition"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#1d63ff]/12 text-[#1d63ff] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                            #{index + 1}
                          </div>

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#f41f4e]/12 text-[#f41f4e]">
                                {item.materialType}
                              </span>
                              {item.examSession && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#0f172a] text-white">
                                  <Calendar className="w-3 h-3" />
                                  Session: {item.examSession}
                                </span>
                              )}
                              <h3 className="text-sm sm:text-base font-black text-[#0f172a]">
                                {item.title}
                              </h3>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#64748b]">
                              <span>{item.branch}</span>
                              <span>•</span>
                              <span>
                                Uploaded by{" "}
                                {item.uploadedBy?.name || "BBDNIIT Faculty"}
                              </span>
                              <span>•</span>
                              <span className="text-[#1d63ff]">
                                {item.downloadsCount || 0} opens
                              </span>
                            </div>

                            {item.description && (
                              <p className="text-xs text-[#475569]">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={resolvedUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => handleOpenResource(item)}
                            className="btn-3d-blue py-2 px-4 text-xs inline-flex items-center gap-1.5"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            View / Download
                          </a>

                          {canEdit && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                className="p-2 rounded-xl bg-white hover:bg-[#1d63ff] text-[#1d63ff] hover:text-white border border-[#1d63ff]/20 transition cursor-pointer"
                                title="Edit"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteResource(item)}
                                className="p-2 rounded-xl bg-white hover:bg-[#f41f4e] text-[#f41f4e] hover:text-white border border-[#f41f4e]/20 transition cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          ) : /* =============================================================== */
          /* TIME TABLE & RESULTS (YEAR-WISE BRANCH LIST INSIDE YEAR FOLDER) */
          /* =============================================================== */
          loading ? (
            <div className="py-16 text-center text-sm font-bold text-[#1d63ff]">
              Loading {selectedYear.title} {topTab.toLowerCase()}...
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="glass-panel-3d rounded-3xl p-12 text-center">
              <FileText className="w-10 h-10 text-[#1d63ff] mx-auto mb-3" />
              <h3 className="text-lg font-extrabold text-[#0f172a]">
                No {topTab} Uploaded for {selectedYear.title} Yet
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                {canUpload
                  ? `Click "Upload ${sectionLabelSingular} (${selectedYear.title})" above to upload branch PDFs or links.`
                  : "Check back soon for updates from your department faculty."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((item, idx) => {
                const canEdit = canModifyResource(item);
                const isFeatured = Boolean(item.isFeatured);
                const resolvedUrl = resolveMediaUrl(item.fileUrl);

                return (
                  <TiltCard
                    key={item._id}
                    glowColor={isFeatured || idx % 2 === 1 ? "red" : "blue"}
                    className={`${
                      isFeatured ? "glass-card-red" : "glass-card-blue"
                    } rounded-3xl p-6 flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-3">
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
                      </div>

                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#f41f4e] flex items-center gap-1">
                          <GraduationCap className="w-3.5 h-3.5" />
                          {item.materialType}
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
        </div>
      )}

      {/* =================================================================== */}
      {/* UPLOAD / EDIT MODAL                                                 */}
      {/* =================================================================== */}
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
                      materialType:
                        nextSec === "Time Table"
                          ? "Semester / Year Time Table"
                          : nextSec === "Results & Marks"
                          ? "Quiz Result"
                          : "Lecture Notes",
                    });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                >
                  <option value="Study Materials">Study Materials</option>
                  <option value="Time Table">Time Table</option>
                  <option value="Results & Marks">Results & Marks</option>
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
                    formData.materialType === "AKTU PYQs"
                      ? "e.g., AKTU Question Paper 2025-26"
                      : formData.section === "Time Table"
                      ? "e.g., CSE 3rd Year Odd Sem Time Table 2026"
                      : formData.section === "Results & Marks"
                      ? "e.g., CSE 5th Sem CAT-1 Sessional Result"
                      : "e.g., Unit 1 — Introduction & Architecture"
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs sm:text-sm"
                />
              </div>

              {formData.section === "Study Materials" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                      Subject Name (Groups Units & PYQs into Subject Folder) *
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
                      AKTU Subject Code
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
                    Semester (Routes to Year Folder)
                  </label>
                  <select
                    value={formData.semester}
                    onChange={(e) =>
                      setFormData({ ...formData, semester: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-xs font-bold"
                  >
                    {allSemesters.map((s) => (
                      <option key={s} value={s}>
                        {s} (
                        {["1st Sem", "2nd Sem"].includes(s)
                          ? "1st Year"
                          : ["3rd Sem", "4th Sem"].includes(s)
                          ? "2nd Year"
                          : ["5th Sem", "6th Sem"].includes(s)
                          ? "3rd Year"
                          : "4th Year"}
                        )
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Category Type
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
                    {modalSectionTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formData.section === "Study Materials" && (
                <div>
                  <label className="block text-xs font-extrabold text-[#0f172a] mb-1">
                    Exam Session / Year{" "}
                    {formData.materialType === "AKTU PYQs"
                      ? "(Recommended for PYQ sorting, e.g., 2025-26)"
                      : "(Optional)"}
                  </label>
                  <input
                    type="text"
                    value={formData.examSession}
                    onChange={(e) =>
                      setFormData({ ...formData, examSession: e.target.value })
                    }
                    placeholder="e.g., 2025-26 Odd Sem, 2024-25, 2023-24"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                  />
                </div>
              )}

              {/* Dual Upload Switcher */}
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