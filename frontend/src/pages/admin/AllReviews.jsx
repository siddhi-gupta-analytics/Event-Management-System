import { useEffect, useState } from "react";
import axios from "axios";
import AdminNavbar from "../../components/admin/AdminNavbar";

const API_URL = "http://localhost:5000/api";

function AllReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/admin/reviews`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setReviews(response.data.reviews || []);
      } else {
        setError(response.data.message || "Unable to load reviews");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load reviews. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredReviews =
    ratingFilter === "all"
      ? reviews
      : reviews.filter((r) => r.rating === Number(ratingFilter));

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        ).toFixed(1)
      : "0.0";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <AdminNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading reviews...</p>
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
            <h1 className="text-3xl font-black text-[#3d2b3d]">All Reviews</h1>
            <p className="mt-2 text-slate-600">
              {reviews.length} review{reviews.length === 1 ? "" : "s"} • Average
              rating: ⭐ {averageRating}
            </p>
          </div>

          <select
            value={ratingFilter}
            onChange={(event) => setRatingFilter(event.target.value)}
            className="rounded-xl border border-[#f2d9e6] px-4 py-2.5 text-sm font-semibold outline-none focus:border-[#bf5b88]"
          >
            <option value="all">All ratings</option>
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star</option>
          </select>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {filteredReviews.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-lg shadow-rose-50">
              No reviews found
            </p>
          ) : (
            filteredReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-black text-[#3d2b3d]">
                      {review.event?.eventName || "Event"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {review.organizer?.companyName || "Organizer"}
                    </p>
                  </div>

                  <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-extrabold text-amber-700">
                    {"⭐".repeat(review.rating)}
                  </span>
                </div>

                {review.review && (
                  <p className="mt-3 text-sm text-slate-600">
                    "{review.review}"
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>By {review.user?.name || "Anonymous"}</span>
                  <span>•</span>
                  <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default AllReviews;