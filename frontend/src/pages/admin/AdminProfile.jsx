import { useAuth } from "../../context/AuthContext";
import AdminNavbar from "../../components/admin/AdminNavbar";

function AdminProfile() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <AdminNavbar />

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black text-[#3d2b3d]">Admin Profile</h1>
        <p className="mt-2 text-slate-600">
          Your administrator account details
        </p>

        <div className="mt-6 rounded-3xl border border-[#f2d9e6] bg-white p-8 shadow-lg shadow-rose-50">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#bf5b88] text-2xl font-black text-white">
              {(user?.name || "A").charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="text-xl font-black text-[#3d2b3d]">
                {user?.name || "Admin"}
              </p>
              <p className="text-sm text-slate-500">{user?.email}</p>
              <span className="mt-1 inline-block rounded-full bg-[#fff0f6] px-3 py-1 text-xs font-extrabold uppercase text-[#bf5b88]">
                Administrator
              </span>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-[#fff8fa] p-5">
            <p className="text-sm font-extrabold text-[#3d2b3d]">
              🔒 About your login
            </p>
            <p className="mt-2 text-sm text-slate-600">
              For security, the admin account is not stored in the database —
              it is a single, protected account configured directly on the
              server.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              To change your admin email, password or name, update the{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs font-mono text-[#bf5b88]">
                ADMIN_EMAIL
              </code>
              ,{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs font-mono text-[#bf5b88]">
                ADMIN_PASSWORD
              </code>{" "}
              and{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs font-mono text-[#bf5b88]">
                ADMIN_NAME
              </code>{" "}
              values in your backend's <code className="rounded bg-white px-1.5 py-0.5 text-xs font-mono text-[#bf5b88]">.env</code> file, then restart
              the server for the changes to take effect.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminProfile;