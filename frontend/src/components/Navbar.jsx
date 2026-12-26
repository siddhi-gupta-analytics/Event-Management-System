import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const displayName =
    user?.name || user?.ownerName || user?.companyName || "Guest";

  const navLinks = [
    { to: "/user", label: "Discover Events" },
    { to: "/user/saved-events", label: "Saved" },
    { to: "/user/cart", label: "Cart" },
    { to: "/user/bookings", label: "My Bookings" },
    { to: "/user/profile", label: "My Profile" }
  ];

  const isActive = (path) => {
    if (path === "/user") {
      return location.pathname === "/user";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-rose-100 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/user" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-[#ffd9e8] via-[#e8dcff] to-[#fff0bc] text-xl shadow-sm">
            ✦
          </div>

          <div>
            <p className="text-lg font-black tracking-tight text-[#3d2b3d]">
              Event<span className="text-[#bf5b88]">oria</span>
            </p>
            <p className="text-[9px] font-bold tracking-[0.17em] text-[#aa7d92]">
              CELEBRATE BEAUTIFULLY
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {navLinks.map((link) => {
            const active = isActive(link.to);

            return (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-xl px-3 py-2 text-sm font-bold transition ${
                  active
                    ? "bg-[#bf5b88] text-white hover:bg-[#a84571]"
                    : "text-slate-600 hover:bg-[#fce6f0] hover:text-[#bf5b88]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
  <NotificationBell />

  <div className="hidden text-right sm:block">
    <p className="max-w-28 truncate text-sm font-bold text-[#52384f]">
      Hi, {displayName}
    </p>
    <p className="text-xs text-slate-400">Event explorer</p>
  </div>

    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fce6f0] font-black text-[#bf5b88]">
    {displayName.charAt(0).toUpperCase()}
  </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl bg-[#fff1f4] px-3 py-2 text-xs font-bold text-[#bf5b88] transition hover:bg-[#fce0e9]"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;