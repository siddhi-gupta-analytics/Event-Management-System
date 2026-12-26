import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

const API_URL = "http://localhost:5000/api";

function AdminNavbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const unread = response.data.notifications.filter(
          (n) => !n.isRead
        ).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      // Silently ignore — not critical
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-[#f2d9e6] bg-white/85 backdrop-blur-lg shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-[#ffd9e8] via-[#e8dcff] to-[#fff0bc] text-lg shadow-sm">
              ✦
            </div>
            <div>
              <p className="text-lg font-black tracking-tight text-[#3d2b3d]">
                Event<span className="text-[#bf5b88]">oria</span>
              </p>
              <p className="text-[8px] font-bold tracking-[0.17em] text-[#aa7d92]">
                ADMIN
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-6">
            <Link
              to="/admin"
              className={`text-sm font-bold transition hover:text-[#bf5b88] ${
                isActive("/admin") ? "text-[#bf5b88]" : "text-slate-600"
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/admin/users"
              className={`text-sm font-bold transition hover:text-[#bf5b88] ${
                isActive("/admin/users") ? "text-[#bf5b88]" : "text-slate-600"
              }`}
            >
              Users
            </Link>
            <Link
              to="/admin/organizers"
              className={`text-sm font-bold transition hover:text-[#bf5b88] ${
                isActive("/admin/organizers") ? "text-[#bf5b88]" : "text-slate-600"
              }`}
            >
              Organizers
            </Link>
            <Link
              to="/admin/bookings"
              className={`text-sm font-bold transition hover:text-[#bf5b88] ${
                isActive("/admin/bookings") ? "text-[#bf5b88]" : "text-slate-600"
              }`}
            >
              Bookings
            </Link>
            <Link
              to="/admin/reviews"
              className={`text-sm font-bold transition hover:text-[#bf5b88] ${
                isActive("/admin/reviews") ? "text-[#bf5b88]" : "text-slate-600"
              }`}
            >
              Reviews
            </Link>

            <Link
  to="/admin/event-types"
  className={`text-sm font-bold transition hover:text-[#bf5b88] ${
    isActive("/admin/event-types") ? "text-[#bf5b88]" : "text-slate-600"
  }`}
>
  Event Types
</Link>

            {/* Notification bell */}
            <Link to="/admin/notifications" className="relative">
              <span className="text-xl">🔔</span>
              {unreadCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#bf5b88] text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>

            {/* Divider */}
            <div className="h-8 w-px bg-[#f2d9e6]" />

            {/* Admin profile pill */}
            <Link
              to="/admin/profile"
              className="flex items-center gap-2 rounded-full bg-[#fff0f6] py-1.5 pl-1.5 pr-4 transition hover:bg-[#fce0e9]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#bf5b88] text-xs font-black text-white">
                {(user?.name || "A").charAt(0).toUpperCase()}
              </span>
              <span className="text-sm font-extrabold text-[#3d2b3d]">
                {user?.name || "Admin"}
              </span>
            </Link>

              
            <button
              onClick={handleLogout}
              className="rounded-xl bg-[#fff1f4] px-3 py-2 text-xs font-bold text-[#bf5b88] transition hover:bg-[#fce0e9]"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default AdminNavbar;