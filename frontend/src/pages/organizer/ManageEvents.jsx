import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import OrganizerNavbar from "../../components/organizer/OrganizerNavbar";


const API_URL = "http://localhost:5000/api";


function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    fetchEvents();
  }, []);


  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");


      const response = await axios.get(`${API_URL}/organizer/events`, {
        headers: { Authorization: `Bearer ${token}` }
      });


      if (response.data.success) {
        setEvents(response.data.events || []);
      }
    } catch (err) {
      setError("Unable to load events");
    } finally {
      setLoading(false);
    }
  };


  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this event?")) return;


    try {
      const token = localStorage.getItem("token");


      await axios.delete(`${API_URL}/organizer/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });


      alert("Event deleted successfully!");
      fetchEvents();
    } catch (err) {
      alert("Failed to delete event");
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <OrganizerNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading events...</p>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <OrganizerNavbar />


      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl bg-[#fff0f6] px-6 py-8 shadow-xl shadow-rose-100 sm:px-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
                Event management
              </p>
              <h1 className="mt-2 text-3xl font-black text-[#3d2b3d]">
                Manage Events
              </h1>
              <p className="mt-3 text-slate-600">
                View, edit, and delete your events
              </p>
            </div>
            <Link
              to="/organizer/events/add"
              className="rounded-2xl bg-[#bf5b88] px-5 py-3 font-extrabold text-white transition hover:bg-[#a84571]"
            >
              + Add Event
            </Link>
          </div>
        </section>


        {error && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}


        {events.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-12 text-center shadow-lg shadow-rose-50">
            <p className="text-2xl font-black text-[#3d2b3d]">No events yet</p>
            <p className="mt-3 text-slate-500">
              Create your first event to start receiving bookings
            </p>
            <Link
              to="/organizer/events/add"
              className="mt-6 inline-flex rounded-2xl bg-[#bf5b88] px-5 py-3 font-extrabold text-white transition hover:bg-[#a84571]"
            >
              Add Event
            </Link>
          </section>
        ) : (
          <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="rounded-3xl border border-[#f2d9e6] bg-white p-5 shadow-lg shadow-rose-50 transition hover:shadow-xl"
              >
                <img
                  src={event.images[0] || "https://via.placeholder.com/400x250"}
                  alt={event.eventName}
                  className="h-40 w-full rounded-2xl object-cover"
                />


                <div className="mt-4">
                  <h3 className="text-lg font-black text-[#3d2b3d]">
                    {event.eventName}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {event.location}, {event.city}
                  </p>


                  <div className="mt-3 flex items-center justify-between">
                    <span className="rounded-full bg-[#e9f8ec] px-3 py-1.5 text-xs font-bold text-[#397349]">
                      {event.isActive ? "Active" : "Inactive"}
                    </span>
                    <p className="text-sm font-bold text-[#bf5b88]">
                      ₹{event.minBudget.toLocaleString()} - ₹{event.maxBudget.toLocaleString()}
                    </p>
                  </div>


                  <div className="mt-4 flex gap-2">
                    <Link
                      to={`/organizer/events/${event.id}/edit`}
                      className="flex-1 rounded-xl border border-[#f2d9e6] bg-white px-3 py-2 text-center text-sm font-bold text-[#bf5b88] transition hover:bg-[#fce6f0]"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(event.id)}
                      className="flex-1 rounded-xl bg-rose-100 px-3 py-2 text-center text-sm font-bold text-rose-700 transition hover:bg-rose-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}


export default ManageEvents;