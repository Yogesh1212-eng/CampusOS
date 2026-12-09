import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import EventManageModal from "../components/EventManageModal";
import QrPassModal from "../components/QrPassModal";
import QrScannerModal from "../components/QrScannerModal";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  QrCode,
  Edit3,
  Trash2,
  ScanLine,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Download,
} from "lucide-react";

const EventDetail = () => {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Student Registration Form State
  const [rollNumber, setRollNumber] = useState("");
  const [branch, setBranch] = useState("CSE");
  const [year, setYear] = useState("4th Year");
  const [phone, setPhone] = useState("");
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");

  const [myPass, setMyPass] = useState(null);
  const [passModalOpen, setPassModalOpen] = useState(false);

  // Organizer / Admin State
  const [attendeesData, setAttendeesData] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  const isSystemAdmin = ["admin", "super_admin"].includes(user?.role);

  const fetchEventData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/events/${identifier}`);
      if (res.data?.success) {
        const fetchedEvent = res.data.event;
        setEvent(fetchedEvent);

        if (isAuthenticated) {
          // Check if current user already has a QR pass for this event
          try {
            const passRes = await api.get("/events/user/my-passes");
            if (passRes.data?.success) {
              const found = (passRes.data.registrations || []).find(
                (r) => (r.event?._id || r.event) === fetchedEvent._id
              );
              if (found) setMyPass(found);
            }
          } catch {
            // Ignore
          }

          // Fetch attendee roster if user is organizer or system admin
          const currentUserId = (user?._id || user?.id || "").toString();
          const isOwnerClubAdmin =
            user?.role === "club_admin" &&
            fetchedEvent.club?.clubAdmin &&
            fetchedEvent.club.clubAdmin.toString() === currentUserId;

          if (isSystemAdmin || isOwnerClubAdmin) {
            try {
              const attRes = await api.get(
                `/events/${fetchedEvent._id}/attendees`
              );
              if (attRes.data?.success) {
                setAttendeesData(attRes.data);
              }
            } catch {
              // Ignore
            }
          }
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Event not found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventData();
  }, [identifier, isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm font-bold text-[#1d63ff]">
        Loading event details...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="glass-panel-3d rounded-3xl p-10">
          <h2 className="text-xl font-extrabold text-[#0f172a]">
            {error || "Event not found"}
          </h2>
          <Link
            to="/events"
            className="btn-3d-blue inline-flex items-center gap-2 px-5 py-2.5 text-xs mt-5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const currentUserId = (user?._id || user?.id || "").toString();
  const canManage =
    isSystemAdmin ||
    (user?.role === "club_admin" &&
      event.club?.clubAdmin &&
      event.club.clubAdmin.toString() === currentUserId);

  const isFull =
    event.maxSeats > 0 && event.registeredCount >= event.maxSeats;

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegLoading(true);
    try {
      const res = await api.post(`/events/${event._id}/register`, {
        rollNumber,
        branch,
        year,
        phone,
      });
      if (res.data?.success) {
        setMyPass(res.data.registration);
        setPassModalOpen(true);
        setEvent((prev) => ({
          ...prev,
          registeredCount: (prev.registeredCount || 0) + 1,
        }));
        if (canManage) {
          fetchEventData();
        }
      }
    } catch (err) {
      setRegError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setRegLoading(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!window.confirm("Remove this event from CampusOS?")) return;
    try {
      const res = await api.delete(`/events/${event._id}`);
      if (res.data?.success) {
        navigate("/events");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete event.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/80 hover:bg-white text-xs font-bold text-[#0f172a] border border-[#0f172a]/12 shadow-sm transition"
        >
          <ArrowLeft className="w-4 h-4 text-[#1d63ff]" />
          All Events
        </Link>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="btn-3d-blue px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <ScanLine className="w-3.5 h-3.5" />
              Scan QR
            </button>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="px-4 py-2 rounded-xl bg-white/85 hover:bg-white text-xs font-extrabold text-[#0f172a] border border-[#0f172a]/15 flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#1d63ff]" />
              Edit
            </button>
            <button
              type="button"
              onClick={handleDeleteEvent}
              className="px-4 py-2 rounded-xl bg-[#f41f4e]/12 hover:bg-[#f41f4e] text-[#f41f4e] hover:text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Main Event Hero */}
      <div className="glass-panel-3d rounded-[2rem] overflow-hidden animate-fade-up">
        {event.bannerImage && (
          <div className="h-52 sm:h-72 w-full overflow-hidden">
            <img
              src={event.bannerImage}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Event Info */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/25">
                {event.category}
              </span>
              {event.club && (
                <Link
                  to={`/clubs/${event.club.slug || event.club._id}`}
                  className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#f41f4e]/12 text-[#f41f4e] border border-[#f41f4e]/25 hover:bg-[#f41f4e] hover:text-white transition"
                >
                  {event.club.name}
                </Link>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-[#0f172a]">
              {event.title}
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-white/75 border border-[#0f172a]/10 text-xs font-bold text-[#0f172a]">
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#1d63ff]" />
                {new Date(event.date).toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#f41f4e]" />
                {event.time}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#1d63ff]" />
                {event.venue}
              </p>
              <p className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#f41f4e]" />
                {event.registeredCount}
                {event.maxSeats > 0
                  ? ` / ${event.maxSeats} Seats Filled`
                  : " Students Registered"}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-2">
                About This Event
              </h3>
              <p className="text-sm sm:text-base text-[#334155] leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>
          </div>

          {/* Right Column: Registration Card OR Active QR Pass */}
          <div className="lg:col-span-5">
            {myPass ? (
              <div className="glass-card-blue rounded-3xl p-6 text-center space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase bg-emerald-500/15 text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  You Are Registered!
                </div>
                <h3 className="text-lg font-extrabold text-[#0f172a]">
                  Your QR Entry Pass is Ready
                </h3>
                <div className="p-3 bg-white rounded-2xl inline-block border border-[#1d63ff]/25 shadow">
                  <img
                    src={myPass.qrDataUrl}
                    alt={myPass.ticketCode}
                    className="w-40 h-40 mx-auto"
                  />
                  <p className="font-mono text-xs font-black text-[#0f172a] mt-1">
                    {myPass.ticketCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPassModalOpen(true)}
                  className="btn-3d-blue w-full py-3 text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  Open & Download Full Pass
                </button>
              </div>
            ) : !isAuthenticated ? (
              <div className="glass-card-red rounded-3xl p-6 text-center space-y-4">
                <Sparkles className="w-8 h-8 text-[#f41f4e] mx-auto" />
                <h3 className="text-lg font-extrabold text-[#0f172a]">
                  Login to Register & Get QR Pass
                </h3>
                <p className="text-xs text-[#475569]">
                  Sign in with your BBDNIIT CampusOS account to reserve your
                  seat and generate an instant QR entry ticket.
                </p>
                <Link
                  to="/login"
                  className="btn-3d-red w-full py-3 text-xs inline-flex items-center justify-center"
                >
                  Portal Login
                </Link>
              </div>
            ) : !event.isRegistrationOpen || isFull ? (
              <div className="glass-card-red rounded-3xl p-6 text-center space-y-2">
                <h3 className="text-lg font-extrabold text-[#f41f4e]">
                  {isFull ? "All Seats Full" : "Registrations Closed"}
                </h3>
                <p className="text-xs text-[#475569]">
                  Registrations for this event are currently unavailable.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleRegister}
                className="glass-card-red rounded-3xl p-6 space-y-4"
              >
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#f41f4e]">
                    Instant QR Registration
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0f172a]">
                    Reserve Your Seat
                  </h3>
                </div>

                {regError && (
                  <div className="p-3 rounded-xl bg-[#f41f4e]/15 text-[#be123c] text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{regError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#0f172a] mb-1">
                    AKTU Roll Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="e.g., 23005601000XX"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase text-[#0f172a] mb-1">
                      Branch *
                    </label>
                    <select
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-xs font-semibold"
                    >
                      <option value="CSE">CSE</option>
                      <option value="CSE (AI/ML)">CSE (AI/ML)</option>
                      <option value="IT">IT</option>
                      <option value="ECE">ECE</option>
                      <option value="EE">EE</option>
                      <option value="ME">ME</option>
                      <option value="CE">CE</option>
                      <option value="MBA / MCA">MBA / MCA</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold uppercase text-[#0f172a] mb-1">
                      Year *
                    </label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-xs font-semibold"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#0f172a] mb-1">
                    WhatsApp / Contact Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={regLoading}
                  className="btn-3d-red w-full py-3 text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <QrCode className="w-4 h-4" />
                  {regLoading
                    ? "Generating QR Pass..."
                    : "Confirm & Generate QR Pass"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Organizer / Admin Attendee Roster & Live Check-In Stats */}
      {canManage && attendeesData && (
        <div className="glass-panel-3d rounded-3xl p-6 sm:p-8 animate-fade-up space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#0f172a]">
                Registered Attendees & Gate Attendance
              </h2>
              <p className="text-xs text-[#475569]">
                Live registration & check-in log for {event.title}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="px-3.5 py-2 rounded-2xl bg-[#1d63ff]/12 text-[#1d63ff] text-xs font-extrabold">
                Total Registered: {attendeesData.totalRegistered}
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-emerald-500/15 text-emerald-700 text-xs font-extrabold">
                Checked In: {attendeesData.checkedInCount}
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-[#f41f4e]/12 text-[#f41f4e] text-xs font-extrabold">
                Pending:{" "}
                {Math.max(
                  0,
                  attendeesData.totalRegistered - attendeesData.checkedInCount
                )}
              </div>
              {attendeesData.attendees.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const headers = [
                      "Name",
                      "Email",
                      "Roll Number",
                      "Branch",
                      "Year",
                      "Phone",
                      "Ticket ID",
                      "Status",
                      "Check-In Time",
                    ];
                    const rows = attendeesData.attendees.map((a) => [
                      `"${a.user?.name || ""}"`,
                      `"${a.user?.email || ""}"`,
                      `"${a.studentDetails?.rollNumber || ""}"`,
                      `"${a.studentDetails?.branch || ""}"`,
                      `"${a.studentDetails?.year || ""}"`,
                      `"${a.studentDetails?.phone || ""}"`,
                      `"${a.ticketCode}"`,
                      `"${a.status}"`,
                      `"${
                        a.checkedInAt
                          ? new Date(a.checkedInAt).toLocaleString("en-IN")
                          : "Not Checked In"
                      }"`,
                    ]);
                    const csv = [
                      headers.join(","),
                      ...rows.map((r) => r.join(",")),
                    ].join("\n");
                    const blob = new Blob([csv], { type: "text/csv" });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = `${event.slug || "event"}-attendance.csv`;
                    link.click();
                  }}
                  className="btn-3d-blue px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              )}
            </div>
          </div>

          {attendeesData.attendees.length === 0 ? (
            <p className="text-xs text-[#64748b]">
              No students have registered for this event yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#0f172a]/12 text-[#475569] uppercase text-[10px] font-extrabold">
                    <th className="py-2.5 px-3">Student Name & Email</th>
                    <th className="py-2.5 px-3">Roll / Branch / Year</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Ticket ID</th>
                    <th className="py-2.5 px-3">Attendance & Check-In Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0f172a]/8">
                  {attendeesData.attendees.map((att) => (
                    <tr key={att._id} className="hover:bg-white/60">
                      <td className="py-3 px-3">
                        <p className="font-bold text-[#0f172a]">
                          {att.user?.name}
                        </p>
                        <p className="text-[11px] text-[#64748b]">
                          {att.user?.email}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#334155]">
                        {att.studentDetails?.rollNumber || "—"} •{" "}
                        {att.studentDetails?.branch || "—"} (
                        {att.studentDetails?.year || "—"})
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#1d63ff]">
                        {att.studentDetails?.phone || "—"}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-[#0f172a]">
                        {att.ticketCode}
                      </td>
                      <td className="py-3 px-3">
                        {att.status === "checked_in" ? (
                          <div>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700">
                              Checked In ✓
                            </span>
                            {att.checkedInAt && (
                              <p className="text-[11px] font-semibold text-[#475569] mt-1">
                                {new Date(att.checkedInAt).toLocaleString(
                                  "en-IN",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#1d63ff]/12 text-[#1d63ff]">
                            Registered (Pending)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <EventManageModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        eventToEdit={event}
        clubs={event.club ? [event.club] : []}
        defaultClubId={event.club?._id || ""}
        onSaved={(updated) => setEvent(updated)}
      />

      <QrPassModal
        isOpen={passModalOpen}
        onClose={() => setPassModalOpen(false)}
        registration={myPass}
      />

      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => {
          setScannerOpen(false);
          fetchEventData();
        }}
      />
    </div>
  );
};

export default EventDetail;