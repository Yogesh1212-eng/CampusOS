import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import EventManageModal from "../components/EventManageModal";
import QrPassModal from "../components/QrPassModal";
import QrScannerModal from "../components/QrScannerModal";
import {
  Calendar,
  Clock,
  MapPin,
  Search,
  Plus,
  QrCode,
  ScanLine,
  Users,
  ArrowRight,
  Ticket,
  Edit3,
  Trash2,
} from "lucide-react";

const eventCategories = [
  "All",
  "Hackathon",
  "Workshop",
  "Tech Talk",
  "Cultural Fest",
  "Competition",
  "Sports",
  "Seminar",
  "Other",
];

const Events = () => {
  const { user, isAuthenticated } = useAuth();
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [myPasses, setMyPasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [upcomingOnly, setUpcomingOnly] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [activePass, setActivePass] = useState(null);

  const currentUserId = (user?._id || user?.id || "").toString();
  const isSystemAdmin = ["admin", "super_admin"].includes(user?.role);
  const isClubAdmin = user?.role === "club_admin";
  const canManageEvents = isSystemAdmin || isClubAdmin;

  const canManageSpecificEvent = (ev) => {
    if (!isAuthenticated || !user) return false;
    if (isSystemAdmin) return true;
    if (isClubAdmin) {
      const organizerId = (ev.organizer?._id || ev.organizer || "").toString();
      const clubAdminId = (
        ev.club?.clubAdmin?._id ||
        ev.club?.clubAdmin ||
        ""
      ).toString();
      const ownsInMyClubs = clubs.some(
        (c) => c._id === (ev.club?._id || ev.club)
      );
      return (
        organizerId === currentUserId ||
        clubAdminId === currentUserId ||
        ownsInMyClubs
      );
    }
    return false;
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "All") params.append("category", selectedCategory);
      if (searchQuery.trim()) params.append("search", searchQuery.trim());
      if (upcomingOnly) params.append("upcoming", "true");

      const res = await api.get(`/events?${params.toString()}`);
      if (res.data?.success) {
        setEvents(res.data.events || []);
      }
    } catch (err) {
      console.error("Failed to fetch events:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserContextData = async () => {
    if (!isAuthenticated || !user) return;
    try {
      const passRes = await api.get("/events/user/my-passes");
      if (passRes.data?.success) {
        setMyPasses(passRes.data.registrations || []);
      }
    } catch {
      // Ignore if none
    }

    if (canManageEvents) {
      try {
        const clubsRes = await api.get("/clubs");
        const allClubs =
          clubsRes.data?.clubs ||
          clubsRes.data?.data ||
          (Array.isArray(clubsRes.data) ? clubsRes.data : []);

        if (isSystemAdmin) {
          setClubs(allClubs);
        } else if (isClubAdmin) {
          const assigned = allClubs.filter(
            (c) =>
              c.clubAdmin &&
              (c.clubAdmin._id || c.clubAdmin).toString() === currentUserId
          );
          setClubs(assigned.length > 0 ? assigned : allClubs);
        }
      } catch (err) {
        console.error("Failed to fetch clubs for event modal:", err);
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchEvents, 200);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery, upcomingOnly]);

  useEffect(() => {
    fetchUserContextData();
  }, [isAuthenticated, user]);

  const getPassForEvent = (eventId) =>
    myPasses.find((p) => (p.event?._id || p.event) === eventId);

  const handleDeleteEvent = async (ev) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${ev.title}"? This will remove the event form and registrations from public view.`
      )
    ) {
      return;
    }

    try {
      const res = await api.delete(`/events/${ev._id}`);
      if (res.data?.success) {
        setEvents((prev) => prev.filter((item) => item._id !== ev._id));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete event.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel-3d rounded-[2rem] p-6 sm:p-9 animate-fade-up flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#f41f4e]/12 text-[#f41f4e] border border-[#f41f4e]/25 mb-3">
            <Calendar className="w-3.5 h-3.5" />
            BBDNIIT Events & Smart QR Passes
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0f172a]">
            Campus <span className="text-[#1d63ff]">Events</span> &{" "}
            <span className="text-[#f41f4e]">Workshops</span>
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 max-w-2xl">
            Discover hackathons, technical bootcamps, cultural fests, and
            society competitions—register in one click to get your instant QR
            entry ticket.
          </p>
          {canManageEvents && (
            <p className="text-xs font-bold text-[#1d63ff] mt-2">
              Organizer Tip: You can host new events, or use Edit / Delete on
              your event cards anytime to update details or close a form.
            </p>
          )}
        </div>

        {canManageEvents && (
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="btn-3d-blue px-4 py-3 text-xs flex items-center gap-2 cursor-pointer"
            >
              <ScanLine className="w-4 h-4" />
              Scan Gate QR
            </button>
            <button
              type="button"
              onClick={() => {
                if (clubs.length === 0) fetchUserContextData();
                setEventToEdit(null);
                setCreateOpen(true);
              }}
              className="btn-3d-red px-5 py-3 text-xs flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Host Event
            </button>
          </div>
        )}
      </div>

      {/* My Active QR Passes Strip */}
      {isAuthenticated && myPasses.length > 0 && (
        <div className="glass-card-blue rounded-3xl p-5 sm:p-6 animate-fade-up">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-[#1d63ff]" />
              <h2 className="text-base sm:text-lg font-extrabold text-[#0f172a]">
                My QR Entry Passes ({myPasses.length})
              </h2>
            </div>
            <span className="text-[11px] font-bold text-[#1d63ff]">
              Click any pass to view or download
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {myPasses.map((pass) => (
              <button
                key={pass._id}
                type="button"
                onClick={() => setActivePass(pass)}
                className="p-3.5 rounded-2xl bg-white/85 hover:bg-white border border-[#1d63ff]/20 shadow-sm hover:shadow-md transition flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#0f172a] truncate">
                    {pass.event?.title || "Campus Event"}
                  </p>
                  <p className="text-[11px] font-mono font-bold text-[#1d63ff] mt-0.5">
                    {pass.ticketCode}
                  </p>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      pass.status === "checked_in"
                        ? "bg-emerald-500/15 text-emerald-700"
                        : "bg-[#f41f4e]/12 text-[#f41f4e]"
                    }`}
                  >
                    {pass.status === "checked_in"
                      ? "Checked In"
                      : "Ready for Entry"}
                  </span>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#1d63ff]/10 text-[#1d63ff] flex items-center justify-center shrink-0">
                  <QrCode className="w-6 h-6" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search & Category Filters */}
      <div className="glass-panel-3d rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events by title, topic, or venue..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs sm:text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/80 border border-[#0f172a]/12 text-xs font-extrabold text-[#0f172a] cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={upcomingOnly}
              onChange={(e) => setUpcomingOnly(e.target.checked)}
              className="w-4 h-4 accent-[#1d63ff]"
            />
            Upcoming Only
          </label>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {eventCategories.map((cat) => {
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

      {/* Events Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm font-bold text-[#1d63ff]">
          Loading campus events...
        </div>
      ) : events.length === 0 ? (
        <div className="glass-panel-3d rounded-3xl p-12 text-center">
          <Calendar className="w-10 h-10 text-[#f41f4e] mx-auto mb-3" />
          <h3 className="text-lg font-extrabold text-[#0f172a]">
            No Events Found
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Try clearing your filters or check back soon for upcoming BBDNIIT
            club events.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev, idx) => {
            const userPass = getPassForEvent(ev._id);
            const isFull =
              ev.maxSeats > 0 && ev.registeredCount >= ev.maxSeats;
            const isOwnerOrAdmin = canManageSpecificEvent(ev);

            return (
              <TiltCard
                key={ev._id}
                glowColor={idx % 2 === 0 ? "blue" : "red"}
                className={`${
                  idx % 2 === 0 ? "glass-card-blue" : "glass-card-red"
                } rounded-3xl overflow-hidden flex flex-col justify-between animate-fade-up`}
              >
                <div>
                  {/* Event Banner */}
                  <div className="h-44 w-full bg-gradient-to-br from-[#1d63ff]/15 to-[#f41f4e]/15 relative overflow-hidden">
                    {ev.bannerImage ? (
                      <img
                        src={ev.bannerImage}
                        alt={ev.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#1d63ff]/60">
                        <Calendar className="w-10 h-10 mb-1" />
                        <span className="text-[11px] font-extrabold uppercase tracking-wider">
                          {ev.category}
                        </span>
                      </div>
                    )}

                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/90 text-[#0f172a] shadow">
                      {ev.category}
                    </span>

                    {userPass && (
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-white shadow">
                        Registered
                      </span>
                    )}
                  </div>

                  {/* Event Details */}
                  <div className="p-5">
                    {ev.club && (
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#f41f4e]">
                        Hosted by {ev.club.name}
                      </p>
                    )}
                    <h3 className="text-lg font-extrabold text-[#0f172a] mt-1 line-clamp-1">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-[#475569] mt-1.5 line-clamp-2 leading-relaxed">
                      {ev.description}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs font-semibold text-[#334155]">
                      <p className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#1d63ff] shrink-0" />
                        {new Date(ev.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#f41f4e] shrink-0" />
                        {ev.time}
                      </p>
                      <p className="flex items-center gap-2 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#1d63ff] shrink-0" />
                        {ev.venue}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-5 pb-5 pt-3 border-t border-[#0f172a]/8 space-y-2.5">
                  {/* Organizer / Admin Quick Controls (Edit Form, Delete Form, Attendees) */}
                  {isOwnerOrAdmin && (
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#0f172a]/8">
                      <Link
                        to={`/events/${ev.slug || ev._id}`}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-white/90 hover:bg-[#0f172a] text-[#0f172a] hover:text-white border border-[#0f172a]/15 transition"
                      >
                        Attendees
                      </Link>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEventToEdit(ev);
                            setCreateOpen(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-[#1d63ff]/12 hover:bg-[#1d63ff] text-[#1d63ff] hover:text-white transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          Edit Form
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(ev)}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-[#f41f4e]/12 hover:bg-[#f41f4e] text-[#f41f4e] hover:text-white transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#475569]">
                      <Users className="w-3.5 h-3.5 text-[#1d63ff]" />
                      {ev.registeredCount}
                      {ev.maxSeats > 0
                        ? ` / ${ev.maxSeats} Seats`
                        : " Registered"}
                    </span>

                    {userPass ? (
                      <button
                        type="button"
                        onClick={() => setActivePass(userPass)}
                        className="btn-3d-blue px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        View Pass
                      </button>
                    ) : (
                      <Link
                        to={`/events/${ev.slug || ev._id}`}
                        className="btn-3d-red px-4 py-2 text-xs inline-flex items-center gap-1.5"
                      >
                        {isFull ? "Details" : "Register"}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}

      {/* Create / Edit Event Modal */}
      <EventManageModal
        isOpen={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setEventToEdit(null);
        }}
        eventToEdit={eventToEdit}
        clubs={clubs}
        defaultClubId={eventToEdit?.club?._id || clubs?.[0]?._id || ""}
        onSaved={() => {
          setEventToEdit(null);
          fetchEvents();
        }}
      />

      <QrPassModal
        isOpen={!!activePass}
        onClose={() => setActivePass(null)}
        registration={activePass}
      />

      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => {
          setScannerOpen(false);
          fetchEvents();
        }}
      />
    </div>
  );
};

export default Events;