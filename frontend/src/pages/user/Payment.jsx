import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar";

const API_URL = "http://localhost:5000/api";

function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentReference, setPaymentReference] = useState("");

  useEffect(() => {
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/user/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const selectedBooking = response.data.bookings?.find(
        (item) => item.id === bookingId
      );

      if (!selectedBooking) {
        setError("Booking not found.");
        return;
      }

      setBooking(selectedBooking);

      if (selectedBooking.paymentMethod === "cash") {
        setPaymentMethod("cash");
      }

      if (selectedBooking.paymentMethod === "upi") {
        setPaymentMethod("upi");
      }

      setPaymentReference(selectedBooking.paymentReference || "");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load booking payment details."
      );
    } finally {
      setLoading(false);
    }
  };

  const submitPayment = async (event) => {
    event.preventDefault();

    if (paymentMethod === "upi" && paymentReference.trim() === "") {
      setError("Please enter your UPI transaction/reference number.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/user/bookings/${bookingId}/payment`,
        {
          paymentMethod,
          paymentReference:
            paymentMethod === "upi" ? paymentReference.trim() : ""
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        alert(response.data.message);
        navigate("/user/bookings");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to submit payment details. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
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
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <Navbar />
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-64 animate-pulse rounded-3xl bg-white shadow-lg shadow-rose-100" />
        </main>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <section className="rounded-3xl border border-rose-200 bg-white p-10 shadow-lg shadow-rose-100">
            <h1 className="text-2xl font-black text-[#3d2b3d]">
              Payment details unavailable
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-500">{error}</p>

            <Link
              to="/user/bookings"
              className="mt-6 inline-flex rounded-xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#a84571]"
            >
              Back to My Bookings
            </Link>
          </section>
        </main>
      </div>
    );
  }

  const eventDetails = booking?.eventId;
  const organizerDetails = booking?.organizerId;
  const amount = booking?.finalAmount || booking?.budget;

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/user/bookings"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#bf5b88] transition hover:text-[#96345f]"
        >
          ← Back to My Bookings
        </Link>

        <section className="relative mt-5 overflow-hidden rounded-3xl bg-[#fff0f6] px-6 py-8 shadow-xl shadow-rose-100 sm:px-10">
          <div className="absolute -left-10 top-0 h-36 w-36 rounded-full bg-[#ffd8e8] blur-3xl" />
          <div className="absolute right-0 top-0 h-44 w-44 rounded-full bg-[#e7dcff] blur-3xl" />

          <div className="relative">
            <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-[#bf5b88]">
              Booking payment
            </p>

            <h1 className="mt-2 text-3xl font-black text-[#3d2b3d] sm:text-4xl">
              Payment Details
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Submit your selected payment method. The organizer will verify
              the payment before it is marked as paid.
            </p>
          </div>
        </section>

        {error && booking && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          {/* Booking summary */}
          <section className="rounded-3xl bg-white p-6 shadow-xl shadow-rose-100 sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#aa7d92]">
              Booking summary
            </p>

            <h2 className="mt-3 text-2xl font-black text-[#3d2b3d]">
              {eventDetails?.eventName || "Selected Event"}
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#fff7fb] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                  Event type
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#52384f]">
                  {booking?.eventType || eventDetails?.eventType || "Not specified"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#fff7fb] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                  Event date
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#52384f]">
                  {formatDate(booking?.eventDate)}
                </p>
              </div>

              <div className="rounded-2xl bg-[#fff7fb] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                  Event time
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#52384f]">
                  {booking?.eventTime || "Not specified"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#fff7fb] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                  Guests
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#52384f]">
                  {booking?.totalPeople || 0} people
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#f5dbe7] bg-[#fff0f6] p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                Amount to be verified
              </p>
              <p className="mt-2 text-3xl font-black text-[#bf5b88]">
                {formatAmount(amount)}
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                This is the requested budget or final amount set by the organizer.
              </p>
            </div>

            <div className="mt-6 border-t border-[#f4e8ef] pt-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                Organizer details
              </p>
              <p className="mt-2 text-lg font-black text-[#52384f]">
                {organizerDetails?.companyName || "Event Organizer"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {organizerDetails?.phone || "Contact details unavailable"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {organizerDetails?.email || ""}
              </p>
            </div>

            <div className="mt-6 border-t border-[#f4e8ef] pt-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                User details
              </p>
              <p className="mt-2 text-sm font-bold text-[#52384f]">
                {booking?.userName}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {booking?.userEmail}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {booking?.userPhone}
              </p>
            </div>
          </section>

          {/* Payment method form */}
          <section className="h-fit rounded-3xl bg-white p-6 shadow-xl shadow-rose-100 sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#aa7d92]">
              Select payment method
            </p>

            <h2 className="mt-3 text-2xl font-black text-[#3d2b3d]">
              How will you pay?
            </h2>

            <form className="mt-6" onSubmit={submitPayment}>
              <div className="space-y-3">
                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition ${
                    paymentMethod === "cash"
                      ? "border-[#bf5b88] bg-[#fff7fb]"
                      : "border-[#f0dfe8] bg-white hover:border-[#f3bfd4]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={paymentMethod === "cash"}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className="h-4 w-4 accent-[#bf5b88]"
                  />

                  <span>
                    <span className="block text-sm font-extrabold text-[#3d2b3d]">
                      Cash payment
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-slate-500">
                      Pay the organizer in cash. They will verify it after
                      receiving payment.
                    </span>
                  </span>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition ${
                    paymentMethod === "upi"
                      ? "border-[#bf5b88] bg-[#fff7fb]"
                      : "border-[#f0dfe8] bg-white hover:border-[#f3bfd4]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="upi"
                    checked={paymentMethod === "upi"}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className="h-4 w-4 accent-[#bf5b88]"
                  />

                  <span>
                    <span className="block text-sm font-extrabold text-[#3d2b3d]">
                      UPI payment
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-slate-500">
                      Pay using the organizer&apos;s UPI details and submit the
                      transaction/reference number below.
                    </span>
                  </span>
                </label>
              </div>

              {paymentMethod === "upi" && (
                <div className="mt-5">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                    UPI transaction/reference number
                  </label>
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(event) =>
                      setPaymentReference(event.target.value)
                    }
                    placeholder="Enter UPI reference number"
                    maxLength="100"
                    className="mt-2 w-full rounded-xl border border-[#f0dfe8] bg-[#fffafc] px-4 py-3 text-sm text-[#52384f] outline-none transition placeholder:text-slate-400 focus:border-[#bf5b88] focus:ring-4 focus:ring-rose-100"
                  />
                </div>
              )}

              <div className="mt-6 rounded-2xl bg-[#fff7fb] p-4">
                <p className="text-xs leading-5 text-slate-500">
                  After submitting, your payment status will remain
                  <span className="font-bold text-[#bf5b88]">
                    {" "}Pending Verification
                  </span>
                  {" "}until the organizer confirms it.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || booking?.paymentStatus === "paid"}
                className="mt-6 w-full rounded-2xl bg-[#bf5b88] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {booking?.paymentStatus === "paid"
                  ? "Payment Already Verified"
                  : submitting
                    ? "Submitting..."
                    : "Submit Payment Details"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Payment;