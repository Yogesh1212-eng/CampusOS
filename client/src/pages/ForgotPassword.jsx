import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import TiltCard from "../components/TiltCard";
import { Mail, ArrowRight, AlertCircle, KeyRound } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/forgot-password", { email });
      navigate("/reset-password", { state: { email } });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send reset OTP.");
    } finally {
      setLoading(false);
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
            Forgot <span className="text-[#1d63ff]">Password</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
            Enter your registered email to receive a 6-digit reset OTP
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-[#f41f4e]/12 border border-[#f41f4e]/35 text-[#be123c] text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a] mb-1.5">
              Registered Email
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

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-3d-red py-3 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
          >
            {loading ? "Sending OTP..." : "Send Reset OTP"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm text-[#475569] mt-6">
          Remembered your password?{" "}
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

export default ForgotPassword;