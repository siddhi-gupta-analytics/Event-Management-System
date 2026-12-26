import { useEffect, useState } from "react";
import axios from "axios";
import OrganizerNavbar from "../../components/organizer/OrganizerNavbar";

const API_URL = "http://localhost:5000/api";

function BookingRequests() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [replyText, setReplyText] = useState({});

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/organizer/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setBookings(response.data.bookings || []);
      }
    } catch (err) {
      setError("Unable to load bookings");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const reply = replyText[id] || "Your booking has been accepted!";

      await axios.put(
        `${API_URL}/organizer/bookings/${id}/accept`,
        { organizerReply: reply },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Booking accepted!");
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to accept booking");
    }
  };

  const handleReject = async (id) => {
    const reply = prompt("Enter rejection reason:");
    if (!reply) return;

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/organizer/bookings/${id}/reject`,
        { organizerReply: reply },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Booking rejected!");
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to reject booking");
    }
  };

  const handleApproveCancellation = async (id) => {
    if (
      !window.confirm(
        "Approve this cancellation request? The booking will be marked as cancelled."
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/organizer/bookings/${id}/approve-cancellation`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Cancellation approved. Booking is now cancelled.");
      fetchBookings();
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to approve cancellation"
      );
    }
  };

  const handleRejectCancellation = async (id) => {
    const reply = prompt(
      "Optional note for the user on why the cancellation was declined:"
    );

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/organizer/bookings/${id}/reject-cancellation`,
        { organizerReply: reply || "" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Cancellation request declined. Booking is active again.");
      fetchBookings();
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to decline cancellation"
      );
    }
  };

  const handleVerifyPayment = async (id, status) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/organizer/bookings/${id}/verify-payment`,
        { paymentStatus: status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`Payment ${status} successfully!`);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to verify payment");
    }
  };

  const getStatusStyles = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "completed":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "rejected":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "cancellation_requested":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getPaymentStatusStyles = (status) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "submitted":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "rejected":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <OrganizerNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <OrganizerNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl bg-[#fff0f6] px-6 py-8 shadow-xl shadow-rose-100 sm:px-10">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
            Booking management
          </p>
          <h1 className="mt-2 text-3xl font-black text-[#3d2b3d]">
            Booking Requests
          </h1>
          <p className="mt-3 text-slate-600">
            Review and respond to user booking requests
          </p>
        </section>

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-12 text-center shadow-lg shadow-rose-50">
            <p className="text-2xl font-black text-[#3d2b3d]">No bookings yet</p>
            <p className="mt-3 text-slate-500">
              Booking requests will appear here when users request your events
            </p>
          </section>
        ) : (
          <section className="mt-8 space-y-5">
            {bookings.map((booking) => (
              <article
                key={booking.id}
                className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xl font-black text-[#3d2b3d]">
                        {booking.event?.eventName || "Event"}
                      </h3>
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-extrabold uppercase ${getStatusStyles(
                          booking.bookingStatus
                        )}`}
                      >
                        {booking.bookingStatus?.replace(/_/g, " ")}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-extrabold uppercase ${getPaymentStatusStyles(
                          booking.paymentStatus
                        )}`}
                      >
                        Payment: {booking.paymentStatus}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-2xl bg-[#fff7fb] p-4">
                        <p className="text-xs font-bold uppercase text-[#aa7d92]">
                          Customer
                        </p>
                        <p className="mt-1 text-sm font-black text-[#52384f]">
                          {booking.user?.name || "N/A"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {booking.user?.phone || ""}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#fff7fb] p-4">
                        <p className="text-xs font-bold uppercase text-[#aa7d92]">
                          Event Date
                        </p>
                        <p className="mt-1 text-sm font-black text-[#52384f]">
                          {new Date(booking.eventDate).toLocaleDateString("en-IN")}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#fff7fb] p-4">
                        <p className="text-xs font-bold uppercase text-[#aa7d92]">
                          Guests
                        </p>
                        <p className="mt-1 text-sm font-black text-[#52384f]">
                          {booking.totalPeople || 0} people
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#fff7fb] p-4">
                        <p className="text-xs font-bold uppercase text-[#aa7d92]">
                          Budget
                        </p>
                        <p className="mt-1 text-sm font-black text-[#bf5b88]">
                          ₹{booking.budget?.toLocaleString() || 0}
                        </p>
                      </div>
                    </div>

                    {booking.description && (
                      <div className="mt-4 rounded-2xl bg-[#fff7fb] p-4">
                        <p className="text-xs font-bold uppercase text-[#aa7d92]">
                          Customer Message
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {booking.description}
                        </p>
                      </div>
                    )}

                    {booking.bookingStatus === "cancellation_requested" && (
                      <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50 p-4">
                        <p className="text-xs font-bold uppercase text-orange-700">
                          Cancellation Requested by User
                        </p>
                        {booking.cancellationReason && (
                          <p className="mt-1 text-sm text-orange-700">
                            Reason: {booking.cancellationReason}
                          </p>
                        )}
                      </div>
                    )}

                    {booking.organizerReply && (
                      <div className="mt-4 rounded-2xl bg-[#e9f8ec] p-4">
                        <p className="text-xs font-bold uppercase text-[#397349]">
                          Your Reply
                        </p>
                        <p className="mt-1 text-sm text-[#45664e]">
                          {booking.organizerReply}
                        </p>
                      </div>
                    )}

                    {/* Payment Verification Section */}
                    {booking.paymentStatus === "submitted" && (
                      <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                        <p className="text-xs font-bold uppercase text-blue-700">
                          Payment Awaiting Verification
                        </p>
                        <p className="mt-1 text-sm text-blue-600">
                          Payment Method: {booking.paymentMethod?.toUpperCase()}
                        </p>
                        {booking.paymentReference && (
                          <p className="mt-1 text-sm text-blue-600">
                            Transaction ID: {booking.paymentReference}
                          </p>
                        )}
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => handleVerifyPayment(booking.id, "paid")}
                            className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-extrabold text-white hover:bg-emerald-600"
                          >
                            ✅ Mark as Paid
                          </button>
                          <button
                            onClick={() => handleVerifyPayment(booking.id, "rejected")}
                            className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-extrabold text-white hover:bg-rose-600"
                          >
                            ❌ Reject Payment
                          </button>
                        </div>
                      </div>
                    )}

                    {booking.paymentStatus === "paid" && (
                      <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-center">
                        <p className="text-lg font-bold text-emerald-700">
                          ✅ Payment Verified
                        </p>
                        <p className="text-xs text-emerald-600">
                          {booking.paymentVerifiedAt
                            ? `Verified on ${new Date(booking.paymentVerifiedAt).toLocaleDateString()}`
                            : ""}
                        </p>
                      </div>
                    )}

                    {booking.paymentStatus === "rejected" && (
                      <div className="mt-4 rounded-2xl bg-rose-50 p-4 text-center">
                        <p className="text-lg font-bold text-rose-700">
                          ❌ Payment Rejected
                        </p>
                      </div>
                    )}
                  </div>

                  {booking.bookingStatus === "pending" && (
                    <div className="flex w-full flex-col gap-3 lg:w-48">
                      <input
                        type="text"
                        placeholder="Add a reply (optional)"
                        value={replyText[booking.id] || ""}
                        onChange={(e) =>
                          setReplyText({ ...replyText, [booking.id]: e.target.value })
                        }
                        className="rounded-xl border border-[#f2d9e6] px-3 py-2 text-sm outline-none focus:border-[#bf5b88]"
                      />
                      <button
                        onClick={() => handleAccept(booking.id)}
                        className="rounded-xl bg-emerald-500 px-4 py-3 font-extrabold text-white hover:bg-emerald-600"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(booking.id)}
                        className="rounded-xl bg-rose-500 px-4 py-3 font-extrabold text-white hover:bg-rose-600"
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {booking.bookingStatus === "cancellation_requested" && (
                    <div className="flex w-full flex-col gap-3 lg:w-48">
                      <button
                        onClick={() => handleApproveCancellation(booking.id)}
                        className="rounded-xl bg-emerald-500 px-4 py-3 font-extrabold text-white hover:bg-emerald-600"
                      >
                        Approve Cancellation
                      </button>
                      <button
                        onClick={() => handleRejectCancellation(booking.id)}
                        className="rounded-xl bg-rose-500 px-4 py-3 font-extrabold text-white hover:bg-rose-600"
                      >
                        Decline Cancellation
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

export default BookingRequests;