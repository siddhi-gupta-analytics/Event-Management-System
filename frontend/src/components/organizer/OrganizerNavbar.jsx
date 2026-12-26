import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "../NotificationBell";

function OrganizerNavbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-[#f2d9e6] bg-white/85 backdrop-blur-lg shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/organizer" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-[#ffd9e8] via-[#e8dcff] to-[#fff0bc] text-lg shadow-sm">
              ✦
            </div>
            <div>
              <p className="text-lg font-black tracking-tight text-[#3d2b3d]">
                Event<span className="text-[#bf5b88]">oria</span>
              </p>
              <p className="text-[8px] font-bold tracking-[0.17em] text-[#aa7d92]">
                ORGANIZER
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-6">
            <Link
              to="/organizer"
              className="text-sm font-bold text-slate-600 transition hover:text-[#bf5b88]"
            >
              Dashboard
            </Link>
            <Link
              to="/organizer/events"
              className="text-sm font-bold text-slate-600 transition hover:text-[#bf5b88]"
            >
              Events
            </Link>
            <Link
              to="/organizer/bookings"
              className="text-sm font-bold text-slate-600 transition hover:text-[#bf5b88]"
            >
              Bookings
            </Link>
            <Link
              to="/organizer/reviews"
              className="text-sm font-bold text-slate-600 transition hover:text-[#bf5b88]"
            >
              Reviews
            </Link>
            <Link
              to="/organizer/profile"
              className="text-sm font-bold text-slate-600 transition hover:text-[#bf5b88]"
            >
              Profile
            </Link>

            <NotificationBell />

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

export default OrganizerNavbar;