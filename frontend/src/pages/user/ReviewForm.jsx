import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function ReviewForm({ bookingId, organizerId, eventId, onSuccess }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    rating: 5,
    review: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        `${API_URL}/reviews`,
        {
          bookingId: bookingId,
          organizerId: organizerId,
          eventId: eventId,
          rating: Number(formData.rating),
          review: formData.review
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Review submitted successfully! Organizer will be notified.");

      if (onSuccess) {
        onSuccess();
      } else {
        navigate("/user/bookings");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Failed to submit review. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
      <h2 className="text-2xl font-black text-[#3d2b3d]">Write a Review</h2>
      <p className="mt-2 text-sm text-slate-500">
        Share your experience with this event.
      </p>

      {error && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-bold text-[#52384f]">
            Rating
          </label>
          <select
            name="rating"
            value={formData.rating}
            onChange={handleChange}
            className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
          >
            <option value="5">⭐⭐⭐⭐⭐ (5)</option>
            <option value="4">⭐⭐⭐⭐ (4)</option>
            <option value="3">⭐⭐⭐ (3)</option>
            <option value="2">⭐⭐ (2)</option>
            <option value="1">⭐ (1)</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-[#52384f]">
            Your Review
          </label>
          <textarea
            name="review"
            value={formData.review}
            onChange={handleChange}
            rows="5"
            placeholder="Share your experience..."
            className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-2xl bg-[#bf5b88] px-6 py-4 font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571] disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit Review"}
        </button>
      </form>
    </div>
  );
}

export default ReviewForm;