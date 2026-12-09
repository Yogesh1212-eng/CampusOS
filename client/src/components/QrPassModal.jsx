import { useAuth } from "../context/AuthContext";
import {
  X,
  Download,
  QrCode,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  User,
} from "lucide-react";

const QrPassModal = ({ isOpen, onClose, registration }) => {
  const { user } = useAuth();
  if (!isOpen || !registration) return null;

  const event = registration.event || {};
  const attendeeName = registration.user?.name || user?.name || "Student";
  const attendeeEmail = registration.user?.email || user?.email || "";
  const formattedDate = event.date
    ? new Date(event.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "TBA";

  const handleDownloadFullPassCard = () => {
    if (!registration.qrDataUrl) return;

    const qrImg = new Image();
    qrImg.onload = () => {
      const canvas = document.createElement("canvas");
      const width = 640;
      const height = 880;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      // Outer Card Background
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, width, height);

      // Top Royal Blue -> Crimson Coral Header Banner
      const headerGrad = ctx.createLinearGradient(0, 0, width, 150);
      headerGrad.addColorStop(0, "#1d63ff");
      headerGrad.addColorStop(1, "#f41f4e");
      ctx.fillStyle = headerGrad;
      ctx.fillRect(0, 0, width, 145);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("BBDNIIT • CAMPUSOS OFFICIAL ENTRY PASS", 36, 48);

      ctx.font = "900 30px sans-serif";
      const titleText = (event.title || "Campus Event").slice(0, 32);
      ctx.fillText(titleText, 36, 95);

      ctx.font = "600 15px sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fillText(
        `${event.category || "Event"}  •  ${formattedDate}  •  ${event.time || ""}`,
        36,
        125
      );

      // White QR Container Card
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(140, 175, 360, 395, 24);
      ctx.fill();
      ctx.stroke();

      // Draw QR Code
      ctx.drawImage(qrImg, 175, 195, 290, 290);

      // Ticket ID Below QR
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 22px monospace";
      ctx.textAlign = "center";
      ctx.fillText(registration.ticketCode, width / 2, 535);
      ctx.textAlign = "left";

      // Attendee & Event Details Box
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.roundRect(36, 600, width - 72, 240, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText("ATTENDEE DETAILS", 62, 636);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 20px sans-serif";
      ctx.fillText(attendeeName, 62, 668);

      ctx.fillStyle = "#475569";
      ctx.font = "600 15px sans-serif";
      ctx.fillText(attendeeEmail, 62, 694);

      const roll = registration.studentDetails?.rollNumber;
      const branch = registration.studentDetails?.branch;
      const year = registration.studentDetails?.year;
      if (roll || branch) {
        ctx.fillStyle = "#1d63ff";
        ctx.font = "bold 15px sans-serif";
        ctx.fillText(
          `Roll: ${roll || "—"}   |   ${branch || ""} (${year || ""})`,
          62,
          724
        );
      }

      ctx.fillStyle = "#334155";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText(`Venue: ${event.venue || "BBDNIIT Campus"}`, 62, 764);
      ctx.fillText(`Date & Time: ${formattedDate} at ${event.time || "TBA"}`, 62, 792);

      // Status Pill at Bottom Right
      const isCheckedIn = registration.status === "checked_in";
      ctx.fillStyle = isCheckedIn ? "#10b981" : "#1d63ff";
      ctx.font = "900 15px sans-serif";
      ctx.fillText(
        isCheckedIn ? "STATUS: CHECKED IN ✓" : "STATUS: VALID ENTRY PASS",
        62,
        822
      );

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${registration.ticketCode}-CampusOS-Pass.png`;
      link.click();
    };
    qrImg.src = registration.qrDataUrl;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/60 backdrop-blur-md p-4">
      <div className="w-full max-w-md glass-panel-3d rounded-[2rem] p-6 sm:p-7 relative animate-fade-up text-center">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-white/80 hover:bg-[#f41f4e] hover:text-white text-[#0f172a] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#1d63ff]/12 text-[#1d63ff] border border-[#1d63ff]/25">
          <QrCode className="w-3.5 h-3.5 text-[#f41f4e]" />
          Official CampusOS Entry Pass
        </div>

        <h3 className="text-xl font-black text-[#0f172a] mt-2.5">
          {event.title || "Campus Event"}
        </h3>

        <div className="mt-3.5 p-4 rounded-2xl bg-white border-2 border-dashed border-[#1d63ff]/35 inline-block shadow-md">
          <img
            src={registration.qrDataUrl}
            alt={registration.ticketCode}
            className="w-44 h-44 mx-auto object-contain"
          />
          <p className="mt-2 font-mono text-sm font-black tracking-widest text-[#0f172a]">
            {registration.ticketCode}
          </p>
        </div>

        <div className="mt-4 space-y-1.5 text-xs text-[#475569] text-left bg-white/80 p-4 rounded-2xl border border-[#0f172a]/10">
          <p className="flex items-center gap-2 font-extrabold text-[#0f172a]">
            <User className="w-3.5 h-3.5 text-[#1d63ff]" />
            {attendeeName}
            {registration.studentDetails?.rollNumber
              ? ` (${registration.studentDetails.rollNumber})`
              : ""}
          </p>
          <p className="flex items-center gap-2 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-[#1d63ff]" />
            {formattedDate}
          </p>
          {event.time && (
            <p className="flex items-center gap-2 font-semibold">
              <Clock className="w-3.5 h-3.5 text-[#f41f4e]" />
              {event.time}
            </p>
          )}
          {event.venue && (
            <p className="flex items-center gap-2 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-[#1d63ff]" />
              {event.venue}
            </p>
          )}
          <div className="pt-2 mt-2 border-t border-[#0f172a]/10 flex items-center justify-between">
            <span className="font-bold text-[#0f172a]">Status:</span>
            {registration.status === "checked_in" ? (
              <span className="inline-flex items-center gap-1 font-extrabold text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" /> Checked In
              </span>
            ) : (
              <span className="font-extrabold text-[#1d63ff] uppercase">
                Valid Entry Pass
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadFullPassCard}
          className="btn-3d-blue w-full py-3 mt-4 text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download Full Entry Pass Card
        </button>
      </div>
    </div>
  );
};

export default QrPassModal;