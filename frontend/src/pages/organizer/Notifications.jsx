import { useEffect, useState } from "react";
import axios from "axios";
import OrganizerNavbar from "../../components/organizer/OrganizerNavbar";

const API_URL = "http://localhost:5000/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/organizer/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        setNotifications(response.data.notifications || []);
      }
    } catch (err) {
      console.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notifId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/organizer/notifications/${notifId}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      fetchNotifications();
    } catch (err) {
      console.error("Failed to mark as read");
    }
  };

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <OrganizerNavbar />
      
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black text-[#3d2b3d]">Notifications</h1>
        
        {loading ? (
          <p className="mt-4 text-slate-500">Loading...</p>
        ) : notifications.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-12 text-center">
            <p className="text-slate-500">No notifications yet</p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`rounded-2xl border p-4 ${
                  notif.isRead
                    ? "border-[#f2d9e6] bg-white"
                    : "border-[#bf5b88] bg-[#fff0f6]"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-[#3d2b3d]">{notif.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{notif.message}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      {new Date(notif.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </p>
                  </div>
                  
                  {!notif.isRead && (
                    <button
                      onClick={() => markAsRead(notif.id)}
                      className="rounded-xl bg-[#bf5b88] px-3 py-1 text-xs font-bold text-white"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Notifications;