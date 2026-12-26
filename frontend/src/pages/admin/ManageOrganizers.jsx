import { useEffect, useState } from "react";
import axios from "axios";
import AdminNavbar from "../../components/admin/AdminNavbar";

const API_URL = "http://localhost:5000/api";

function ManageOrganizers() {
  const [organizers, setOrganizers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    fetchOrganizers();
  }, []);

  const fetchOrganizers = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/admin/organizers`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setOrganizers(response.data.organizers || []);
      } else {
        setError(response.data.message || "Unable to load organizers");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load organizers. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (organizerId) => {
    try {
      setActionLoadingId(organizerId);
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/admin/organizers/approve/${organizerId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        fetchOrganizers();
      } else {
        alert(response.data.message || "Unable to approve organizer");
      }
    } catch (requestError) {
      alert(
        requestError.response?.data?.message || "Unable to approve organizer"
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const openRejectBox = (organizerId) => {
    setRejectingId(organizerId);
    setRejectionReason("");
  };

  const cancelReject = () => {
    setRejectingId(null);
    setRejectionReason("");
  };

  const confirmReject = async (organizerId) => {
    if (!rejectionReason.trim()) {
      alert("Please enter a reason for rejection");
      return;
    }

    try {
      setActionLoadingId(organizerId);
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/admin/organizers/reject/${organizerId}`,
        { rejectionReason: rejectionReason.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setRejectingId(null);
        setRejectionReason("");
        fetchOrganizers();
      } else {
        alert(response.data.message || "Unable to reject organizer");
      }
    } catch (requestError) {
      alert(
        requestError.response?.data?.message || "Unable to reject organizer"
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredOrganizers = organizers.filter(
    (organizer) => organizer.accountStatus === activeTab
  );

  const counts = {
    pending: organizers.filter((o) => o.accountStatus === "pending").length,
    approved: organizers.filter((o) => o.accountStatus === "approved").length,
    rejected: organizers.filter((o) => o.accountStatus === "rejected").length
  };

  const statusStyles = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-600"
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <AdminNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading organizers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <AdminNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black text-[#3d2b3d]">Manage Organizers</h1>
        <p className="mt-2 text-slate-600">
          Review and manage organizer accounts on the platform
        </p>

        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="mt-6 flex gap-2 border-b border-[#f2d9e6]">
          {["pending", "approved", "rejected"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-bold capitalize transition ${
                activeTab === tab
                  ? "border-b-2 border-[#bf5b88] text-[#bf5b88]"
                  : "text-slate-500 hover:text-[#bf5b88]"
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          ))}
        </div>

        {/* List */}
        <div className="mt-6 space-y-4">
          {filteredOrganizers.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-lg shadow-rose-50">
              No {activeTab} organizers
            </p>
          ) : (
            filteredOrganizers.map((organizer) => (
              <article
                key={organizer.id}
                className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-black text-[#3d2b3d]">
                        {organizer.companyName}
                      </h3>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                          statusStyles[organizer.accountStatus]
                        }`}
                      >
                        {organizer.accountStatus}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      Owner: {organizer.ownerName}
                    </p>

                    <div className="mt-3 grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
                      <p>📧 {organizer.email}</p>
                      <p>📱 {organizer.phone}</p>
                      <p>📍 {organizer.city}, {organizer.state}</p>
                      <p>
                        🗓 Joined:{" "}
                        {new Date(organizer.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {organizer.accountStatus === "rejected" &&
                      organizer.rejectionReason && (
                        <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-600">
                          Reason: {organizer.rejectionReason}
                        </p>
                      )}
                  </div>

                  {organizer.accountStatus === "pending" && (
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleApprove(organizer.id)}
                        disabled={actionLoadingId === organizer.id}
                        className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-600 disabled:opacity-50"
                      >
                        {actionLoadingId === organizer.id
                          ? "Processing..."
                          : "Approve"}
                      </button>
                      <button
                        onClick={() => openRejectBox(organizer.id)}
                        disabled={actionLoadingId === organizer.id}
                        className="rounded-xl bg-red-50 px-5 py-2.5 text-sm font-extrabold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                {rejectingId === organizer.id && (
                  <div className="mt-4 rounded-2xl bg-[#fff8fa] p-4">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Rejection reason
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(event) =>
                        setRejectionReason(event.target.value)
                      }
                      rows={2}
                      placeholder="Explain why this organizer is being rejected..."
                      className="mt-2 w-full rounded-xl border border-[#f2d9e6] p-3 text-sm outline-none focus:border-[#bf5b88]"
                    />
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => confirmReject(organizer.id)}
                        disabled={actionLoadingId === organizer.id}
                        className="rounded-xl bg-red-500 px-5 py-2 text-sm font-extrabold text-white transition hover:bg-red-600 disabled:opacity-50"
                      >
                        Confirm Reject
                      </button>
                      <button
                        onClick={cancelReject}
                        className="rounded-xl border border-[#f2d9e6] bg-white px-5 py-2 text-sm font-extrabold text-slate-600 transition hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default ManageOrganizers;