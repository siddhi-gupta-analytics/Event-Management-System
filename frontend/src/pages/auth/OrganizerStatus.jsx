import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

function OrganizerStatus() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const checkStatus = async (event) => {
    if (event) event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/organizer-status`, {
        email
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not check status");
    } finally {
      setLoading(false);
    }
  };

  const statusInfo = {
    pending: {
      color: "bg-amber-50 text-amber-700 border-amber-200",
      text: "⏳ Pending — waiting for admin approval. You can sign in as soon as it is approved."
    },
    approved: {
      color: "bg-green-50 text-green-700 border-green-200",
      text: "✅ Approved — you can now sign in as an organizer."
    },
    rejected: {
      color: "bg-rose-50 text-rose-700 border-rose-200",
      text: "❌ Rejected"
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff7f6] p-4">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl shadow-rose-200/60">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
          ✦ Eventoria
        </p>
        <h1 className="mt-2 text-3xl font-black text-[#3d2b3d]">
          Organizer approval status
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Admin approval is required after registration. Check your status using your registered email.
        </p>

        <form onSubmit={checkStatus} className="mt-6 space-y-4">
          <input
            type="email"
            required
            placeholder="Registered organizer email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl border border-[#f2d9e6] bg-[#fff7fb] px-4 py-3.5 text-[#3d2b3d] outline-none focus:border-[#d778a2]"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#bf5b88] px-5 py-4 font-extrabold text-white disabled:opacity-60"
          >
            {loading ? "Checking..." : "Check Status"}
          </button>
        </form>

        {error && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        {result && (
          <div
            className={`mt-5 rounded-2xl border px-4 py-3 text-sm font-semibold ${
              statusInfo[result.accountStatus].color
            }`}
          >
            <p className="font-black">{result.companyName}</p>
            <p className="mt-1">{statusInfo[result.accountStatus].text}</p>
            {result.accountStatus === "rejected" && result.rejectionReason && (
              <p className="mt-1">Reason: {result.rejectionReason}</p>
            )}
          </div>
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

export default OrganizerStatus;
