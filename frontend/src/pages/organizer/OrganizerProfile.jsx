import { useEffect, useState } from "react";
import axios from "axios";
import OrganizerNavbar from "../../components/organizer/OrganizerNavbar";


const API_URL = "http://localhost:5000/api";


function OrganizerProfile() {
  const [profile, setProfile] = useState(null);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  useEffect(() => {
    fetchProfile();
  }, []);


  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");


      const response = await axios.get(`${API_URL}/organizer/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });


      if (response.data.success) {
        setProfile(response.data.organizer);
      }
    } catch (err) {
      setError("Unable to load profile");
    } finally {
      setLoading(false);
    }
  };


  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };


  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    setSaving(true);

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/organizer/change-password`,
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setSuccess("Your password has been changed successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to change password. Please check your current password and try again."
      );
    } finally {
      setSaving(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <OrganizerNavbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-lg text-slate-500">Loading profile...</p>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <OrganizerNavbar />


      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl bg-[#fff0f6] px-6 py-8 shadow-xl shadow-rose-100 sm:px-10">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
            Account settings
          </p>
          <h1 className="mt-2 text-3xl font-black text-[#3d2b3d]">
            Organizer Profile
          </h1>
          <p className="mt-3 text-slate-600">
            View your business information and manage your password
          </p>
        </section>


        {error && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}


        {success && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {success}
          </div>
        )}


        <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
          <h2 className="text-2xl font-black text-[#3d2b3d]">
            Business Information
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            To update these details, please contact support.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#52384f]">
                Company Name
              </label>
              <input
                type="text"
                value={profile?.companyName || ""}
                disabled
                className="mt-1 w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#52384f]">
                Owner Name
              </label>
              <input
                type="text"
                value={profile?.ownerName || ""}
                disabled
                className="mt-1 w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#52384f]">
                Email (Cannot be changed)
              </label>
              <input
                type="email"
                value={profile?.email || ""}
                disabled
                className="mt-1 w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#52384f]">
                Phone Number
              </label>
              <input
                type="tel"
                value={profile?.phone || ""}
                disabled
                className="mt-1 w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  City
                </label>
                <input
                  type="text"
                  value={profile?.city || ""}
                  disabled
                  className="mt-1 w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  State
                </label>
                <input
                  type="text"
                  value={profile?.state || ""}
                  disabled
                  className="mt-1 w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-500"
                />
              </div>
            </div>
          </div>
        </section>


        {/* Change password */}
        <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
          <h2 className="text-2xl font-black text-[#3d2b3d]">
            Change password
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Update your password to keep your account secure.
          </p>

          <form onSubmit={handleChangePassword} className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-bold text-[#52384f]">
                Current password
              </label>
              <input
                type="password"
                name="currentPassword"
                placeholder="Enter your current password"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                required
                className="w-full rounded-2xl border border-[#ffe2b8] bg-[#fffaf1] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#efa84b] focus:ring-4 focus:ring-[#fff0d5]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#52384f]">
                New password
              </label>
              <input
                type="password"
                name="newPassword"
                placeholder="Enter new password"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
                className="w-full rounded-2xl border border-[#ffe2b8] bg-[#fffaf1] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#efa84b] focus:ring-4 focus:ring-[#fff0d5]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#52384f]">
                Confirm new password
              </label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Re-enter new password"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
                className="w-full rounded-2xl border border-[#ffe2b8] bg-[#fffaf1] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#efa84b] focus:ring-4 focus:ring-[#fff0d5]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-2xl bg-[#bf5b88] px-6 py-4 font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571] disabled:opacity-60"
            >
              {saving ? "Changing password..." : "Change password"}
            </button>
          </form>
        </section>


        <section className="mt-8 rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
          <h2 className="text-2xl font-black text-[#3d2b3d]">Account Stats</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#fff7fb] p-4">
              <p className="text-xs font-bold uppercase text-[#aa7d92]">
                Total Events
              </p>
              <p className="mt-1 text-2xl font-black text-[#bf5b88]">
                {profile?.totalEvents || 0}
              </p>
            </div>
            <div className="rounded-2xl bg-[#fff7fb] p-4">
              <p className="text-xs font-bold uppercase text-[#aa7d92]">
                Total Bookings
              </p>
              <p className="mt-1 text-2xl font-black text-[#3d2b3d]">
                {profile?.totalBookings || 0}
              </p>
            </div>
            <div className="rounded-2xl bg-[#fff7fb] p-4">
              <p className="text-xs font-bold uppercase text-[#aa7d92]">
                Status
              </p>
              <p className="mt-1 text-sm font-black text-emerald-600">
                {profile?.verificationStatus || "Pending"}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}


export default OrganizerProfile;