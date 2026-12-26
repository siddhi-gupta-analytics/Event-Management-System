import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "user"
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // Clear form on mount
  useEffect(() => {
    setFormData({
      email: "",
      password: "",
      role: "user"
    });
    setShowPassword(false);
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    const result = await login(
      formData.email,
      formData.password,
      formData.role
    );

    setLoading(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    setFormData({
      email: "",
      password: "",
      role: "user"
    });
    setShowPassword(false);

    if (result.user.role === "admin") {
      navigate("/admin");
      return;
    }

    if (result.user.role === "organizer") {
      navigate("/organizer");
      return;
    }

    navigate("/user");
  };

  return (
    <main className="min-h-screen bg-[#fff7f6] p-4 sm:p-6 lg:p-8">
      <section className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-rose-200/60 lg:grid-cols-2">
        <div className="relative hidden min-h-full overflow-hidden lg:block">
          <img
            src="https://d2u1z1lopyfwlx.cloudfront.net/thumbnails/e68f262f-a775-5fb4-9187-c2d6f37a0d64/321afa7d-1fed-5168-93e0-6ecb07bd6817.jpg"
            alt="Pastel event decoration"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-linear-to-br from-[#5f294f]/80 via-[#b85c8c]/60 to-[#f6ae76]/45" />

          <div className="relative flex h-full flex-col justify-between p-10 text-white xl:p-14">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/50 bg-white/20 text-2xl backdrop-blur-md">
                ✦
              </div>

              <div>
                <p className="text-lg font-black tracking-wide">Eventoria</p>
                <p className="text-xs tracking-[0.2em] text-rose-100">
                  CELEBRATE BEAUTIFULLY
                </p>
              </div>
            </div>

            <div className="max-w-md">
              <span className="inline-flex rounded-full border border-white/40 bg-white/15 px-4 py-2 text-xs font-bold tracking-widest backdrop-blur-sm">
                YOUR MOMENTS, ELEVATED
              </span>

              <h1 className="mt-6 text-5xl font-black leading-tight xl:text-6xl">
                Every occasion deserves a little magic.
              </h1>

              <p className="mt-5 max-w-sm text-base leading-7 text-rose-50 xl:text-lg">
                Discover beautiful venues, trusted organizers, and unforgettable
                celebrations—all in one place.
              </p>
            </div>

            <div className="flex items-center gap-3 text-sm text-rose-100">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffe78c]" />
              Plan birthdays, weddings, parties and more.
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-center overflow-hidden bg-[#fffdfb] px-5 py-10 sm:px-10 lg:px-14">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#ffd6e7]/55 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#ded4ff]/55 blur-3xl" />
          <div className="absolute bottom-24 right-14 h-20 w-20 rounded-full bg-[#ffe7a8]/55 blur-2xl" />

          <div className="relative w-full max-w-md">
            <div className="mb-9">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fce6f0] text-2xl shadow-sm lg:hidden">
                ✦
              </div>

              <p className="text-xs font-extrabold tracking-[0.2em] text-[#bf5b88]">
                WELCOME BACK
              </p>

              <h2 className="mt-2 text-4xl font-black tracking-tight text-[#3d2b3d]">
                Sign in to{" "}
                <span className="text-[#bf5b88]">Eventoria</span>
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Continue planning the celebrations that matter most to you.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="role"
                  className="mb-2 block text-sm font-bold text-[#52384f]"
                >
                  Continue as
                </label>

                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-[#f2d9e6] bg-[#fff7fb] px-4 py-3.5 text-sm font-semibold text-[#52384f] outline-none transition focus:border-[#d778a2] focus:ring-4 focus:ring-[#fde2ef]"
                >
                  <option value="user">Event User</option>
                  <option value="organizer">Event Organizer</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-[#52384f]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="username"
                  className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-bold text-[#52384f]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-2xl border border-[#ffe2b8] bg-[#fffaf1] px-4 py-3.5 pr-14 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#efa84b] focus:ring-4 focus:ring-[#fff0d5]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((currentValue) => !currentValue)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-lg text-[#a66d42] transition hover:bg-[#fff0d5]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-2xl bg-[#bf5b88] px-5 py-4 font-extrabold text-white shadow-lg shadow-rose-200 transition duration-200 hover:-translate-y-0.5 hover:bg-[#a84571] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing you in..." : "Sign In"}
              </button>

              <div className="flex flex-col items-center gap-2 text-sm font-bold text-[#bf5b88]">
                <Link to="/forgot-password">Forgot password?</Link>
                <Link to="/organizer-status">Organizer? Check approval status</Link>
              </div>
            </form>

            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#f0e6ee]" />
              <span className="text-[11px] font-bold tracking-widest text-slate-400">
                OR
              </span>
              <div className="h-px flex-1 bg-[#f0e6ee]" />
            </div>

            <p className="text-center text-sm text-slate-600">
              New to Eventoria?{" "}
              <Link
                to="/register"
                className="font-extrabold text-[#bf5b88] underline decoration-[#f4bfd4] underline-offset-4 transition hover:text-[#96345f]"
              >
                Create your account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;