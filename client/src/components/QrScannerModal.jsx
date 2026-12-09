import { useState, useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import api from "../api/axiosInstance";
import {
  X,
  ScanLine,
  CheckCircle2,
  AlertCircle,
  SearchCheck,
} from "lucide-react";

const QrScannerModal = ({ isOpen, onClose }) => {
  const [manualCode, setManualCode] = useState("");
  const [result, setResult] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const scannerRef = useRef(null);

  const handleVerifyPayload = async (payloadObj) => {
    if (verifying) return;
    setVerifying(true);
    try {
      const res = await api.post("/events/scan/verify", payloadObj);
      setResult({
        success: true,
        message: res.data.message,
        registration: res.data.registration,
      });
    } catch (err) {
      setResult({
        success: false,
        message:
          err.response?.data?.message || "Invalid or already scanned ticket.",
        registration: err.response?.data?.registration || null,
      });
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setResult(null);
    setManualCode("");

    const timer = setTimeout(() => {
      const el = document.getElementById("campusos-qr-reader");
      if (!el) return;

      const scanner = new Html5QrcodeScanner(
        "campusos-qr-reader",
        { fps: 10, qrbox: { width: 220, height: 220 } },
        false
      );

      scanner.render(
        (decodedText) => {
          handleVerifyPayload({ qrData: decodedText });
        },
        () => {
          // Ignore per-frame scan misses
        }
      );

      scannerRef.current = scanner;
    }, 150);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    handleVerifyPayload({ ticketCode: manualCode.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/60 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-lg glass-panel-3d rounded-3xl p-6 sm:p-7 my-auto animate-fade-up">
        <div className="flex items-center justify-between pb-4 border-b border-[#0f172a]/10 mb-4">
          <div className="flex items-center gap-2">
            <ScanLine className="w-5 h-5 text-[#1d63ff]" />
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0f172a]">
              Gate Entry QR Scanner
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/80 hover:bg-[#f41f4e] hover:text-white text-[#0f172a] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera Scanner Box */}
        <div
          id="campusos-qr-reader"
          className="rounded-2xl overflow-hidden bg-white/80 border border-[#1d63ff]/20 p-2"
        />

        {/* Manual Ticket Code Fallback */}
        <form onSubmit={handleManualSubmit} className="mt-4 flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Or enter Ticket Code (e.g., BBD-4A12-9F3C...)"
            className="flex-1 px-3.5 py-2.5 rounded-xl glass-input text-xs font-mono uppercase"
          />
          <button
            type="submit"
            disabled={verifying}
            className="btn-3d-blue px-4 py-2.5 text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <SearchCheck className="w-4 h-4" />
            Verify
          </button>
        </form>

        {/* Verification Result Banner */}
        {result && (
          <div
            className={`mt-4 p-4 rounded-2xl border ${
              result.success
                ? "bg-emerald-500/12 border-emerald-500/35 text-emerald-900"
                : "bg-[#f41f4e]/12 border-[#f41f4e]/35 text-[#be123c]"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {result.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-[#f41f4e] shrink-0 mt-0.5" />
              )}
              <div className="text-xs space-y-1">
                <p className="font-extrabold text-sm">{result.message}</p>
                {result.registration?.user && (
                  <p className="font-semibold">
                    Attendee: {result.registration.user.name} (
                    {result.registration.user.email})
                  </p>
                )}
                {result.registration?.event && (
                  <p className="font-medium opacity-85">
                    Event: {result.registration.event.title}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QrScannerModal;