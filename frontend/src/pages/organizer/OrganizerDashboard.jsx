import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import OrganizerNavbar from "../../components/organizer/OrganizerNavbar";

const API_URL = "http://localhost:5000/api";

function OrganizerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    fetchDashboardData();
    fetchNotifications();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const [eventsRes, bookingsRes] = await Promise.all([
        axios.get(`${API_URL}/organizer/events`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/organizer/bookings`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (eventsRes.data.success) {
        setEvents(eventsRes.data.events || []);
      }

      if (bookingsRes.data.success) {
        setBookings(bookingsRes.data.bookings || []);
      }
    } catch (err) {
      setError("Unable to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/organizer/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        setNotifications(response.data.notifications || []);
        setNotifCount(response.data.unreadCount || 0);
      }
    } catch (err) {
      console.error("Failed to fetch notifications");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const pendingBookings = bookings.filter(b => b.bookingStatus === "pending");

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <OrganizerNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <OrganizerNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="rounded-3xl bg-[#fff0f6] px-6 py-8 shadow-xl shadow-rose-100 sm:px-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
                Welcome back
              </p>
              <h1 className="mt-2 text-3xl font-black text-[#3d2b3d] sm:text-4xl">
                Organizer Dashboard
              </h1>
              <p className="mt-3 text-slate-600">
                Manage your events and booking requests
              </p>
            </div>
            
          </div>
        </section>

        {/* Stats */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Events
            </p>
            <p className="mt-2 text-3xl font-black text-[#bf5b88]">
              {events.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Bookings
            </p>
            <p className="mt-2 text-3xl font-black text-[#3d2b3d]">
              {bookings.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pending
            </p>
            <p className="mt-2 text-3xl font-black text-amber-600">
              {pendingBookings.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-lg shadow-rose-50">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Accepted
            </p>
            <p className="mt-2 text-3xl font-black text-emerald-600">
              {bookings.filter(b => b.bookingStatus === "accepted").length}
            </p>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
          <h2 className="text-2xl font-black text-[#3d2b3d]">Quick Actions</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/organizer/events/add"
              className="rounded-2xl bg-[#bf5b88] px-5 py-3 font-extrabold text-white transition hover:bg-[#a84571]"
            >
              + Add Event
            </Link>
            <Link
              to="/organizer/events"
              className="rounded-2xl border border-[#f2d9e6] bg-white px-5 py-3 font-extrabold text-[#bf5b88] transition hover:bg-[#fce6f0]"
            >
              Manage Events
            </Link>
            <Link
              to="/organizer/bookings"
              className="rounded-2xl border border-[#f2d9e6] bg-white px-5 py-3 font-extrabold text-[#bf5b88] transition hover:bg-[#fce6f0]"
            >
              Booking Requests
            </Link>
            <Link
              to="/organizer/profile"
              className="rounded-2xl border border-[#f2d9e6] bg-white px-5 py-3 font-extrabold text-[#bf5b88] transition hover:bg-[#fce6f0]"
            >
              Profile
            </Link>
          </div>
        </section>

        {/* Recent Bookings */}
        <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
          <h2 className="text-2xl font-black text-[#3d2b3d]">Recent Bookings</h2>
          {bookings.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No bookings yet</p>
          ) : (
            <div className="mt-4 space-y-3">
              {bookings.slice(0, 5).map((booking) => (
                <article
                  key={booking.id}
                  className="rounded-2xl border border-[#f4e8ef] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-black text-[#52384f]">
                        {booking.event?.eventName || "Event"}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {booking.user?.name || "User"}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-extrabold uppercase text-amber-700">
                      {booking.bookingStatus}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default OrganizerDashboard;