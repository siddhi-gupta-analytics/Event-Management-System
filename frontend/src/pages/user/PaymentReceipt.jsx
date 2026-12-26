import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";

const API_URL = "http://localhost:5000/api";

function PaymentReceipt() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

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
        navigate("/user/bookings");
        return;
      }

      setBooking(bookingData);
    } catch (error) {
      console.error("Error fetching booking:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-gray-500">Loading receipt...</p>
        </div>
      </div>
    );
  }

  if (!booking || booking.paymentStatus !== "paid") {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <div className="rounded-xl border border-red-200 bg-white p-10">
            <h1 className="text-2xl font-bold text-red-600">
              Payment Not Verified Yet
            </h1>
            <p className="mt-3 text-gray-600">
              Your payment is still pending or being processed
            </p>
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

        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg print:shadow-none">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-black text-gray-800">Payment Receipt</h1>
            <button
              onClick={handleDownload}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 print:hidden"
            >
              📥 Download Receipt
            </button>
          </div>

          <div className="mt-8 rounded-xl bg-green-50 p-6 text-center">
            <p className="text-4xl">✅</p>
            <p className="mt-3 text-lg font-bold text-green-700">
              Payment Successful
            </p>
            <p className="mt-1 text-sm text-green-600">
              Your payment has been verified by the organizer
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Receipt ID</p>
              <p className="mt-1 font-semibold">{booking.id}</p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Event Name</p>
              <p className="mt-1 font-semibold">{booking.eventId?.eventName}</p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Amount Paid</p>
              <p className="mt-1 text-2xl font-black text-blue-600">
                ₹{booking.budget.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Payment Method</p>
              <p className="mt-1 font-semibold">
                {booking.paymentMethod?.toUpperCase()}
              </p>
            </div>

            {booking.paymentReference && (
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm font-bold text-gray-500">Transaction ID</p>
                <p className="mt-1 font-semibold">{booking.paymentReference}</p>
              </div>
            )}

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Payment Date</p>
              <p className="mt-1 font-semibold">
                {new Date(booking.paymentVerifiedAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric"
                })}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Organizer</p>
              <p className="mt-1 font-semibold">
                {booking.organizerId?.companyName}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-500">Event Date</p>
              <p className="mt-1 font-semibold">
                {new Date(booking.eventDate).toLocaleDateString("en-IN")}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t pt-6 text-center text-sm text-gray-500">
            <p>Thank you for your payment!</p>
            <p className="mt-1">This is a computer-generated receipt.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default PaymentReceipt;