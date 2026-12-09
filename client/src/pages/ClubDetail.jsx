import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import ClubManageModal from "../components/ClubManageModal";
import {
  ArrowLeft,
  Users,
  ExternalLink,
  Edit3,
  Sparkles,
  Globe,
  Phone,
  Mail,
  Calendar,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const ClubDetail = () => {
  const { identifier } = useParams();
  const { user } = useAuth();
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);

  const [lightbox, setLightbox] = useState({
    open: false,
    photos: [],
    index: 0,
    title: "",
  });

  const fetchClub = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/clubs/${identifier}`);
      if (res.data?.success) {
        setClub(res.data.club);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Club not found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClub();
  }, [identifier]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm font-bold text-[#1d63ff]">
        Loading club profile...
      </div>
    );
  }

  if (error || !club) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="glass-panel-3d rounded-3xl p-10">
          <h2 className="text-xl font-extrabold text-[#0f172a]">
            {error || "Club not found"}
          </h2>
          <Link
            to="/clubs"
            className="btn-3d-blue inline-flex items-center gap-2 px-5 py-2.5 text-xs mt-5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Clubs
          </Link>
        </div>
      </div>
    );
  }

  const isSystemAdmin = ["admin", "super_admin"].includes(user?.role);
  const canEdit =
    isSystemAdmin ||
    (user?.role === "club_admin" &&
      club.clubAdmin &&
      (club.clubAdmin._id === user._id || club.clubAdmin._id === user.id));

  const openLightbox = (photos, index, title) => {
    setLightbox({ open: true, photos, index, title });
  };

  const closeLightbox = () => {
    setLightbox({ open: false, photos: [], index: 0, title: "" });
  };

  const prevPhoto = () => {
    setLightbox((prev) => ({
      ...prev,
      index: (prev.index - 1 + prev.photos.length) % prev.photos.length,
    }));
  };

  const nextPhoto = () => {
    setLightbox((prev) => ({
      ...prev,
      index: (prev.index + 1) % prev.photos.length,
    }));
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/clubs"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/80 hover:bg-white text-xs font-bold text-[#0f172a] border border-[#0f172a]/12 shadow-sm transition"
        >
          <ArrowLeft className="w-4 h-4 text-[#1d63ff]" />
          All Clubs
        </Link>

        {canEdit && (
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="btn-3d-blue px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Club Profile
          </button>
        )}
      </div>

      {/* Hero Banner */}
      <div className="glass-panel-3d rounded-[2rem] overflow-hidden animate-fade-up">
        {club.coverImage && (
          <div className="h-44 sm:h-64 w-full overflow-hidden">
            <img
              src={club.coverImage}
              alt={club.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {club.logo ? (
                <img
                  src={club.logo}
                  alt={club.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover bg-white shadow-lg border border-white"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#1d63ff] text-white font-black text-2xl flex items-center justify-center shadow-lg">
                  {club.name.charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/25">
                  {club.category}
                </span>
                <h1 className="text-2xl sm:text-4xl font-black text-[#0f172a] mt-1">
                  {club.name}
                </h1>
                {club.tagline && (
                  <p className="text-sm font-bold text-[#f41f4e] mt-0.5">
                    {club.tagline}
                  </p>
                )}
              </div>
            </div>

            {/* Social Links (Real Brand SVGs) */}
            <div className="flex items-center gap-2">
              {club.socialLinks?.instagram && (
                <a
                  href={club.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  title="Instagram"
                  className="p-2.5 rounded-xl bg-white/85 hover:bg-[#E1306C] hover:text-white text-[#E1306C] border border-[#0f172a]/10 shadow-sm transition"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
              )}
              {club.socialLinks?.linkedin && (
                <a
                  href={club.socialLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  title="LinkedIn"
                  className="p-2.5 rounded-xl bg-white/85 hover:bg-[#0A66C2] hover:text-white text-[#0A66C2] border border-[#0f172a]/10 shadow-sm transition"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
              )}
              {club.socialLinks?.github && (
                <a
                  href={club.socialLinks.github}
                  target="_blank"
                  rel="noreferrer"
                  title="GitHub"
                  className="p-2.5 rounded-xl bg-white/85 hover:bg-[#0f172a] hover:text-white text-[#0f172a] border border-[#0f172a]/10 shadow-sm transition"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                  </svg>
                </a>
              )}
              {club.socialLinks?.website && (
                <a
                  href={club.socialLinks.website}
                  target="_blank"
                  rel="noreferrer"
                  title="Website"
                  className="p-2.5 rounded-xl bg-white/85 hover:bg-[#1d63ff] hover:text-white text-[#1d63ff] border border-[#0f172a]/10 shadow-sm transition"
                >
                  <Globe className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#334155] leading-relaxed mt-6 whitespace-pre-line">
            {club.description}
          </p>

          {/* Recruitment Callout */}
          {club.recruitment?.isOpen && (
            <div className="mt-7 p-5 rounded-2xl glass-card-red flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-[#f41f4e]">
                  <Sparkles className="w-3.5 h-3.5" /> Recruitment Open
                </span>
                <h3 className="text-lg font-extrabold text-[#0f172a] mt-0.5">
                  {club.recruitment.title || `Join ${club.name} Core Team`}
                </h3>
              </div>
              {club.recruitment.applyLink && (
                <a
                  href={club.recruitment.applyLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-3d-red px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2 shrink-0"
                >
                  Apply Now <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Leadership & Core Team (With Direct Phone Contacts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TiltCard
          glowColor="blue"
          className="glass-card-blue rounded-3xl p-6 lg:col-span-1 flex flex-col justify-between"
        >
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1d63ff]">
              Society Leadership
            </span>
            <h3 className="text-xl font-extrabold text-[#0f172a] mt-1">
              {club.clubLeader?.name || "Student Lead"}
            </h3>
            <p className="text-xs font-bold text-[#f41f4e] mt-0.5">
              {club.clubLeader?.roleTitle || "Organizer / President"}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-[#1d63ff]/15 space-y-2">
            {club.clubLeader?.phone && (
              <a
                href={`tel:${club.clubLeader.phone}`}
                className="flex items-center gap-2 text-xs font-bold text-[#0f172a] hover:text-[#1d63ff] transition"
              >
                <Phone className="w-3.5 h-3.5 text-[#1d63ff]" />
                {club.clubLeader.phone}
              </a>
            )}
            {club.clubLeader?.email && (
              <a
                href={`mailto:${club.clubLeader.email}`}
                className="flex items-center gap-2 text-xs font-medium text-[#475569] hover:text-[#1d63ff] break-all transition"
              >
                <Mail className="w-3.5 h-3.5 text-[#f41f4e] shrink-0" />
                {club.clubLeader.email}
              </a>
            )}
          </div>
        </TiltCard>

        <div className="glass-panel-3d rounded-3xl p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-[#1d63ff]" />
            <h3 className="text-lg font-extrabold text-[#0f172a]">
              Core Team Members
            </h3>
          </div>

          {club.teamMembers && club.teamMembers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {club.teamMembers.map((member, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-white/75 border border-[#1d63ff]/15 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#1d63ff]/12 text-[#1d63ff] font-extrabold flex items-center justify-center shrink-0">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0f172a] truncate">
                        {member.name}
                      </p>
                      <p className="text-xs font-semibold text-[#f41f4e] truncate">
                        {member.position}
                      </p>
                      {member.phone && (
                        <a
                          href={`tel:${member.phone}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1d63ff] hover:underline mt-0.5"
                        >
                          <Phone className="w-3 h-3" />
                          {member.phone}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#64748b]">
              Team roster will be updated soon by the Club Admin.
            </p>
          )}
        </div>
      </div>

      {/* Past Events & Gallery Highlights Section */}
      <div className="glass-panel-3d rounded-3xl p-6 sm:p-8 animate-fade-up">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#ff3b6b] to-[#f41f4e] text-white flex items-center justify-center shadow-md shadow-[#f41f4e]/25">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f172a]">
                Past Events & <span className="text-[#f41f4e]">Highlights</span>
              </h2>
              <p className="text-xs text-[#475569]">
                Click any event photo to view full screen
              </p>
            </div>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#f41f4e]/12 text-[#f41f4e] hover:bg-[#f41f4e] hover:text-white text-xs font-extrabold transition cursor-pointer"
            >
              + Add / Manage Events
            </button>
          )}
        </div>

        {club.pastEvents && club.pastEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {club.pastEvents.map((ev, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white/75 border border-[#0f172a]/10 p-5 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-[#0f172a]">
                      {ev.title}
                    </h3>
                    {ev.date && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1d63ff]/12 text-[#1d63ff] shrink-0">
                        {ev.date}
                      </span>
                    )}
                  </div>
                  {ev.description && (
                    <p className="text-xs sm:text-sm text-[#475569] mt-2 leading-relaxed">
                      {ev.description}
                    </p>
                  )}
                </div>

                {ev.photos && ev.photos.length > 0 && (
                  <div
                    className={`grid gap-2.5 ${
                      ev.photos.length === 1 ? "grid-cols-1" : "grid-cols-2"
                    }`}
                  >
                    {ev.photos.map((photo, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => openLightbox(ev.photos, pIdx, ev.title)}
                        className="relative group rounded-xl overflow-hidden border border-white shadow-sm aspect-video bg-slate-100 cursor-pointer text-left"
                      >
                        <img
                          src={photo}
                          alt={`${ev.title} ${pIdx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-[#0f172a]/0 group-hover:bg-[#0f172a]/35 transition flex items-center justify-center">
                          <span className="opacity-0 group-hover:opacity-100 transition px-2.5 py-1 rounded-full bg-white/90 text-[#0f172a] text-[11px] font-extrabold inline-flex items-center gap-1 shadow">
                            <Maximize2 className="w-3 h-3 text-[#1d63ff]" />
                            View Full
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-[#64748b]">
            No past event highlights added yet.{" "}
            {canEdit && 'Click "Edit Club Profile" to upload event photos!'}
          </p>
        )}
      </div>

      {/* Full-Screen Photo Lightbox Modal */}
      {lightbox.open && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-[#0f172a]/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center"
          >
            {/* Top Bar */}
            <div className="w-full flex items-center justify-between text-white mb-3 px-1">
              <div>
                <h4 className="text-sm sm:text-base font-extrabold">
                  {lightbox.title}
                </h4>
                <p className="text-xs text-white/75">
                  Photo {lightbox.index + 1} of {lightbox.photos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                className="p-2 rounded-full bg-white/15 hover:bg-[#f41f4e] text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Full Image Display */}
            <div className="relative w-full flex items-center justify-center">
              {lightbox.photos.length > 1 && (
                <button
                  type="button"
                  onClick={prevPhoto}
                  className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-white/85 hover:bg-white text-[#0f172a] shadow-lg transition cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <img
                src={lightbox.photos[lightbox.index]}
                alt={lightbox.title}
                className="max-h-[78vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/20 bg-black/40"
              />

              {lightbox.photos.length > 1 && (
                <button
                  type="button"
                  onClick={nextPhoto}
                  className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-white/85 hover:bg-white text-[#0f172a] shadow-lg transition cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <ClubManageModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        clubToEdit={club}
        onSaved={(updated) => setClub(updated)}
        isSystemAdmin={isSystemAdmin}
      />
    </div>
  );
};

export default ClubDetail;