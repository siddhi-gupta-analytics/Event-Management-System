import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";

const API_URL = "http://localhost:5000/api";

function BookingForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    numberOfGuests: "",
    eventDate: "",
    eventTime: "10:00 AM",
    area: "",
    budget: "",
    cateringDetails: "",
    message: ""
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API_URL}/user/events/${id}`);
        setEvent(response.data.event);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            "Unable to load event details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitError("");
    setSuccessMessage("");
    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");

      console.log("TOKEN:", token);
      console.log("TOKEN LENGTH:", token?.length);
      console.log("BOOKING DATA:", {
        eventId: id,
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        eventDate: formData.eventDate,
        eventTime: formData.eventTime,
       eventType: event.eventType || "Other",
        totalPeople: Number(formData.numberOfGuests),
        budget: Number(formData.budget),
        area: formData.area,
        description: `${formData.message} | Catering: ${formData.cateringDetails}`
      });

      await axios.post(
  `${API_URL}/user/bookings`,
  {
    eventId: id,
    name: formData.fullName,
    email: formData.email,
    phone: formData.phone,
    eventDate: formData.eventDate,
    eventTime: formData.eventTime,
    eventType: event.eventType || "Other",
    totalPeople: Number(formData.numberOfGuests),
    budget: Number(formData.budget),
    area: formData.area,
    description: `${formData.message} | Catering: ${formData.cateringDetails}`
  },
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);
      setSuccessMessage(
        "Your booking request has been sent successfully! The organizer will contact you soon."
      );

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        numberOfGuests: "",
        eventDate: "",
        eventTime: "10:00 AM",
        area: "",
        budget: "",
        cateringDetails: "",
        message: ""
      });

      setTimeout(() => {
        navigate(`/user/events/${id}`);
      }, 2500);
    } catch (requestError) {
      setSubmitError(
        requestError.response?.data?.message ||
          "Failed to send booking request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatBudget = (amount) => {
    if (amount === undefined || amount === null) {
      return "Not specified";
    }

    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <Navbar />
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 rounded bg-[#f8e5ee]" />
            <div className="h-64 rounded-3xl bg-[#f3edf5]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <div className="rounded-3xl border border-rose-200 bg-white p-10 shadow-lg shadow-rose-100">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-3xl">
              !
            </div>

            <h1 className="mt-5 text-2xl font-black text-[#3d2b3d]">
              We could not find this event
            </h1>

            <p className="mt-3 text-slate-500">
              {error || "This event may no longer be available."}
            </p>

            <Link
              to="/user"
              className="mt-6 inline-flex rounded-xl bg-[#bf5b88] px-5 py-3 font-bold text-white transition hover:bg-[#a84571]"
            >
              Back to events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to={`/user/events/${event.id}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#bf5b88] transition hover:text-[#96345f]"
        >
          ← Back to event details
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Event summary */}
          <section>
            <div className="rounded-3xl border border-white bg-white p-6 shadow-xl shadow-rose-100 sm:p-8">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#aa7d92]">
                Booking for
              </p>

              <h1 className="mt-3 text-3xl font-black leading-tight text-[#3d2b3d]">
                {event.eventName}
              </h1>

              <p className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-500">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fce6f0]">
                  📍
                </span>
                {event.location}
                {event.area ? `, ${event.area}` : ""}
                {event.city ? `, ${event.city}` : ""}
                {event.state ? `, ${event.state}` : ""}
              </p>

              <div className="mt-6 rounded-2xl bg-[#fff7fb] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                  Budget range
                </p>
                <p className="mt-1 text-2xl font-black text-[#bf5b88]">
                  {formatBudget(event.minBudget)} –{" "}
                  {formatBudget(event.maxBudget)}
                </p>
              </div>

              {event.services && event.services.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Included services
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {event.services.map((service, index) => (
                      <span
                        key={`${service}-${index}`}
                        className="rounded-full bg-[#e9f8ec] px-3 py-2 text-xs font-bold text-[#397349]"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-7 border-t border-[#f4e8ef] pt-6">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Hosted by
                </p>
                <p className="mt-1 text-lg font-black text-[#52384f]">
                  {event.organizer?.companyName || "Event Organizer"}
                </p>
              </div>
            </div>
          </section>

          {/* Booking form */}
          <section>
            <div className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-xl shadow-rose-100 sm:p-8">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
                Your details
              </p>

              <h2 className="mt-2 text-2xl font-black text-[#3d2b3d]">
                Request a booking
              </h2>

              {submitError && (
                <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                  {submitError}
                </div>
              )}

              {successMessage && (
                <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                  {successMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-bold text-[#52384f]"
                  >
                    Full name
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="e.g. Riya Sharma"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    autoComplete="name"
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  />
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
                    autoComplete="email"
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-bold text-[#52384f]"
                  >
                    Phone number
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    autoComplete="tel"
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="numberOfGuests"
                    className="mb-2 block text-sm font-bold text-[#52384f]"
                  >
                    Expected number of guests
                  </label>

                  <input
                    id="numberOfGuests"
                    name="numberOfGuests"
                    type="number"
                    min="1"
                    placeholder="e.g. 150"
                    value={formData.numberOfGuests}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="area"
                    className="mb-2 block text-sm font-bold text-[#52384f]"
                  >
                    Preferred Area
                  </label>

                  <input
                    id="area"
                    name="area"
                    type="text"
                    placeholder="e.g. Koramangala, MG Road"
                    value={formData.area}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="budget"
                    className="mb-2 block text-sm font-bold text-[#52384f]"
                  >
                    Your Budget (₹)
                  </label>

                  <input
                    id="budget"
                    name="budget"
                    type="number"
                    min="0"
                    placeholder="e.g. 50000"
                    value={formData.budget}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eventDate"
                    className="mb-2 block text-sm font-bold text-[#52384f]"
                  >
                    Preferred event date
                  </label>

                  <input
                    id="eventDate"
                    name="eventDate"
                    type="date"
                    value={formData.eventDate}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eventTime"
                    className="mb-2 block text-sm font-bold text-[#52384f]"
                  >
                    Preferred event time
                  </label>

                  <select
                    id="eventTime"
                    name="eventTime"
                    value={formData.eventTime}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="12:00 PM">12:00 PM</option>
                    <option value="01:00 PM">01:00 PM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:00 PM">03:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="05:00 PM">05:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                    <option value="07:00 PM">07:00 PM</option>
                    <option value="08:00 PM">08:00 PM</option>
                    <option value="09:00 PM">09:00 PM</option>
                  </select>
                </div>

                                <div>
                  <label
                    htmlFor="cateringDetails"
                    className="mb-2 block text-sm font-bold text-[#52384f]"
                  >
                    Catering Requirements
                  </label>

                  <select
                    id="cateringDetails"
                    name="cateringDetails"
                    value={formData.cateringDetails}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  >
                    <option value="">No catering needed</option>
                    <option value="Vegetarian only">Vegetarian only</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Vegetarian + Non-Vegetarian">Vegetarian + Non-Vegetarian</option>
                    <option value="Jain food">Jain food</option>
                    <option value="Vegan">Vegan</option>
                    <option value="North Indian cuisine">North Indian cuisine</option>
                    <option value="South Indian cuisine">South Indian cuisine</option>
                    <option value="Multi-cuisine buffet">Multi-cuisine buffet</option>
                    <option value="Live counters">Live counters (chaat, dessert, etc.)</option>
                    <option value="Other">Other (mention in message below)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-bold text-[#52384f]"
                  >
                    Message (optional)
                  </label>

                  <textarea
                    id="message"
                    name="message"
                    rows="4"
                    placeholder="Tell the organizer about your requirements, theme ideas, or any special requests..."
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3.5 text-[#3d2b3d] outline-none transition placeholder:text-slate-400 focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 w-full rounded-2xl bg-[#bf5b88] px-5 py-4 font-extrabold text-white shadow-lg shadow-rose-200 transition duration-200 hover:-translate-y-0.5 hover:bg-[#a84571] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Sending request..." : "Send Booking Request"}
                </button>
              </form>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default BookingForm;