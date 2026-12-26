import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar";

const API_URL = "http://localhost:5000/api";

function Cart() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState("");
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/cart`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setCartItems(response.data.cart?.items || []);
      } else {
        setError(response.data.message || "Unable to load cart.");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load your cart. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (eventId) => {
    try {
      setRemovingId(eventId);

      const token = localStorage.getItem("token");

      const response = await axios.delete(
        `${API_URL}/cart/remove/${eventId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        setCartItems((previousItems) =>
          previousItems.filter((item) => item.id !== eventId)
        );
      }
    } catch (requestError) {
      alert(
        requestError.response?.data?.message ||
          "Unable to remove this event from cart."
      );
    } finally {
      setRemovingId("");
    }
  };

  const clearCart = async () => {
    if (!window.confirm("Do you want to remove all events from your cart?")) {
      return;
    }

    try {
      setClearing(true);

      const token = localStorage.getItem("token");

      const response = await axios.delete(`${API_URL}/cart/clear`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setCartItems([]);
      }
    } catch (requestError) {
      alert(
        requestError.response?.data?.message || "Unable to clear your cart."
      );
    } finally {
      setClearing(false);
    }
  };

  const formatBudget = (amount) => {
    if (amount === undefined || amount === null) {
      return "Not specified";
    }

    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Cart Header */}
        <section className="relative overflow-hidden rounded-3xl bg-[#fff0f6] px-6 py-10 shadow-xl shadow-rose-100 sm:px-10">
          <div className="absolute -left-12 top-0 h-40 w-40 rounded-full bg-[#ffd8e8] blur-3xl" />
          <div className="absolute right-0 top-0 h-44 w-44 rounded-full bg-[#e7dcff] blur-3xl" />
          <div className="absolute bottom-0 left-1/2 h-24 w-80 -translate-x-1/2 rounded-full bg-[#fff0bc] blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-[#bf5b88]">
                Plan your celebration
              </p>

              <h1 className="mt-2 text-3xl font-black text-[#3d2b3d] sm:text-4xl">
                Your Cart
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                Review your selected event ideas and continue with a booking
                request when you are ready.
              </p>
            </div>

            <Link
              to="/user"
              className="inline-flex w-fit items-center justify-center rounded-2xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571]"
            >
              Explore Events
            </Link>
          </div>
        </section>

        {/* Loading state */}
        {loading && (
          <section className="mt-8 space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-40 animate-pulse rounded-3xl bg-white shadow-lg shadow-rose-100"
              />
            ))}
          </section>
        )}

        {/* Error state */}
        {!loading && error && (
          <section className="mt-8 rounded-3xl border border-rose-200 bg-white p-10 text-center shadow-lg shadow-rose-100">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff1f4] text-2xl text-[#bf5b88]">
              !
            </div>

            <h2 className="mt-5 text-2xl font-black text-[#3d2b3d]">
              Could not load your cart
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchCart}
              className="mt-6 rounded-xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#a84571]"
            >
              Try Again
            </button>
          </section>
        )}

        {/* Empty cart */}
        {!loading && !error && cartItems.length === 0 && (
          <section className="mt-8 rounded-3xl border border-[#f4e8ef] bg-white px-6 py-16 text-center shadow-lg shadow-rose-100">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#fff1f4] text-3xl text-[#bf5b88]">
              ◇
            </div>

            <h2 className="mt-5 text-2xl font-black text-[#3d2b3d]">
              Your cart is empty
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              Add event ideas from Discover Events. You can return here anytime
              to review them and continue to booking.
            </p>

            <button
              type="button"
              onClick={() => navigate("/user")}
              className="mt-6 rounded-xl bg-[#bf5b88] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571]"
            >
              Discover Events
            </button>
          </section>
        )}

        {/* Cart items */}
        {!loading && !error && cartItems.length > 0 && (
          <section className="mt-8">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold text-slate-500">
                  {cartItems.length} event
                  {cartItems.length !== 1 ? "s" : ""} selected
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Continue to booking for the event you want to request.
                </p>
              </div>

              <button
                type="button"
                onClick={clearCart}
                disabled={clearing}
                className="w-fit rounded-xl bg-[#fff1f4] px-4 py-2.5 text-sm font-extrabold text-[#bf5b88] transition hover:bg-[#fce0e9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {clearing ? "Clearing..." : "Clear Cart"}
              </button>
            </div>

            <div className="space-y-5">
              {cartItems.map((item) => {
                const imageUrl =
                  item.images && item.images.length > 0
                    ? item.images[0]
                    : "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=80";

                return (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-3xl border border-white bg-white shadow-lg shadow-rose-100 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-100"
                  >
                    <div className="flex flex-col md:flex-row">
                      <img
                        src={imageUrl}
                        alt={item.eventName}
                        className="h-56 w-full object-cover md:h-auto md:w-64"
                      />

                      <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#fff3b8] px-3 py-1.5 text-xs font-extrabold text-[#755d14]">
                              {item.eventType || "Event"}
                            </span>

                            <span className="rounded-full bg-[#e9f8ec] px-3 py-1.5 text-xs font-bold text-[#397349]">
                              Ready to book
                            </span>
                          </div>

                          <h2 className="mt-4 text-2xl font-black text-[#3d2b3d]">
                            {item.eventName}
                          </h2>

                          <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fce6f0] text-sm">
                              📍
                            </span>
                            <span>
                              {item.location || "Location not available"}
                              {item.city ? `, ${item.city}` : ""}
                              {item.state ? `, ${item.state}` : ""}
                            </span>
                          </p>

                          <p className="mt-4 text-sm font-extrabold text-[#bf5b88]">
                            Budget: {formatBudget(item.minBudget)} –{" "}
                            {formatBudget(item.maxBudget)}
                          </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/user/events/${item.id}/book`)
                            }
                            className="rounded-xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571]"
                          >
                            Continue to Booking
                          </button>

                          <Link
                            to={`/user/events/${item.id}`}
                            className="rounded-xl bg-[#fce6f0] px-5 py-3 text-center text-sm font-extrabold text-[#a84571] transition hover:bg-[#f7d3e2]"
                          >
                            View Details
                          </Link>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            disabled={removingId === item.id}
                            className="rounded-xl bg-[#fff7f7] px-5 py-3 text-sm font-extrabold text-rose-500 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {removingId === item.id
                              ? "Removing..."
                              : "Remove"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default Cart;