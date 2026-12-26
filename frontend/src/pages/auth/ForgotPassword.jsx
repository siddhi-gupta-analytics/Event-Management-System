import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inputClass =
    "w-full rounded-2xl border border-[#f2d9e6] bg-[#fff7fb] px-4 py-3.5 text-[#3d2b3d] outline-none focus:border-[#d778a2] focus:ring-4 focus:ring-[#fde2ef]";

  const sendOtp = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/forgot-password`, {
        email,
        role
      });
      setMessage(response.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Could not send OTP");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/reset-password`, {
        email,
        role,
        otp,
        newPassword,
        confirmPassword
      });
      setMessage(response.data.message);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Could not reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff7f6] p-4">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl shadow-rose-200/60">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
          ✦ Eventoria
        </p>
        <h1 className="mt-2 text-3xl font-black text-[#3d2b3d]">
          Forgot password?
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {step === 1
            ? "Enter your registered email and we will send you a 6-digit OTP."
            : "Enter the OTP sent to your email and set a new password."}
        </p>

        {error && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
            {message}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={sendOtp} className="mt-6 space-y-4">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={inputClass}
            >
              <option value="user">Event User</option>
              <option value="organizer">Event Organizer</option>
            </select>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#bf5b88] px-5 py-4 font-extrabold text-white disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={resetPassword} className="mt-6 space-y-4">
            <input
              type="text"
              required
              maxLength={6}
              placeholder="6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className={inputClass}
            />
            <input
              type="password"
              required
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputClass}
            />
            <input
              type="password"
              required
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClass}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#bf5b88] px-5 py-4 font-extrabold text-white disabled:opacity-60"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setMessage("");
                setError("");
              }}
              className="w-full text-sm font-bold text-[#bf5b88]"
            >
              Resend OTP
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="mt-6 block text-center text-sm font-bold text-[#bf5b88]"
        >
          ← Back to login
        </Link>
      </section>
    </main>
  );
}

export default ForgotPassword;
