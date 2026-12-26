import { Link } from "react-router-dom";


function OrganizerNavbar() {
  return (
    <nav className="border-b border-[#f2d9e6] bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/organizer" className="text-xl font-black text-[#bf5b88]">
            EventPro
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
              to="/organizer/profile"
              className="text-sm font-bold text-slate-600 transition hover:text-[#bf5b88]"
            >
              Profile
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}


export default OrganizerNavbar;