import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";


const API_URL = "http://localhost:5000/api";


function UserProfile() {  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });


  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");


  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);


  useEffect(() => {
    fetchBookings();
  }, []);


  const fetchBookings = async () => {
    try {
      setBookingsLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/user/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (response.data.success) {
        setBookings(response.data.bookings || []);
      }
    } catch (err) {
      // ignore
    } finally {
      setBookingsLoading(false);
    }
  };


  const handleChange = (event) => {
    const { name, value } = event.target;


    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  };


  const handleChangePassword = async (event) => {
    event.preventDefault();


    setError("");
    setSuccessMessage("");


    if (formData.newPassword !== formData.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }


    if (formData.newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }


    setLoading(true);


    try {
      const token = localStorage.getItem("token");


      await axios.put(
        `${API_URL}/user/change-password`,
        {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );


      setSuccessMessage("Your password has been changed successfully!");


      setFormData((previousData) => ({
        ...previousData,
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      }));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Failed to change password. Please check your current password and try again."
      );
    } finally {
      setLoading(false);
    }
  };


  const formatStatus = (status) => {
    if (!status) return "Pending";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };


  const getBookingStatusStyles = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
      case "completed":
        return "border-blue-200 bg-blue-50 text-blue-700";
      case "rejected":
      case "cancelled":
        return "border-rose-200 bg-rose-50 text-rose-700";
      case "pending":
        return "border-amber-200 bg-amber-50 text-amber-700";
      default:
        return "border-slate-200 bg-slate-50 text-slate-700";
    }
  };


  const formatDate = (dateValue) => {
    if (!dateValue) return "Not specified";
    return new Date(dateValue).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };


  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <Navbar />


      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
          Your profile
        </p>


        <h1 className="mt-2 text-4xl font-black text-[#3d2b3d]">
          My Profile
        </h1>


        <p className="mt-3 max-w-2xl text-slate-600">
          View your booking history and change your password from here.
        </p>


        {error && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}


        {successMessage && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {successMessage}
          </div>
        )}


        {/* Booking history */}
        <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-[#3d2b3d]">
              Booking history
            </h2>
            <Link
              to="/user/bookings"
              className="text-sm font-extrabold text-[#bf5b88] transition hover:text-[#96345f]"
            >
              View all →
            </Link>
          </div>


          <p className="mt-2 text-sm text-slate-500">
            Your recent booking requests and their status.
          </p>


          {bookingsLoading ? (
            <p className="mt-4 text-sm text-slate-500">Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              You have no bookings yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {bookings.slice(0, 3).map((booking) => {
                const event = booking.eventId;
                return (
                  <article
                    key={booking.id || booking._id}
                    className="rounded-2xl border border-[#f4e8ef] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-black text-[#52384f]">
                          {event?.eventName || "Event"}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(booking.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider ${getBookingStatusStyles(
                          booking.bookingStatus
                        )}`}
                      >
                        {formatStatus(booking.bookingStatus)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>


        {/* Change password */}
        <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
          <h2 className="text-2xl font-black text-[#3d2b3d]">
            Change password
          </h2>


          <p className="mt-2 text-sm text-slate-500">
            Update your password to keep your account secure.
          </p>


          <form onSubmit={handleChangePassword} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="currentPassword"
                className="mb-2 block text-sm font-bold text-[#52384f]"
              >
                Current password
              </label>


              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                placeholder="Enter your current password"
                value={formData.currentPassword}
                onChange={handleChange}
                required
                className="w-full rounded-2xl border border-[#ffe2b8] bg-[#fffaf1] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#efa84b] focus:ring-4 focus:ring-[#fff0d5]"
              />
            </div>


            <div>
              <label
                htmlFor="newPassword"
                className="mb-2 block text-sm font-bold text-[#52384f]"
              >
                New password
              </label>


              <input
                id="newPassword"
                name="newPassword"
                type="password"
                placeholder="Enter new password"
                value={formData.newPassword}
                onChange={handleChange}
                required
                minLength={6}
                className="w-full rounded-2xl border border-[#ffe2b8] bg-[#fffaf1] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#efa84b] focus:ring-4 focus:ring-[#fff0d5]"
              />
            </div>


            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-bold text-[#52384f]"
              >
                Confirm new password
              </label>


              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter new password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                minLength={6}
                className="w-full rounded-2xl border border-[#ffe2b8] bg-[#fffaf1] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#efa84b] focus:ring-4 focus:ring-[#fff0d5]"
              />
            </div>


            <button
              type="submit"
              disabled={loading}
              className="rounded-2xl bg-[#bf5b88] px-6 py-4 font-extrabold text-white shadow-lg shadow-rose-200 transition duration-200 hover:-translate-y-0.5 hover:bg-[#a84571] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Changing password..." : "Change password"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}


export default UserProfile;