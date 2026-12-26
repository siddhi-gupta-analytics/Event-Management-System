import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";

const API_URL = "http://localhost:5000/api";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/user/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setBookings(response.data.bookings || []);
      } else {
        setError(response.data.message || "Unable to load your bookings.");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load your bookings."
      );
    } finally {
      setLoading(false);
    }
  };

    const handleCancelBooking = async (bookingId) => {
    if (
      !window.confirm(
        "This will send a cancellation request to the organizer. The booking will only be cancelled once they approve it. Continue?"
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/user/bookings/${bookingId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        alert("Cancellation request sent to the organizer for approval");
        fetchBookings();
      } else {
        alert(response.data.message || "Unable to send cancellation request");
      }
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to send cancellation request"
      );
    }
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
      case "cancellation_requested":
        return "border-orange-200 bg-orange-50 text-orange-700";
      case "pending":
        return "border-amber-200 bg-amber-50 text-amber-700";
      default:
        return "border-slate-200 bg-slate-50 text-slate-700";
    }
  };

  const getPaymentStatusStyles = (status) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
      case "submitted":
        return "border-blue-200 bg-blue-50 text-blue-700";
      case "rejected":
        return "border-rose-200 bg-rose-50 text-rose-700";
      case "pending":
        return "border-amber-200 bg-amber-50 text-amber-700";
      default:
        return "border-slate-200 bg-slate-50 text-slate-700";
    }
  };

  const formatStatus = (status) => {
    if (!status) {
      return "Pending";
    }

    return status
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const formatPaymentMethod = (method) => {
    if (method === "upi") {
      return "UPI";
    }

    if (method === "cash") {
      return "Cash";
    }

    return "Not selected";
  };

  const formatAmount = (amount) => {
    if (amount === undefined || amount === null) {
      return "Not specified";
    }

    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not specified";
    }

    return new Date(dateValue).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <Navbar />

        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-5">
            <div className="h-9 w-48 rounded bg-[#f8e5ee]" />
            <div className="h-56 rounded-3xl bg-[#f3edf5]" />
            <div className="h-56 rounded-3xl bg-[#f3edf5]" />
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <Navbar />

        <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <section className="rounded-3xl border border-rose-200 bg-white p-10 shadow-lg shadow-rose-100">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-3xl">
              !
            </div>

            <h1 className="mt-5 text-2xl font-black text-[#3d2b3d]">
              We could not load your bookings
            </h1>

            <p className="mt-3 text-slate-500">{error}</p>

            <button
              type="button"
              onClick={fetchBookings}
              className="mt-6 rounded-xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#a84571]"
            >
              Try Again
            </button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-[#fff0f6] px-6 py-9 shadow-xl shadow-rose-100 sm:px-10">
          <div className="absolute -left-10 top-0 h-36 w-36 rounded-full bg-[#ffd8e8] blur-3xl" />
          <div className="absolute right-0 top-0 h-44 w-44 rounded-full bg-[#e7dcff] blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
                Your celebrations
              </p>

              <h1 className="mt-2 text-3xl font-black text-[#3d2b3d] sm:text-4xl">
                My Bookings
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Track booking requests, organizer responses, and payment
                verification for every event you plan.
              </p>
            </div>

            <Link
              to="/user"
              className="inline-flex w-fit rounded-2xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571]"
            >
              Discover Events
            </Link>
          </div>
        </section>

        {bookings.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-12 text-center shadow-lg shadow-rose-50">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fce6f0] text-3xl">
              ◇
            </div>

            <h2 className="mt-5 text-2xl font-black text-[#3d2b3d]">
              You have no bookings yet
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              Start exploring events and send a booking request to an organizer.
              Your booking details will appear here.
            </p>

            <Link
              to="/user"
              className="mt-6 inline-flex rounded-2xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#a84571]"
            >
              Discover Events
            </Link>
          </section>
        ) : (
          <section className="mt-8 space-y-5">
            {bookings.map((booking) => {
              const event = booking.eventId;
              const organizer = booking.organizerId;
              const bookingId = booking.id || booking._id;
              const amount =
                booking.finalAmount && booking.finalAmount > 0
                  ? booking.finalAmount
                  : booking.budget;

              const canMakePayment =
                booking.bookingStatus !== "rejected" &&
                booking.bookingStatus !== "cancelled" &&
                booking.bookingStatus !== "cancellation_requested" &&
                booking.paymentStatus !== "paid";

              const canReview = booking.bookingStatus === "completed" || 
                  booking.bookingStatus === "accepted";

              const canCancel =
                (booking.bookingStatus === "pending" ||
                  booking.bookingStatus === "accepted") &&
                booking.paymentStatus !== "paid";

              const cancellationPending =
                booking.bookingStatus === "cancellation_requested";



              return (
                <article
                  key={bookingId}
                  className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 transition hover:shadow-xl hover:shadow-rose-100 sm:p-8"
                >
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-2xl font-black text-[#3d2b3d]">
                          {event?.eventName || "Event"}
                        </h2>

                        <span
                          className={`rounded-full border px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider ${getBookingStatusStyles(
                            booking.bookingStatus
                          )}`}
                        >
                          Booking: {formatStatus(booking.bookingStatus)}
                        </span>

                        <span
                          className={`rounded-full border px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider ${getPaymentStatusStyles(
                            booking.paymentStatus
                          )}`}
                        >
                          Payment: {formatStatus(booking.paymentStatus)}
                        </span>
                      </div>

                      <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fce6f0] text-sm">
                          Location
                        </span>
                        <span>
                          {event?.location || "Location not available"}
                          {event?.city ? `, ${event.city}` : ""}
                          {event?.state ? `, ${event.state}` : ""}
                        </span>
                      </p>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl bg-[#fff7fb] p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                            Event date
                          </p>
                          <p className="mt-2 text-sm font-extrabold text-[#52384f]">
                            {formatDate(booking.eventDate)}
                          </p>
                        </div>

                        <div className="rounded-2xl bg-[#fff7fb] p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                            Event time
                          </p>
                          <p className="mt-2 text-sm font-extrabold text-[#52384f]">
                            {booking.eventTime || "Not specified"}
                          </p>
                        </div>

                        <div className="rounded-2xl bg-[#fff7fb] p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                            Guests
                          </p>
                          <p className="mt-2 text-sm font-extrabold text-[#52384f]">
                            {booking.totalPeople || 0} people
                          </p>
                        </div>

                        <div className="rounded-2xl bg-[#fff7fb] p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                            Amount
                          </p>
                          <p className="mt-2 text-sm font-extrabold text-[#bf5b88]">
                            {formatAmount(amount)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-[#f4e8ef] p-4">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                            Organizer
                          </p>
                          <p className="mt-2 text-sm font-black text-[#52384f]">
                            {organizer?.companyName || "Event Organizer"}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {organizer?.phone || "Phone unavailable"}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[#f4e8ef] p-4">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                            Payment method
                          </p>
                          <p className="mt-2 text-sm font-black text-[#52384f]">
                            {formatPaymentMethod(booking.paymentMethod)}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {booking.paymentStatus === "submitted"
                              ? "Payment details sent to organizer for verification."
                              : booking.paymentStatus === "paid"
                                ? "Payment verified by organizer."
                                : "Payment details not submitted yet."}
                          </p>
                        </div>
                      </div>

                      {booking.description && (
                        <div className="mt-5 rounded-2xl bg-[#fff7fb] p-4">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                            Your booking details
                          </p>
                          <p className="mt-2 text-sm leading-6 text-slate-600">
                            {booking.description}
                          </p>
                        </div>
                      )}

                      {booking.organizerReply && (
                        <div className="mt-5 rounded-2xl bg-[#e9f8ec] p-4">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-[#397349]">
                            Organizer reply
                          </p>
                          <p className="mt-2 text-sm leading-6 text-[#45664e]">
                            {booking.organizerReply}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex w-full flex-col gap-3 lg:w-48">
                      {event?.id && (
                        <Link
                          to={`/user/events/${event.id}`}
                          className="rounded-2xl border border-[#f2d9e6] bg-white px-4 py-3 text-center text-sm font-extrabold text-[#bf5b88] transition hover:bg-[#fce6f0]"
                        >
                          View Event
                        </Link>
                      )}

                      {canMakePayment && (
                        <Link
                          to={`/user/bookings/${bookingId}/payment`}
                          className="rounded-2xl bg-[#bf5b88] px-4 py-3 text-center text-sm font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571]"
                        >
                          {booking.paymentStatus === "submitted"
                            ? "View Payment"
                            : "Payment Details"}
                        </Link>
                      )}

                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleCancelBooking(bookingId)}
                          className="rounded-2xl border border-rose-300 bg-white px-4 py-3 text-center text-sm font-extrabold text-rose-600 transition hover:bg-rose-50"
                        >
                          Cancel Booking
                        </button>
                      )}

                      {cancellationPending && (
                        <div className="rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-center text-sm font-extrabold text-orange-700">
                          Cancellation Requested — waiting for organizer approval
                        </div>
                      )}

                    {canReview && (
  <Link
        to={`/user/reviews/write/${bookingId}`}
    state={{
      organizerId: organizer?._id || organizer?.id || "",
      eventId: event?._id || event?.id || ""
    }}
    className="rounded-2xl bg-[#bf5b88] px-4 py-3 text-center text-sm font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571]"
  >
    ✍️ Write Review
  </Link>
)}
                      {booking.paymentStatus === "paid" && (
  <>
    <Link
      to={`/user/bookings/${bookingId}/receipt`}
      className="rounded-2xl bg-blue-600 px-4 py-3 text-center text-sm font-extrabold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
    >
      📄 View Receipt
    </Link>

    <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-center text-sm font-extrabold text-emerald-700">
      Payment Verified
    </div>
  </>
)}

                      <p className="text-center text-xs leading-5 text-slate-400">
                        Booked on {formatDate(booking.createdAt)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

export default MyBookings;