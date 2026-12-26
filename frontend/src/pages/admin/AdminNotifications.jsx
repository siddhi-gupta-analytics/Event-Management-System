import { useEffect, useState } from "react";
import axios from "axios";
import AdminNavbar from "../../components/admin/AdminNavbar";

const API_URL = "http://localhost:5000/api";

function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setNotifications(response.data.notifications || []);
      } else {
        setError(response.data.message || "Unable to load notifications");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load notifications. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/notifications/${notificationId}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchNotifications();
    } catch (error) {
      // Silently ignore
    }
  };

  const markAllRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/notifications/read-all`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchNotifications();
    } catch (error) {
      alert("Unable to mark all as read");
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <AdminNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <AdminNavbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#3d2b3d]">Notifications</h1>
            <p className="mt-2 text-slate-600">
              {unreadCount > 0
                ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
                : "You're all caught up"}
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="rounded-xl bg-[#bf5b88] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#a84571]"
            >
              Mark all as read
            </button>
          )}
        </div>

        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-3">
          {notifications.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-lg shadow-rose-50">
              No notifications yet
            </p>
          ) : (
            notifications.map((notification) => (
              <article
                key={notification.id}
                onClick={() => !notification.isRead && markAsRead(notification.id)}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 shadow-sm transition ${
                  notification.isRead
                    ? "border-[#f2d9e6] bg-white opacity-60"
                    : "border-[#f0b8cf] bg-[#fff5f9]"
                }`}
              >
                {!notification.isRead && (
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#bf5b88]" />
                )}
                <div className="flex-1">
                  <p className="font-extrabold text-[#3d2b3d]">
                    {notification.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {notification.message}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminNotifications;