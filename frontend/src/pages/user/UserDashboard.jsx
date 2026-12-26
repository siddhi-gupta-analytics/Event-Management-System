import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";
import EventCard from "./EventCard";

const API_URL = "http://localhost:5000/api";

function UserDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    city: "",
    state: "",
    eventType: ""
  });

  const activeFilterCount = useMemo(() => {
    return Object.values(filters).filter((value) => value.trim() !== "").length;
  }, [filters]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchEvents();
    }, 350);

    return () => clearTimeout(delayDebounce);
  }, [filters]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value.trim()) {
          params.append(key, value.trim());
        }
      });

      const response = await axios.get(
        `${API_URL}/user/events?${params.toString()}`
      );

      if (response.data.success) {
        setEvents(response.data.events || []);
      } else {
        setEvents([]);
        setError(response.data.message || "Unable to load events.");
      }
    } catch (requestError) {
      setEvents([]);
      setError(
        requestError.response?.data?.message ||
          "Unable to load events. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      city: "",
      state: "",
      eventType: ""
    });
  };

  const toggleSave = async (eventId) => {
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

      alert(response.data.message || "Saved events updated successfully.");
    } catch (requestError) {
      alert(
        requestError.response?.data?.message ||
          "Unable to save this event. Please try again."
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

      alert(response.data.message || "Event added to cart successfully.");
    } catch (requestError) {
      alert(
        requestError.response?.data?.message ||
          "Unable to add this event to cart. Please try again."
      );
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fffaf8]">
      <Navbar />

      <main>
        {/* Hero section */}
        <section className="relative overflow-hidden bg-[#fff4f7]">
          <div className="absolute -left-24 top-8 h-64 w-64 rounded-full bg-[#ffd9e8]/70 blur-3xl" />
          <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-[#e8dcff]/70 blur-3xl" />
          <div className="absolute bottom-0 left-1/2 h-40 w-96 -translate-x-1/2 rounded-full bg-[#fff0bc]/70 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
            <div className="flex flex-col justify-center">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#f2c6d8] bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.15em] text-[#bf5b88] shadow-sm backdrop-blur">
                <span className="text-base">✦</span>
                Make every moment memorable
              </div>

              <h1 className="mt-6 max-w-2xl text-4xl font-black leading-tight text-[#3d2b3d] sm:text-5xl lg:text-6xl">
                Discover events made
                <span className="block text-[#bf5b88]">beautifully for you.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                Find trusted event organizers, explore celebrations in your city,
                compare budgets, save your favourites, and send booking requests
                with ease.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <span className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#52384f] shadow-md shadow-rose-100">
                  🎉 Weddings & parties
                </span>
                <span className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#52384f] shadow-md shadow-rose-100">
                  ✨ Trusted organizers
                </span>
                <span className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#52384f] shadow-md shadow-rose-100">
                  💖 Save your favourites
                </span>
              </div>
            </div>

           <div className="relative flex min-h-80 items-center justify-center sm:min-h-96">
              <div className="absolute h-72 w-72 rounded-full border-8 border-white/70 bg-[#f9ddea] shadow-2xl shadow-rose-200/70 sm:h-80 sm:w-80" />

              <img
                src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=85"
                alt="Beautiful event celebration"
                className="relative h-72 w-full max-w-md 	rounded-3xl border-8 border-white object-cover shadow-2xl shadow-rose-200/80 sm:h-80"
              />

              <div className="absolute bottom-3 left-1 rounded-2xl bg-white/95 p-4 shadow-xl shadow-rose-200 backdrop-blur sm:bottom-5 sm:left-0">
                <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                  Start exploring
                </p>
                <p className="mt-1 text-sm font-black text-[#3d2b3d]">
                  Your perfect event is waiting ✦
                </p>
              </div>

              <div className="absolute right-0 top-3 rounded-2xl bg-[#fff3b8] px-4 py-3 text-sm font-extrabold text-[#755d14] shadow-lg sm:right-2">
                ✨ Celebrate joyfully
              </div>
            </div>
          </div>
        </section>

        {/* Explore section */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-[#bf5b88]">
                Explore celebrations
              </p>
              <h2 className="mt-2 text-3xl font-black text-[#3d2b3d] sm:text-4xl">
                Discover Events
              </h2>
              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                Search and filter events according to your celebration needs.
              </p>
            </div>

            {!loading && (
              <div className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#52384f] shadow-md shadow-rose-100">
                {events.length} event{events.length !== 1 ? "s" : ""} found
              </div>
            )}
          </div>

          {/* Filters */}
          <section className="mt-7 rounded-3xl border border-white bg-white p-4 shadow-xl shadow-rose-100 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
              <label className="flex-1">
                <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                  Search
                </span>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base">
                    🔎
                  </span>
                  <input
                    type="text"
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                    placeholder="Search venues, events or organizers"
                    className="w-full rounded-2xl border border-[#f0dfe8] bg-[#fffafc] py-3 pl-11 pr-4 text-sm text-[#52384f] outline-none transition placeholder:text-slate-400 focus:border-[#bf5b88] focus:ring-4 focus:ring-rose-100"
                  />
                </div>
              </label>

              <label className="flex-1">
                <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                  City
                </span>
                <input
                  type="text"
                  name="city"
                  value={filters.city}
                  onChange={handleFilterChange}
                  placeholder="e.g. Mumbai"
                  className="w-full rounded-2xl border border-[#f0dfe8] bg-[#fffafc] px-4 py-3 text-sm text-[#52384f] outline-none transition placeholder:text-slate-400 focus:border-[#bf5b88] focus:ring-4 focus:ring-rose-100"
                />
              </label>

              <label className="flex-1">
                <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                  State
                </span>
                <input
                  type="text"
                  name="state"
                  value={filters.state}
                  onChange={handleFilterChange}
                  placeholder="e.g. Maharashtra"
                  className="w-full rounded-2xl border border-[#f0dfe8] bg-[#fffafc] px-4 py-3 text-sm text-[#52384f] outline-none transition placeholder:text-slate-400 focus:border-[#bf5b88] focus:ring-4 focus:ring-rose-100"
                />
              </label>

              <label className="flex-1">
                <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#aa7d92]">
                  Event type
                </span>
                <input
                  type="text"
                  name="eventType"
                  value={filters.eventType}
                  onChange={handleFilterChange}
                  placeholder="Wedding, birthday..."
                  className="w-full rounded-2xl border border-[#f0dfe8] bg-[#fffafc] px-4 py-3 text-sm text-[#52384f] outline-none transition placeholder:text-slate-400 focus:border-[#bf5b88] focus:ring-4 focus:ring-rose-100"
                />
              </label>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-2xl bg-[#fff1f4] px-5 py-3 text-sm font-extrabold text-[#bf5b88] transition hover:bg-[#fce0e9]"
                >
                  Clear filters
                </button>
              )}
            </div>
          </section>

          {/* Loading skeleton */}
          {loading && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-rose-100"
                >
                  <div className="h-56 animate-pulse bg-[#f3edf5]" />
                  <div className="space-y-3 p-5">
                    <div className="h-6 w-3/4 animate-pulse rounded bg-[#f8e5ee]" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-[#fff0d5]" />
                    <div className="h-4 animate-pulse rounded bg-[#edf8ef]" />
                    <div className="h-10 animate-pulse rounded-xl bg-[#fce6f0]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div className="mt-8 rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-lg shadow-rose-100">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl">
                !
              </div>
              <h3 className="mt-4 text-xl font-black text-[#3d2b3d]">
                Unable to load events
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
                {error}
              </p>
              <button
                type="button"
                onClick={fetchEvents}
                className="mt-5 rounded-xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#a84571]"
              >
                Try again
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && events.length === 0 && (
            <div className="mt-8 rounded-3xl border border-[#f4e8ef] bg-white px-6 py-14 text-center shadow-lg shadow-rose-100">
              <div className="mx-auto flex h-20 w-20 items-center justify-center 	rounded-3xl bg-[#fff1f4] text-4xl">
                🎈
              </div>
              <h3 className="mt-5 text-2xl font-black text-[#3d2b3d]">
                No events found yet
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                No active events are currently available. Once organizers add
                events, they will appear here automatically.
              </p>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 rounded-xl bg-[#bf5b88] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#a84571]"
                >
                  Show all events
                </button>
              )}
            </div>
          )}

          {/* Event cards */}
          {!loading && !error && events.length > 0 && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onToggleSave={toggleSave}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default UserDashboard;