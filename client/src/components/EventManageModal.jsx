import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { X, Save, AlertCircle, ImagePlus, Calendar } from "lucide-react";

const eventCategories = [
  "Hackathon",
  "Workshop",
  "Tech Talk",
  "Cultural Fest",
  "Competition",
  "Sports",
  "Seminar",
  "Other",
];

const compressBannerFile = (file, maxWidth = 1200, quality = 0.8) =>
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

const EventManageModal = ({
  isOpen,
  onClose,
  eventToEdit,
  clubs,
  defaultClubId = "",
  onSaved,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Workshop");
  const [clubId, setClubId] = useState("");
  const [bannerImage, setBannerImage] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [venue, setVenue] = useState("");
  const [maxSeats, setMaxSeats] = useState(0);
  const [registrationDeadline, setRegistrationDeadline] = useState("");
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError("");

    if (eventToEdit) {
      setTitle(eventToEdit.title || "");
      setDescription(eventToEdit.description || "");
      setCategory(eventToEdit.category || "Workshop");
      setClubId(eventToEdit.club?._id || defaultClubId || "");
      setBannerImage(eventToEdit.bannerImage || "");
      setDate(
        eventToEdit.date
          ? new Date(eventToEdit.date).toISOString().split("T")[0]
          : ""
      );
      setTime(eventToEdit.time || "");
      setVenue(eventToEdit.venue || "");
      setMaxSeats(eventToEdit.maxSeats || 0);
      setRegistrationDeadline(
        eventToEdit.registrationDeadline
          ? new Date(eventToEdit.registrationDeadline)
              .toISOString()
              .split("T")[0]
          : ""
      );
      setIsRegistrationOpen(
        eventToEdit.isRegistrationOpen !== undefined
          ? eventToEdit.isRegistrationOpen
          : true
      );
    } else {
      setTitle("");
      setDescription("");
      setCategory("Workshop");
      setClubId(defaultClubId || (clubs?.[0]?._id || ""));
      setBannerImage("");
      setDate("");
      setTime("");
      setVenue("");
      setMaxSeats(0);
      setRegistrationDeadline("");
      setIsRegistrationOpen(true);
    }
  }, [isOpen, eventToEdit, clubs, defaultClubId]);

  if (!isOpen) return null;

  const handleBannerPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressBannerFile(file, 1200, 0.8);
      setBannerImage(compressed);
    } catch {
      setError("Could not process selected banner image.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      title,
      description,
      category,
      clubId,
      bannerImage,
      date,
      time,
      venue,
      maxSeats: Number(maxSeats) || 0,
      registrationDeadline: registrationDeadline || null,
      isRegistrationOpen,
    };

    try {
      const res = eventToEdit
        ? await api.patch(`/events/${eventToEdit._id}`, payload)
        : await api.post("/events", payload);

      if (res.data?.success) {
        onSaved(res.data.event);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save event.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/55 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-2xl glass-panel-3d rounded-3xl p-5 sm:p-8 my-auto max-h-[90vh] overflow-y-auto animate-fade-up">
        <div className="flex items-center justify-between pb-4 border-b border-[#0f172a]/10 mb-5">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#f41f4e]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f172a]">
              {eventToEdit ? "Edit Campus Event" : "Host New Campus Event"}
            </h2>
          </div>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Event Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Build with AI Hackathon 2026"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Event Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
              >
                {eventCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!eventToEdit && (
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Hosting Club / Society *
              </label>
              <select
                required
                value={clubId}
                onChange={(e) => setClubId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
              >
                <option value="">-- Select Hosting Club --</option>
                {(clubs || []).map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.category})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
              Event Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Rules, schedule, speakers, prizes, and eligibility details..."
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Event Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Time *
              </label>
              <input
                type="text"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="10:30 AM - 04:00 PM"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Venue *
              </label>
              <input
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="BBDNIIT Auditorium"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Max Seats (0 = Unlimited)
              </label>
              <input
                type="number"
                min="0"
                value={maxSeats}
                onChange={(e) => setMaxSeats(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1">
                Registration Deadline (Optional)
              </label>
              <input
                type="date"
                value={registrationDeadline}
                onChange={(e) => setRegistrationDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-semibold"
              />
            </div>
          </div>

          {/* Dual Banner Input: Device Gallery Upload OR Online URL */}
          <div className="p-3.5 rounded-2xl bg-white/70 border border-[#0f172a]/10 space-y-2.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a]">
              Event Poster / Banner (Upload File OR Paste URL)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#1d63ff]/12 text-[#1d63ff] text-xs font-bold cursor-pointer hover:bg-[#1d63ff] hover:text-white transition shrink-0">
                <ImagePlus className="w-4 h-4" />
                Upload Poster
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerPick}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={bannerImage.startsWith("data:") ? "" : bannerImage}
                onChange={(e) => setBannerImage(e.target.value)}
                placeholder="Or paste poster image URL (https://...)"
                className="flex-1 px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            {bannerImage && (
              <div className="flex items-center gap-3 pt-1">
                <img
                  src={bannerImage}
                  alt="Poster preview"
                  className="h-14 w-24 rounded-xl object-cover border bg-white"
                />
                <button
                  type="button"
                  onClick={() => setBannerImage("")}
                  className="text-xs font-bold text-[#f41f4e] hover:underline cursor-pointer"
                >
                  Remove Poster
                </button>
              </div>
            )}
          </div>

          {/* Registration Open Toggle */}
          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#1d63ff]/8 border border-[#1d63ff]/20 cursor-pointer">
            <input
              type="checkbox"
              checked={isRegistrationOpen}
              onChange={(e) => setIsRegistrationOpen(e.target.checked)}
              className="w-4 h-4 accent-[#1d63ff]"
            />
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#1d63ff]">
              Accepting Student Registrations
            </span>
          </label>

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
              className="btn-3d-red px-5 py-2.5 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Publish Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventManageModal;