import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import OrganizerNavbar from "../../components/organizer/OrganizerNavbar";

const API_URL = "http://localhost:5000/api";

function AddEvent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    eventName: "",
    eventType: "",
    description: "",
    images: [""],
    location: "",
    area: "",
    city: "",
    state: "",
    contactNumber: "",
    aboutUs: "",
    services: [""],
    minBudget: "",
    maxBudget: ""
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [error, setError] = useState("");
  const [eventTypes, setEventTypes] = useState([]);
  const [uploadingIndex, setUploadingIndex] = useState(null);

  // Fetch available event types
  useEffect(() => {
    const fetchEventTypes = async () => {
      try {
        const response = await axios.get(`${API_URL}/organizer/event-types`);
        if (response.data.success) {
          setEventTypes(response.data.eventTypes || []);
        }
      } catch (err) {
        // Silently ignore — form will just show an empty dropdown
      }
    };

    fetchEventTypes();
  }, []);

  // Fetch event data if editing
  useEffect(() => {
    if (isEditMode) {
      fetchEventData();
    }
  }, [id]);

  const fetchEventData = async () => {
    try {
      setFetchLoading(true);
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/organizer/events/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        const event = response.data.event;
        setFormData({
          eventName: event.eventName || "",
          eventType: event.eventType || "",
          description: event.description || "",
          images: event.images?.length > 0 ? event.images : [""],
          location: event.location || "",
          area: event.area || "",
          city: event.city || "",
          state: event.state || "",
          contactNumber: event.contactNumber || "",
          aboutUs: event.aboutUs || "",
          services: event.services?.length > 0 ? event.services : [""],
          minBudget: event.minBudget || "",
          maxBudget: event.maxBudget || ""
        });
      }
    } catch (err) {
      setError("Failed to load event data");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (field, index, value) => {
    const newArray = [...formData[field]];
    newArray[index] = value;
    setFormData((prev) => ({ ...prev, [field]: newArray }));
  };


    const handleImageUpload = async (index, file) => {
    if (!file) return;

    try {
      setUploadingIndex(index);
      const token = localStorage.getItem("token");

      const uploadData = new FormData();
      uploadData.append("image", file);

      const response = await axios.post(
        `${API_URL}/organizer/events/upload-image`,
        uploadData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      if (response.data.success) {
        handleArrayChange("images", index, response.data.imageUrl);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to upload image");
    } finally {
      setUploadingIndex(null);
    }
  };
  const addArrayField = (field) => {
    setFormData((prev) => ({ ...prev, [field]: [...prev[field], ""] }));
  };

  const removeArrayField = (field, index) => {
    const newArray = formData[field].filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, [field]: newArray }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const payload = {
        ...formData,
        images: formData.images.filter((img) => img.trim() !== ""),
        services: formData.services.filter((srv) => srv.trim() !== ""),
        minBudget: Number(formData.minBudget),
        maxBudget: Number(formData.maxBudget)
      };

      let response;

      if (isEditMode) {
        response = await axios.put(
          `${API_URL}/organizer/events/${id}`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
      } else {
        response = await axios.post(
          `${API_URL}/organizer/events`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
      }

      if (response.data.success) {
        alert(isEditMode ? "Event updated successfully!" : "Event created successfully!");
        navigate("/organizer/events");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save event");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="min-h-screen bg-[#fffaf8] flex items-center justify-center">
        <p className="text-lg font-medium text-[#52384f]">Loading event data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <OrganizerNavbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl bg-[#fff0f6] px-6 py-8 shadow-xl shadow-rose-100 sm:px-10">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#bf5b88]">
            {isEditMode ? "Edit existing event" : "Create new event"}
          </p>
          <h1 className="mt-2 text-3xl font-black text-[#3d2b3d]">
            {isEditMode ? "Edit Event" : "Add Event"}
          </h1>
          <p className="mt-3 text-slate-600">
            {isEditMode
              ? "Update the event details below"
              : "Fill in all the details to create a new event"}
          </p>
        </section>

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* Basic Info */}
          <section className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
            <h2 className="text-xl font-black text-[#3d2b3d]">Basic Information</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  Event Name *
                </label>
                <input
                  type="text"
                  name="eventName"
                  value={formData.eventName}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  Event Type *
                </label>
                <select
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                >
                  <option value="">Select event type</option>
                  {eventTypes.map((type) => (
                    <option key={type.id} value={type.name}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-bold text-[#52384f]">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="4"
                className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
              />
            </div>
          </section>

           {/* Images */}
          <section className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
            <h2 className="text-xl font-black text-[#3d2b3d]">Images (1-6 photos)</h2>
            <div className="mt-4 space-y-3">
              {formData.images.map((img, idx) => (
                <div key={idx} className="flex items-center gap-3 rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] p-3">
                  {img ? (
                    <img
                      src={img}
                      alt={`Event ${idx + 1}`}
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#f2e5ee] text-xs text-slate-400">
                      No image
                    </div>
                  )}

                  <label className="flex-1 cursor-pointer">
                    <span className="inline-block rounded-xl bg-white border border-[#e7e0f6] px-4 py-2 text-sm font-bold text-[#bf5b88] hover:bg-[#fce6f0]">
                      {uploadingIndex === idx
                        ? "Uploading..."
                        : img
                        ? "Change photo"
                        : "Choose photo from device"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={(e) => handleImageUpload(idx, e.target.files[0])}
                      disabled={uploadingIndex === idx}
                      className="hidden"
                    />
                  </label>

                  {formData.images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayField("images", idx)}
                      className="rounded-xl bg-rose-100 px-3 py-2 text-sm font-bold text-rose-700 hover:bg-rose-200"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              {formData.images.length < 6 && (
                <button
                  type="button"
                  onClick={() => addArrayField("images")}
                  className="rounded-2xl border border-[#f2d9e6] bg-white px-4 py-3 font-bold text-[#bf5b88] hover:bg-[#fce6f0]"
                >
                  + Add another photo slot
                </button>
              )}
            </div>
          </section>

          {/* Location */}
          <section className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
            <h2 className="text-xl font-black text-[#3d2b3d]">Location</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="Venue name"
                  className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  Area *
                </label>
                <input
                  type="text"
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  required
                  placeholder="Area/Locality"
                  className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  State *
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                />
              </div>
            </div>
          </section>

          {/* Contact & About */}
          <section className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
            <h2 className="text-xl font-black text-[#3d2b3d]">Contact & About</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  Contact Number *
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  required
                  placeholder="10 digit mobile number"
                  className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-bold text-[#52384f]">
                About Us *
              </label>
              <textarea
                name="aboutUs"
                value={formData.aboutUs}
                onChange={handleChange}
                required
                rows="4"
                className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
              />
            </div>
          </section>

          {/* Services */}
          <section className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
            <h2 className="text-xl font-black text-[#3d2b3d]">Services Included</h2>
            <div className="mt-4 space-y-3">
              {formData.services.map((srv, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={srv}
                    onChange={(e) => handleArrayChange("services", idx, e.target.value)}
                    placeholder="e.g. Catering, Decoration, Photography"
                    className="flex-1 rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                  />
                  {formData.services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayField("services", idx)}
                      className="rounded-2xl bg-rose-100 px-4 py-3 font-bold text-rose-700 hover:bg-rose-200"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayField("services")}
                className="rounded-2xl border border-[#f2d9e6] bg-white px-4 py-3 font-bold text-[#bf5b88] hover:bg-[#fce6f0]"
              >
                + Add Service
              </button>
            </div>
          </section>

          {/* Budget */}
          <section className="rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
            <h2 className="text-xl font-black text-[#3d2b3d]">Budget Range</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  Minimum Budget (₹) *
                </label>
                <input
                  type="number"
                  name="minBudget"
                  value={formData.minBudget}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#52384f]">
                  Maximum Budget (₹) *
                </label>
                <input
                  type="number"
                  name="maxBudget"
                  value={formData.maxBudget}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-2xl border border-[#e7e0f6] bg-[#faf8ff] px-4 py-3 text-[#3d2b3d] outline-none focus:border-[#ae91df] focus:ring-4 focus:ring-[#ede5ff]"
                />
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#bf5b88] px-6 py-4 font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571] disabled:opacity-60"
          >
            {loading
              ? (isEditMode ? "Updating Event..." : "Creating Event...")
              : (isEditMode ? "Update Event" : "Create Event")}
          </button>
        </form>
      </main>
    </div>
  );
}

export default AddEvent;