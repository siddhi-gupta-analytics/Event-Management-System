import { useEffect, useState } from "react";
import axios from "axios";
import AdminNavbar from "../../components/admin/AdminNavbar";

const API_URL = "http://localhost:5000/api";

function AllBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/admin/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setBookings(response.data.bookings || []);
      } else {
        setError(response.data.message || "Unable to load bookings");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load bookings. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings =
    statusFilter === "all"
      ? bookings
      : bookings.filter((b) => b.bookingStatus === statusFilter);

  const statusStyles = {
    pending: "bg-amber-50 text-amber-700",
    accepted: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-600",
    completed: "bg-blue-50 text-blue-700",
    cancelled: "bg-slate-100 text-slate-500"
  };

  const paymentStyles = {
    pending: "bg-slate-100 text-slate-500",
    submitted: "bg-amber-50 text-amber-700",
    paid: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-600"
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <AdminNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <AdminNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#3d2b3d]">All Bookings</h1>
            <p className="mt-2 text-slate-600">
              {bookings.length} total booking{bookings.length === 1 ? "" : "s"}
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-[#f2d9e6] px-4 py-2.5 text-sm font-semibold outline-none focus:border-[#bf5b88]"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {filteredBookings.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-lg shadow-rose-50">
              No bookings found
            </p>
          ) : (
            filteredBookings.map((booking) => (
              <article
                key={booking.id}
                className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-[#3d2b3d]">
                        {booking.event?.eventName || "Event"}
                      </h3>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                          statusStyles[booking.bookingStatus] || "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {booking.bookingStatus}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                          paymentStyles[booking.paymentStatus] || "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {booking.paymentMethod} • {booking.paymentStatus}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
                      <p>👤 User: {booking.user?.name || "N/A"} ({booking.user?.email || "-"})</p>
                      <p>🏢 Organizer: {booking.organizer?.companyName || "N/A"}</p>
                      <p>🗓 {new Date(booking.eventDate).toLocaleDateString()} • {booking.eventTime}</p>
                      <p>👥 {booking.totalPeople} guests</p>
                      <p>💰 Budget: ₹{booking.budget?.toLocaleString("en-IN")}</p>
                      {booking.finalAmount > 0 && (
                        <p>✅ Final: ₹{booking.finalAmount?.toLocaleString("en-IN")}</p>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-400">
                    {new Date(booking.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default AllBookings;