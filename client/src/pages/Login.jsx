import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import TiltCard from "../components/TiltCard";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      if (res.data?.success) {
        loginSuccess(res.data.accessToken, res.data.user);
        navigate("/dashboard");
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.emailVerificationRequired) {
        navigate("/verify-otp", { state: { email } });
        return;
      }
      setError(data?.message || "Login failed. Please check your credentials.");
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
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#f41f4e]/12 text-[#f41f4e] border border-[#f41f4e]/25 mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1d63ff]" />
            BBDNIIT Campus Access
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a]">
            Welcome to <span className="text-[#1d63ff]">Campus</span>
            <span className="text-[#f41f4e]">OS</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
            Sign in with your college email to continue
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-[#f41f4e]/12 border border-[#f41f4e]/35 text-[#be123c] text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="you@bbdniit.ac.in"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0f172a]">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-bold text-[#f41f4e] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#1d63ff] absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-11 py-2.5 rounded-xl glass-input text-sm font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-2.5 p-1 rounded-lg text-[#475569] hover:text-[#1d63ff] hover:bg-[#1d63ff]/10 transition cursor-pointer"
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
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <div className="border-t border-[#0f172a]/12 w-full" />
          <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#64748b] bg-white/75 rounded-full">
            OR
          </span>
          <div className="border-t border-[#0f172a]/12 w-full" />
        </div>

        {/* Google Sign-In Button */}
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              setError("");
              try {
                const res = await api.post("/auth/google", {
                  idToken: credentialResponse.credential,
                });
                if (res.data?.success) {
                  loginSuccess(res.data.accessToken, res.data.user);
                  navigate("/dashboard");
                }
              } catch (err) {
                setError(
                  err.response?.data?.message || "Google authentication failed."
                );
              }
            }}
            onError={() =>
              setError("Google Sign-In was cancelled or failed.")
            }
            theme="outline"
            size="large"
            shape="pill"
            width="340"
          />
        </div>

        <p className="text-center text-xs sm:text-sm text-[#475569] mt-6">
          New to CampusOS?{" "}
          <Link
            to="/signup"
            className="font-extrabold text-[#f41f4e] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </TiltCard>
    </div>
  );
};

export default Login;