import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import api from "../api/axiosInstance";
import {
  X,
  Save,
  AlertCircle,
  Plus,
  Trash2,
  ImagePlus,
  Calendar,
  Link2,
} from "lucide-react";

const categories = [
  "Technical",
  "Developer Community",
  "Cultural",
  "Drama & Theatre",
  "Music & Dance",
  "Fashion & Beauty",
  "Sports",
  "Literary",
  "Social & E-Cell",
  "Other",
];

// Compress image from device gallery so MongoDB payload stays fast & lightweight
const compressImageFile = (file, maxWidth = 1000, quality = 0.78) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const ClubManageModal = ({
  isOpen,
  onClose,
  clubToEdit,
  onSaved,
  isSystemAdmin,
}) => {
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Technical");
  const [logo, setLogo] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [clubAdminEmail, setClubAdminEmail] = useState("");
  const [usersList, setUsersList] = useState([]);
  const [selectedAdminId, setSelectedAdminId] = useState("");

  const [leaderName, setLeaderName] = useState("");
  const [leaderRole, setLeaderRole] = useState("President / Lead");
  const [leaderEmail, setLeaderEmail] = useState("");
  const [leaderPhone, setLeaderPhone] = useState("");

  const [recruitmentOpen, setRecruitmentOpen] = useState(false);
  const [recruitmentTitle, setRecruitmentTitle] = useState("");
  const [recruitmentLink, setRecruitmentLink] = useState("");

  const [instagram, setInstagram] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");
  const [website, setWebsite] = useState("");

  const [teamMembers, setTeamMembers] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [eventPhotoUrlInputs, setEventPhotoUrlInputs] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    setEventPhotoUrlInputs({});

    if (clubToEdit) {
      setName(clubToEdit.name || "");
      setTagline(clubToEdit.tagline || "");
      setDescription(clubToEdit.description || "");
      setCategory(clubToEdit.category || "Technical");
      setLogo(clubToEdit.logo || "");
      setCoverImage(clubToEdit.coverImage || "");
      setSelectedAdminId(clubToEdit.clubAdmin?._id || "");
      setLeaderName(clubToEdit.clubLeader?.name || "");
      setLeaderRole(clubToEdit.clubLeader?.roleTitle || "President / Lead");
      setLeaderEmail(clubToEdit.clubLeader?.email || "");
      setLeaderPhone(clubToEdit.clubLeader?.phone || "");
      setRecruitmentOpen(!!clubToEdit.recruitment?.isOpen);
      setRecruitmentTitle(clubToEdit.recruitment?.title || "");
      setRecruitmentLink(clubToEdit.recruitment?.applyLink || "");
      setInstagram(clubToEdit.socialLinks?.instagram || "");
      setLinkedin(clubToEdit.socialLinks?.linkedin || "");
      setGithub(clubToEdit.socialLinks?.github || "");
      setWebsite(clubToEdit.socialLinks?.website || "");
      setTeamMembers(
        (clubToEdit.teamMembers || []).map((m) => ({
          name: m.name || "",
          position: m.position || "",
          phone: m.phone || "",
        }))
      );
      setPastEvents(
        (clubToEdit.pastEvents || []).map((ev) => ({
          title: ev.title || "",
          date: ev.date || "",
          description: ev.description || "",
          photos: ev.photos || [],
        }))
      );
    } else {
      setName("");
      setTagline("");
      setDescription("");
      setCategory("Technical");
      setLogo("");
      setCoverImage("");
      setSelectedAdminId("");
      setLeaderName("");
      setLeaderRole("President / Lead");
      setLeaderEmail("");
      setLeaderPhone("");
      setRecruitmentOpen(false);
      setRecruitmentTitle("");
      setRecruitmentLink("");
      setInstagram("");
      setLinkedin("");
      setGithub("");
      setWebsite("");
      setTeamMembers([]);
      setPastEvents([]);
    }
  }, [isOpen, clubToEdit]);

  useEffect(() => {
    if (!isOpen || !isSystemAdmin) return;
    const fetchUsers = async () => {
      try {
        const res = await api.get(
          `/auth/users?search=${encodeURIComponent(clubAdminEmail)}`
        );
        if (res.data?.success) {
          setUsersList(res.data.users || []);
        }
      } catch {
        // Ignore if non-super_admin
      }
    };
    const timer = setTimeout(fetchUsers, 250);
    return () => clearTimeout(timer);
  }, [isOpen, isSystemAdmin, clubAdminEmail]);

  if (!isOpen) return null;

  // Gallery picker for Logo / Cover
  const handleSingleImagePick = async (e, setter, maxWidth = 800) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, maxWidth, 0.8);
      setter(compressed);
    } catch {
      setError("Could not process selected image.");
    }
  };

  // Core Team Handlers
  const addMember = () => {
    setTeamMembers([...teamMembers, { name: "", position: "", phone: "" }]);
  };

  const updateMember = (idx, field, val) => {
    const copy = [...teamMembers];
    copy[idx][field] = val;
    setTeamMembers(copy);
  };

  const removeMember = (idx) => {
    setTeamMembers(teamMembers.filter((_, i) => i !== idx));
  };

  // Past Events Handlers
  const addPastEvent = () => {
    setPastEvents([
      ...pastEvents,
      { title: "", date: "", description: "", photos: [] },
    ]);
  };

  const updatePastEvent = (idx, field, val) => {
    const copy = [...pastEvents];
    copy[idx][field] = val;
    setPastEvents(copy);
  };

  const removePastEvent = (idx) => {
    setPastEvents(pastEvents.filter((_, i) => i !== idx));
  };

  const handlePastEventPhotosUpload = async (idx, filesList) => {
    const files = Array.from(filesList || []).slice(0, 6);
    if (!files.length) return;
    try {
      const compressedPhotos = await Promise.all(
        files.map((f) => compressImageFile(f, 1100, 0.78))
      );
      const copy = [...pastEvents];
      copy[idx].photos = [
        ...(copy[idx].photos || []),
        ...compressedPhotos,
      ].slice(0, 6);
      setPastEvents(copy);
    } catch {
      setError("Failed to upload event photos from gallery.");
    }
  };

  const handleAddEventPhotoByUrl = (idx) => {
    const url = (eventPhotoUrlInputs[idx] || "").trim();
    if (!url) return;
    const copy = [...pastEvents];
    copy[idx].photos = [...(copy[idx].photos || []), url].slice(0, 6);
    setPastEvents(copy);
    setEventPhotoUrlInputs((prev) => ({ ...prev, [idx]: "" }));
  };

  const removePastEventPhoto = (eventIdx, photoIdx) => {
    const copy = [...pastEvents];
    copy[eventIdx].photos = copy[eventIdx].photos.filter(
      (_, pIdx) => pIdx !== photoIdx
    );
    setPastEvents(copy);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      name,
      tagline,
      description,
      category,
      logo,
      coverImage,
      clubLeader: {
        name: leaderName,
        roleTitle: leaderRole,
        email: leaderEmail,
        phone: leaderPhone,
      },
      recruitment: {
        isOpen: recruitmentOpen,
        title: recruitmentTitle,
        applyLink: recruitmentLink,
      },
      socialLinks: {
        instagram,
        linkedin,
        github,
        website,
      },
      teamMembers: teamMembers.filter(
        (m) => m.name.trim() && m.position.trim()
      ),
      pastEvents: pastEvents.filter((ev) => ev.title.trim()),
    };

    if (isSystemAdmin) {
      payload.clubAdminId = selectedAdminId || null;
    }

    try {
      const res = clubToEdit
        ? await api.patch(`/clubs/${clubToEdit._id}`, payload)
        : await api.post("/clubs", payload);

      if (res.data?.success) {
        onSaved(res.data.club);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save club details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-3xl glass-panel-3d rounded-3xl p-5 sm:p-8 my-auto max-h-[90vh] overflow-y-auto animate-fade-up">
        <div className="flex items-center justify-between pb-4 border-b border-[#0f172a]/10 mb-5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f172a]">
            {clubToEdit ? "Edit Club Profile" : "Create New Campus Club"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/80 hover:bg-[#f41f4e] hover:text-white text-[#0f172a] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-[#f41f4e]/12 border border-[#f41f4e]/35 text-[#be123c] text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Club Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="GDG on Campus BBDNIIT"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Build • Learn • Connect at BBDNIIT"
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="About the club, mission, and campus activities..."
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>

          {/* Dual Input (Gallery Upload OR Online URL) for Logo & Cover */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-2xl bg-white/70 border border-[#0f172a]/10 space-y-2.5">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a]">
                Club Logo (Upload File OR Paste URL)
              </label>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1d63ff]/12 text-[#1d63ff] text-xs font-bold cursor-pointer hover:bg-[#1d63ff] hover:text-white transition">
                <ImagePlus className="w-4 h-4" />
                Upload from Device
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSingleImagePick(e, setLogo, 400)}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={logo.startsWith("data:") ? "" : logo}
                onChange={(e) => setLogo(e.target.value)}
                placeholder="Or paste online image URL (https://...)"
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
              {logo && (
                <div className="flex items-center gap-2 pt-1">
                  <img
                    src={logo}
                    alt="Logo preview"
                    className="w-10 h-10 rounded-xl object-cover border bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setLogo("")}
                    className="text-[11px] font-bold text-[#f41f4e] hover:underline cursor-pointer"
                  >
                    Remove Logo
                  </button>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-white/70 border border-[#0f172a]/10 space-y-2.5">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a]">
                Cover Banner (Upload File OR Paste URL)
              </label>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f41f4e]/12 text-[#f41f4e] text-xs font-bold cursor-pointer hover:bg-[#f41f4e] hover:text-white transition">
                <ImagePlus className="w-4 h-4" />
                Upload from Device
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleSingleImagePick(e, setCoverImage, 1200)
                  }
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={coverImage.startsWith("data:") ? "" : coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="Or paste cover image URL (https://...)"
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
              {coverImage && (
                <div className="flex items-center gap-2 pt-1">
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    className="h-10 w-20 rounded-xl object-cover border bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="text-[11px] font-bold text-[#f41f4e] hover:underline cursor-pointer"
                  >
                    Remove Banner
                  </button>
                </div>
              )}
            </div>
          </div>

          {isSystemAdmin && (
            <div className="p-4 rounded-2xl bg-[#1d63ff]/8 border border-[#1d63ff]/25 space-y-2">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#1d63ff]">
                Assign Club Admin (Optional)
              </label>
              <input
                type="text"
                value={clubAdminEmail}
                onChange={(e) => setClubAdminEmail(e.target.value)}
                placeholder="Filter users by email/name..."
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
              <select
                value={selectedAdminId}
                onChange={(e) => setSelectedAdminId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs font-bold"
              >
                <option value="">-- No Club Admin Assigned --</option>
                {usersList.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.email}) — {u.role}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Organizer / Club Leader with Phone Number */}
          <div className="p-4 rounded-2xl bg-white/65 border border-[#0f172a]/10 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1d63ff]">
              Organizer / Society Lead Contact
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                value={leaderName}
                onChange={(e) => setLeaderName(e.target.value)}
                placeholder="Organizer Name"
                className="px-3 py-2 rounded-xl glass-input text-xs"
              />
              <input
                type="text"
                value={leaderRole}
                onChange={(e) => setLeaderRole(e.target.value)}
                placeholder="Role (e.g., Organizer)"
                className="px-3 py-2 rounded-xl glass-input text-xs"
              />
              <input
                type="tel"
                value={leaderPhone}
                onChange={(e) => setLeaderPhone(e.target.value)}
                placeholder="Phone (+91...)"
                className="px-3 py-2 rounded-xl glass-input text-xs"
              />
              <input
                type="email"
                value={leaderEmail}
                onChange={(e) => setLeaderEmail(e.target.value)}
                placeholder="Email (optional)"
                className="px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
          </div>

          {/* Core Team Members with Position & Phone Number */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#0f172a]">
                Core Team Members (With Phone Contact)
              </label>
              <button
                type="button"
                onClick={addMember}
                className="px-3 py-1.5 rounded-xl bg-[#1d63ff]/12 text-[#1d63ff] text-xs font-bold flex items-center gap-1 hover:bg-[#1d63ff] hover:text-white transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Member
              </button>
            </div>
            {teamMembers.map((m, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-2xl bg-white/60 border border-[#0f172a]/8"
              >
                <input
                  type="text"
                  value={m.name}
                  onChange={(e) => updateMember(idx, "name", e.target.value)}
                  placeholder="Member Name"
                  className="sm:col-span-4 px-3 py-2 rounded-xl glass-input text-xs"
                />
                <input
                  type="text"
                  value={m.position}
                  onChange={(e) =>
                    updateMember(idx, "position", e.target.value)
                  }
                  placeholder="Position (e.g., Tech Lead)"
                  className="sm:col-span-4 px-3 py-2 rounded-xl glass-input text-xs"
                />
                <input
                  type="tel"
                  value={m.phone}
                  onChange={(e) => updateMember(idx, "phone", e.target.value)}
                  placeholder="Phone Number"
                  className="sm:col-span-3 px-3 py-2 rounded-xl glass-input text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeMember(idx)}
                  title="Delete Member"
                  className="sm:col-span-1 p-2 text-[#f41f4e] hover:bg-[#f41f4e]/10 rounded-lg cursor-pointer justify-self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Past Events & Highlights (Upload File OR Online Image URL) */}
          <div className="space-y-3 pt-2 border-t border-[#0f172a]/10">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#f41f4e] flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                Past Events & Gallery Highlights
              </label>
              <button
                type="button"
                onClick={addPastEvent}
                className="px-3 py-1.5 rounded-xl bg-[#f41f4e]/12 text-[#f41f4e] text-xs font-bold flex items-center gap-1 hover:bg-[#f41f4e] hover:text-white transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Past Event
              </button>
            </div>

            {pastEvents.map((ev, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white/75 border border-[#f41f4e]/20 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1d63ff]">
                    Past Event #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePastEvent(idx)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#f41f4e] hover:bg-[#f41f4e]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Event
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={ev.title}
                    onChange={(e) =>
                      updatePastEvent(idx, "title", e.target.value)
                    }
                    placeholder="Event Title (e.g., Singing Competition)"
                    className="sm:col-span-2 px-3 py-2 rounded-xl glass-input text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={ev.date}
                    onChange={(e) =>
                      updatePastEvent(idx, "date", e.target.value)
                    }
                    placeholder="Month / Year (e.g., Oct 2026)"
                    className="sm:col-span-1 px-3 py-2 rounded-xl glass-input text-xs"
                  />
                </div>

                <textarea
                  rows={2}
                  value={ev.description}
                  onChange={(e) =>
                    updatePastEvent(idx, "description", e.target.value)
                  }
                  placeholder="Short description of what happened in this event..."
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />

                {/* Dual Option: Upload from Device OR Add Online Image URL */}
                <div className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#1d63ff]/12 text-[#1d63ff] text-xs font-bold cursor-pointer hover:bg-[#1d63ff] hover:text-white transition shrink-0">
                      <ImagePlus className="w-4 h-4" />
                      Upload Photos
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) =>
                          handlePastEventPhotosUpload(idx, e.target.files)
                        }
                        className="hidden"
                      />
                    </label>

                    <div className="flex flex-1 gap-1.5">
                      <input
                        type="url"
                        value={eventPhotoUrlInputs[idx] || ""}
                        onChange={(e) =>
                          setEventPhotoUrlInputs((prev) => ({
                            ...prev,
                            [idx]: e.target.value,
                          }))
                        }
                        placeholder="Or paste online photo URL (https://...)"
                        className="flex-1 px-3 py-2 rounded-xl glass-input text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddEventPhotoByUrl(idx)}
                        className="px-3 py-2 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-[#1d63ff] transition flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5" /> Add URL
                      </button>
                    </div>
                  </div>

                  {ev.photos && ev.photos.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-2">
                      {ev.photos.map((photo, pIdx) => (
                        <div
                          key={pIdx}
                          className="relative group rounded-xl overflow-hidden border border-[#0f172a]/15 aspect-video bg-slate-100"
                        >
                          <img
                            src={photo}
                            alt={`Event ${idx + 1} photo ${pIdx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removePastEventPhoto(idx, pIdx)}
                            title="Remove Photo"
                            className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-[#f41f4e] text-white shadow cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Recruitment Toggle */}
          <div className="p-4 rounded-2xl bg-[#f41f4e]/8 border border-[#f41f4e]/25 space-y-3">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={recruitmentOpen}
                onChange={(e) => setRecruitmentOpen(e.target.checked)}
                className="w-4 h-4 accent-[#f41f4e]"
              />
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#f41f4e]">
                Recruitment Currently Open
              </span>
            </label>

            {recruitmentOpen && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={recruitmentTitle}
                  onChange={(e) => setRecruitmentTitle(e.target.value)}
                  placeholder="Hiring Core Team 2026"
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
                <input
                  type="url"
                  value={recruitmentLink}
                  onChange={(e) => setRecruitmentLink(e.target.value)}
                  placeholder="Google Form / Apply Link (https://...)"
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>
            )}
          </div>

          {/* Social Links */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <input
              type="url"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="Instagram URL"
              className="px-3 py-2 rounded-xl glass-input text-xs"
            />
            <input
              type="url"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="LinkedIn URL"
              className="px-3 py-2 rounded-xl glass-input text-xs"
            />
            <input
              type="url"
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              placeholder="GitHub URL"
              className="px-3 py-2 rounded-xl glass-input text-xs"
            />
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="Website URL"
              className="px-3 py-2 rounded-xl glass-input text-xs"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#0f172a]/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white/80 text-[#0f172a] border border-[#0f172a]/15 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-3d-blue px-5 py-2.5 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Save Club"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClubManageModal;