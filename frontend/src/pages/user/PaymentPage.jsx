import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";

const API_URL = "http://localhost:5000/api";

function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentReference, setPaymentReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/user/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const bookingData = response.data.bookings.find(
        (b) => b.id === bookingId
      );

      if (!bookingData) {
        setError("Booking not found");
        return;
      }

      setBooking(bookingData);
    } catch (requestError) {
      setError("Failed to load booking details");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPayment = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/user/bookings/${bookingId}/payment`,
        {
          paymentMethod,
          paymentReference: paymentMethod === "upi" ? paymentReference : ""
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setSuccess("Payment details submitted successfully!");

      setTimeout(() => {
        navigate("/user/bookings");
      }, 2000);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Failed to submit payment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-10">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 rounded bg-gray-200" />
            <div className="h-64 rounded bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <div className="rounded-xl border border-red-200 bg-white p-10">
            <h1 className="text-2xl font-bold text-red-600">Error</h1>
            <p className="mt-3 text-gray-600">{error || "Booking not found"}</p>
            <button
              onClick={() => navigate("/user/bookings")}
              className="mt-6 rounded-lg bg-blue-600 px-5 py-3 font-bold text-white"
            >
              Back to Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate("/user/bookings")}
          className="mb-6 text-sm font-bold text-blue-600 hover:text-blue-700"
        >
          ← Back to Bookings
        </button>

        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg">
          <h1 className="text-2xl font-black text-gray-800">
            Payment for {booking.eventId?.eventName}
          </h1>

          <div className="mt-6 space-y-4">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Booking ID</p>
              <p className="mt-1 font-semibold">{booking.id}</p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Amount</p>
              <p className="mt-1 text-2xl font-black text-blue-600">
                ₹{booking.budget.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Event Date</p>
              <p className="mt-1 font-semibold">
                {new Date(booking.eventDate).toLocaleDateString("en-IN")}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Organizer</p>
              <p className="mt-1 font-semibold">
                {booking.organizerId?.companyName}
              </p>
            </div>
          </div>

          {booking.paymentStatus === "paid" ? (
            <div className="mt-8 rounded-xl bg-green-50 p-6 text-center">
              <p className="text-3xl">✅</p>
              <p className="mt-3 text-lg font-bold text-green-700">
                Payment Verified
              </p>
              <p className="mt-2 text-sm text-green-600">
                Your payment has been verified by the organizer
              </p>
            </div>
          ) : booking.paymentStatus === "submitted" ? (
            <div className="mt-8 rounded-xl bg-yellow-50 p-6 text-center">
              <p className="text-3xl">⏳</p>
              <p className="mt-3 text-lg font-bold text-yellow-700">
                Payment Submitted
              </p>
              <p className="mt-2 text-sm text-yellow-600">
                Waiting for organizer verification
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitPayment} className="mt-8 space-y-6">
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700">
                  Payment Method
                </label>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-3 cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash"
                      checked={paymentMethod === "cash"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="h-4 w-4"
                    />
                    <span className="font-semibold">Cash</span>
                  </label>

                  <label className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-3 cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={paymentMethod === "upi"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="h-4 w-4"
                    />
                    <span className="font-semibold">UPI</span>
                  </label>
                </div>
              </div>

              {paymentMethod === "upi" && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-gray-700">
                    UPI Transaction ID
                  </label>

                  <input
                    type="text"
                    placeholder="e.g. 123456789012"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    required={paymentMethod === "upi"}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
              )}

              {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm font-semibold text-red-700">
                  {error}
                </div>
              )}

              {success && (
                <div className="rounded-lg bg-green-50 p-4 text-sm font-semibold text-green-700">
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 py-4 font-extrabold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Payment"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default PaymentPage;