import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import AdminNavbar from "../../components/admin/AdminNavbar";

const API_URL = "http://localhost:5000/api";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/admin/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setStats(response.data.statistics);
      } else {
        setError(response.data.message || "Unable to load statistics");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load dashboard statistics"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <AdminNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <AdminNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl bg-[#fff0f6] px-6 py-8 shadow-xl shadow-rose-100 sm:px-10">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
            Welcome back
          </p>
          <h1 className="mt-2 text-3xl font-black text-[#3d2b3d] sm:text-4xl">
            Admin Dashboard
          </h1>
          <p className="mt-3 text-slate-600">
            Platform overview — users, organizers, events and bookings
          </p>
        </section>

        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        {stats && (
          <>
            {/* Users & Organizers */}
            <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Total Users
                </p>
                <p className="mt-2 text-3xl font-black text-[#bf5b88]">
                  {stats.users.total}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Total Organizers
                </p>
                <p className="mt-2 text-3xl font-black text-[#3d2b3d]">
                  {stats.organizers.total}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Pending Approval
                </p>
                <p className="mt-2 text-3xl font-black text-amber-600">
                  {stats.organizers.pending}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Approved Organizers
                </p>
                <p className="mt-2 text-3xl font-black text-emerald-600">
                  {stats.organizers.approved}
                </p>
              </div>
            </section>

            {/* Events & Bookings */}
            <section className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Total Events
                </p>
                <p className="mt-2 text-3xl font-black text-[#bf5b88]">
                  {stats.events.total}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Active Events
                </p>
                <p className="mt-2 text-3xl font-black text-[#3d2b3d]">
                  {stats.events.active}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Total Bookings
                </p>
                <p className="mt-2 text-3xl font-black text-[#bf5b88]">
                  {stats.bookings.total}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Pending Bookings
                </p>
                <p className="mt-2 text-3xl font-black text-amber-600">
                  {stats.bookings.pending}
                </p>
              </div>
            </section>
          </>
        )}

        {/* Quick Actions */}
        <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
          <h2 className="text-2xl font-black text-[#3d2b3d]">Quick Actions</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/admin/organizers"
              className="rounded-2xl bg-[#bf5b88] px-5 py-3 font-extrabold text-white transition hover:bg-[#a84571]"
            >
              Review Pending Organizers
              {stats?.organizers.pending > 0 && (
                <span className="ml-2 rounded-full bg-white/25 px-2 py-0.5 text-xs">
                  {stats.organizers.pending}
                </span>
              )}
            </Link>
            <Link
              to="/admin/users"
              className="rounded-2xl border border-[#f2d9e6] bg-white px-5 py-3 font-extrabold text-[#bf5b88] transition hover:bg-[#fce6f0]"
            >
              Manage Users
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;