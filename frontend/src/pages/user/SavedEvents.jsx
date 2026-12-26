import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar";
import EventCard from "./EventCard";

const API_URL = "http://localhost:5000/api";

function SavedEvents() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSavedEvents();
  }, []);

  const fetchSavedEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/user/saved-events`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setEvents(response.data.events || []);
      } else {
        setError(response.data.message || "Unable to load saved events.");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load saved events. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeSavedEvent = async (eventId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/user/save-event/${eventId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        setEvents((previousEvents) =>
          previousEvents.filter((event) => event.id !== eventId)
        );

        alert(response.data.message || "Event removed from saved list.");
      }
    } catch (requestError) {
      alert(
        requestError.response?.data?.message ||
          "Unable to remove saved event. Please try again."
      );
    }
  };

  const addToCart = async (eventId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API_URL}/cart/add`,
        { eventId },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(response.data.message || "Event added to cart.");
    } catch (requestError) {
      alert(
        requestError.response?.data?.message ||
          "Unable to add event to cart."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page heading */}
        <section className="relative overflow-hidden rounded-3xlbg-[#fff0f6] px-6 py-10 shadow-xl shadow-rose-100 sm:px-10">
          <div className="absolute -left-12 top-0 h-40 w-40 rounded-full bg-[#ffd8e8] blur-3xl" />
          <div className="absolute right-0 top-0 h-44 w-44 rounded-full bg-[#e7dcff] blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-[#bf5b88]">
                Your favourites
              </p>

              <h1 className="mt-2 text-3xl font-black text-[#3d2b3d] sm:text-4xl">
                Saved Events
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                Keep your favourite event ideas in one place and come back when
                you are ready to send a booking request.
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

        {/* Loading cards */}
        {loading && (
          <section className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-rose-100"
              >
                <div className="h-56 animate-pulse bg-[#f3edf5]" />
                <div className="space-y-3 p-5">
                  <div className="h-6 w-3/4 animate-pulse rounded bg-[#f8e5ee]" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-[#fff0d5]" />
                  <div className="h-10 animate-pulse rounded-xl bg-[#fce6f0]" />
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Error */}
        {!loading && error && (
          <section className="mt-8 rounded-3xl border border-rose-200 bg-white p-10 text-center shadow-lg shadow-rose-100">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff1f4] text-2xl text-[#bf5b88]">
              !
            </div>

            <h2 className="mt-5 text-2xl font-black text-[#3d2b3d]">
              Could not load saved events
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchSavedEvents}
              className="mt-6 rounded-xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#a84571]"
            >
              Try Again
            </button>
          </section>
        )}

        {/* Empty saved events */}
        {!loading && !error && events.length === 0 && (
          <section className="mt-8 rounded-3xl border border-[#f4e8ef] bg-white px-6 py-16 text-center shadow-lg shadow-rose-100">
            <div className="mx-auto flex h-20 w-20 items-center justify-center 	rounded-3xlbg-[#fff1f4] text-3xl">
              ♡
            </div>

            <h2 className="mt-5 text-2xl font-black text-[#3d2b3d]">
              No saved events yet
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              Browse events and use the Save button on a card to keep your
              favourite celebration ideas here.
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

        {/* Saved cards */}
        {!loading && !error && events.length > 0 && (
          <section className="mt-8">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm font-bold text-slate-500">
                {events.length} saved event{events.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => (
                <div key={event.id} className="relative">
                  <EventCard
                    event={event}
                    onToggleSave={removeSavedEvent}
                    onAddToCart={addToCart}
                  />

                  <button
                    type="button"
                    onClick={() => removeSavedEvent(event.id)}
                    className="absolute bottom-5 left-5 rounded-xl bg-[#fff1f4] px-3 py-2 text-xs font-extrabold text-[#bf5b88] transition hover:bg-[#fce0e9]"
                  >
                    Remove saved
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default SavedEvents;