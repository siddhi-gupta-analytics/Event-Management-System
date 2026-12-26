import { useEffect, useState } from "react";
import axios from "axios";
import AdminNavbar from "../../components/admin/AdminNavbar";

const API_URL = "http://localhost:5000/api";

function ManageEventTypes() {
  const [eventTypes, setEventTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newTypeName, setNewTypeName] = useState("");
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchEventTypes();
  }, []);

  const fetchEventTypes = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/admin/event-types`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setEventTypes(response.data.eventTypes || []);
      } else {
        setError(response.data.message || "Unable to load event types");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load event types. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (event) => {
    event.preventDefault();

    if (!newTypeName.trim()) return;

    try {
      setAdding(true);
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API_URL}/admin/event-types`,
        { name: newTypeName.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNewTypeName("");
        fetchEventTypes();
      } else {
        alert(response.data.message || "Unable to add event type");
      }
    } catch (requestError) {
      alert(
        requestError.response?.data?.message || "Unable to add event type"
      );
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? Organizers won't be able to select this type anymore.`)) {
      return;
    }

    try {
      setDeletingId(id);
      const token = localStorage.getItem("token");

      const response = await axios.delete(
        `${API_URL}/admin/event-types/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        fetchEventTypes();
      } else {
        alert(response.data.message || "Unable to delete event type");
      }
    } catch (requestError) {
      alert(
        requestError.response?.data?.message || "Unable to delete event type"
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <AdminNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading event types...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <AdminNavbar />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black text-[#3d2b3d]">Manage Event Types</h1>
        <p className="mt-2 text-slate-600">
          These types appear in the organizer's "Add Event" form
        </p>

        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        <form
          onSubmit={handleAdd}
          className="mt-6 flex gap-3 rounded-3xl border border-[#f2d9e6] bg-white p-4 shadow-lg shadow-rose-50"
        >
          <input
            type="text"
            value={newTypeName}
            onChange={(event) => setNewTypeName(event.target.value)}
            placeholder="e.g. Pool Party"
            className="flex-1 rounded-xl border border-[#f2d9e6] px-4 py-2.5 text-sm outline-none focus:border-[#bf5b88]"
          />
          <button
            type="submit"
            disabled={adding || !newTypeName.trim()}
            className="rounded-xl bg-[#bf5b88] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#a84571] disabled:opacity-50"
          >
            {adding ? "Adding..." : "Add"}
          </button>
        </form>

        <div className="mt-6 space-y-2">
          {eventTypes.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-lg shadow-rose-50">
              No event types yet — add one above
            </p>
          ) : (
            eventTypes.map((type) => (
              <div
                key={type.id}
                className="flex items-center justify-between rounded-2xl border border-[#f2d9e6] bg-white px-5 py-3.5 shadow-sm"
              >
                <span className="font-bold text-[#3d2b3d]">{type.name}</span>

                <button
                  onClick={() => handleDelete(type.id, type.name)}
                  disabled={deletingId === type.id}
                  className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-extrabold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                >
                  {deletingId === type.id ? "Removing..." : "Remove"}
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default ManageEventTypes;