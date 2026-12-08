import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import api from "../api/axiosInstance";
import TiltCard from "../components/TiltCard";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await api.post("/auth/reset-password", {
        email,
        otp,
        newPassword,
      });
      if (res.data?.success) {
        setMessage(res.data.message || "Password reset successful!");
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-84px)] flex items-center justify-center px-3 sm:px-6 py-8 sm:py-12">
      <TiltCard
        glowColor="red"
        className="w-full max-w-md glass-panel-3d rounded-3xl sm:rounded-[2rem] p-6 sm:p-9 animate-fade-up"
      >
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#ff3b6b] to-[#f41f4e] text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-[#f41f4e]/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a]">
            Reset <span className="text-[#f41f4e]">Password</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
            Enter your OTP and set a new secure password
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#f41f4e] absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="w-full px-4 py-2.5 rounded-xl glass-input text-center text-lg font-black tracking-[0.35em] text-[#1d63ff]"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1.5">
              New Password (Min 8 chars)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#f41f4e] absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full pl-10 pr-11 py-2.5 rounded-xl glass-input text-sm font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-2.5 p-1 rounded-lg text-[#475569] hover:text-[#f41f4e] hover:bg-[#f41f4e]/10 transition cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-3d-blue py-3 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
          >
            {loading ? "Resetting..." : "Update Password"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm text-[#475569] mt-6">
          <Link
            to="/login"
            className="font-extrabold text-[#1d63ff] hover:underline"
          >
            Back to Login
          </Link>
        </p>
      </TiltCard>
    </div>
  );
};

export default ResetPassword;