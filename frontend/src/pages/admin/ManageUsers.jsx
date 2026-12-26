import { useEffect, useState } from "react";
import axios from "axios";
import AdminNavbar from "../../components/admin/AdminNavbar";

const API_URL = "http://localhost:5000/api";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setUsers(response.data.users || []);
      } else {
        setError(response.data.message || "Unable to load users");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load users. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;

    return (
      user.name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.phone?.includes(query) ||
      user.city?.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <AdminNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <AdminNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#3d2b3d]">Manage Users</h1>
            <p className="mt-2 text-slate-600">
              {users.length} registered user{users.length === 1 ? "" : "s"}
            </p>
          </div>

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email, phone, city..."
            className="w-full max-w-xs rounded-xl border border-[#f2d9e6] px-4 py-2.5 text-sm outline-none focus:border-[#bf5b88]"
          />
        </div>

        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        <div className="mt-6 overflow-hidden rounded-3xl border border-[#f2d9e6] bg-white shadow-lg shadow-rose-50">
          {filteredUsers.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No users found
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#fff0f6]">
                <tr>
                  <th className="px-5 py-3 font-extrabold text-[#3d2b3d]">Name</th>
                  <th className="px-5 py-3 font-extrabold text-[#3d2b3d]">Contact</th>
                  <th className="px-5 py-3 font-extrabold text-[#3d2b3d]">Location</th>
                  <th className="px-5 py-3 font-extrabold text-[#3d2b3d]">Bookings</th>
                  <th className="px-5 py-3 font-extrabold text-[#3d2b3d]">Status</th>
                  <th className="px-5 py-3 font-extrabold text-[#3d2b3d]">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-t border-[#f4e8ef]">
                    <td className="px-5 py-4 font-bold text-[#3d2b3d]">
                      {user.name}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <p>{user.email}</p>
                      <p className="text-xs text-slate-400">{user.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {user.city}, {user.state}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {user.bookingCount ?? 0}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                          user.accountStatus === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {user.accountStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

export default ManageUsers;