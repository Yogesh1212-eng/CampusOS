import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import api from "../api/axiosInstance";
import TiltCard from "../components/TiltCard";
import {
  KeyRound,
  Mail,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(60);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await api.post("/auth/verify-otp", { email, otp });
      if (res.data?.success) {
        setMessage(
          res.data.message || "Email verified! Redirecting to login..."
        );
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !email) return;
    setError("");
    setMessage("");
    setResending(true);

    try {
      const res = await api.post("/auth/send-otp", { email });
      setMessage(res.data?.message || "New OTP sent to your email.");
      setCooldown(60);
    } catch (err) {
      const data = err.response?.data;
      if (data?.remainingSeconds) {
        setCooldown(data.remainingSeconds);
      }
      setError(data?.message || "Unable to resend OTP.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-84px)] flex items-center justify-center px-3 sm:px-6 py-8 sm:py-12">
      <TiltCard
        glowColor="blue"
        className="w-full max-w-md glass-panel-3d rounded-3xl sm:rounded-[2rem] p-6 sm:p-9 animate-fade-up"
      >
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#1d63ff] text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-[#1d63ff]/30">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a]">
            Verify <span className="text-[#1d63ff]">Email</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
            Enter the 6-digit OTP sent to your Gmail
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-[#f41f4e]/12 border border-[#f41f4e]/35 text-[#be123c] text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-emerald-800 text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#1d63ff] absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1.5">
              6-Digit OTP
            </label>
            <input
              type="text"
              required
              maxLength={6}
              pattern="\d{6}"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="w-full px-4 py-3 rounded-xl glass-input text-center text-xl font-black tracking-[0.4em] text-[#1d63ff]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-3d-blue py-3 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
          >
            {loading ? "Verifying..." : "Verify OTP"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || resending || !email}
            className="font-extrabold text-[#f41f4e] hover:underline disabled:text-[#64748b] disabled:no-underline flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`}
            />
            {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
          </button>

          <Link
            to="/login"
            className="font-extrabold text-[#1d63ff] hover:underline"
          >
            Back to Login
          </Link>
        </div>
      </TiltCard>
    </div>
  );
};

export default VerifyOTP;