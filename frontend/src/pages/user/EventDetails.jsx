import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";


const API_URL = "http://localhost:5000/api";


function EventDetails() {
  const { id } = useParams();


  const [event, setEvent] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  const [reviews, setReviews] = useState([]);
  const [eventRating, setEventRating] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);


  useEffect(() => {
    fetchEventDetails();
    fetchEventReviews();
  }, [id]);


  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      setError("");


      const response = await axios.get(`${API_URL}/user/events/${id}`);


      const fetchedEvent = response.data.event;


      setEvent(fetchedEvent);
      setSelectedImage(
        fetchedEvent.images && fetchedEvent.images.length > 0
          ? fetchedEvent.images[0]
          : ""
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load event details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };


  const fetchEventReviews = async () => {
    try {
      setReviewsLoading(true);


      const response = await axios.get(
        `${API_URL}/reviews/event/${id}?page=1&limit=10`
      );


      if (response.data.success) {
        setReviews(response.data.reviews || []);
        setEventRating(response.data.eventRating || null);
      }
    } catch (err) {
      // optional: handle error
    } finally {
      setReviewsLoading(false);
    }
  };


  const formatBudget = (amount) => {
    if (amount === undefined || amount === null) {
      return "Not specified";
    }


    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };


  const downloadVCard = (organizer) => {
    const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${organizer.ownerName || organizer.companyName}
ORG:${organizer.companyName}
TEL:${organizer.phone}
EMAIL:${organizer.email}
END:VCARD`;

    const blob = new Blob([vcard], { type: "text/vcard" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${organizer.companyName}.vcf`;
    link.click();
    URL.revokeObjectURL(url);
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf8]">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-10 w-40 rounded bg-[#f8e5ee]" />
            <div className="mt-8 grid gap-8 lg:grid-cols-2">
              <div className="h-96 rounded-3xl bg-[#f3edf5]" />
              <div className="space-y-4">
                <div className="h-10 w-3/4 rounded bg-[#f8e5ee]" />
                <div className="h-5 rounded bg-[#fff0d5]" />
                <div className="h-5 w-5/6 rounded bg-[#edf8ef]" />
              </div>
            </div>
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


  const images =
    event.images && event.images.length > 0
      ? event.images
      : [
          "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80"
        ];


  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <Navbar />


      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/user"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#bf5b88] transition hover:text-[#96345f]"
        >
          ← Back to discover events
        </Link>


        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Event images */}
          <section>
            <div className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-rose-100">
              <img
                src={selectedImage || images[0]}
                alt={event.eventName}
                className="h-96 w-full object-cover"
              />
            </div>


            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {images.slice(0, 4).map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`overflow-hidden rounded-2xl border-2 transition ${
                      selectedImage === image
                        ? "border-[#bf5b88]"
                        : "border-transparent hover:border-[#f3bfd4]"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${event.eventName} ${index + 1}`}
                      className="h-20 w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>


          {/* Event info */}
          <section>
            <div className="rounded-3xl border border-white bg-white p-6 shadow-xl shadow-rose-100 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-[#fff0b8] px-3 py-1.5 text-xs font-extrabold text-[#705813]">
                  {event.eventType || "Event"}
                </span>


                <span className="rounded-full bg-[#e8f8ea] px-3 py-1.5 text-xs font-bold text-[#397349]">
                  Available for booking
                </span>
              </div>


              <h1 className="mt-5 text-4xl font-black leading-tight text-[#3d2b3d]">
                {event.eventName}
              </h1>


              <p className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-500">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fce6f0]">
                  📍
                </span>
                {event.location}
                {event.area ? `, ${event.area}` : ""}
                {event.city ? `, ${event.city}` : ""}
                {event.state ? `, ${event.state}` : ""}
              </p>


              <div className="mt-6 rounded-2xl bg-[#fff7fb] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#aa7d92]">
                  Starting budget
                </p>
                <p className="mt-1 text-2xl font-black text-[#bf5b88]">
                  {formatBudget(event.minBudget)} –{" "}
                  {formatBudget(event.maxBudget)}
                </p>
              </div>


              <div className="mt-6">
                <h2 className="text-lg font-black text-[#3d2b3d]">
                  About this event
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                  {event.description}
                </p>
              </div>


              {event.services && event.services.length > 0 && (
                <div className="mt-6">
                  <h2 className="text-lg font-black text-[#3d2b3d]">
                    What&apos;s included
                  </h2>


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
                {event.organizer?.ownerName && (
                  <p className="mt-1 text-sm text-slate-500">
                    Managed by {event.organizer.ownerName}
                  </p>
                )}
                {event.organizer?.phone && (
                  <button
                    type="button"
                    onClick={() => downloadVCard(event.organizer)}
                    className="mt-3 flex w-fit items-center gap-2 rounded-xl bg-[#e9f8ec] px-4 py-2 text-sm font-extrabold text-[#397349] transition hover:bg-[#d4f0dc]"
                  >
                    📇 Save Contact (vCard)
                  </button>
                )}
              </div>


              <Link
                to={`/user/events/${event.id}/book`}
                className="mt-7 flex w-full items-center justify-center rounded-2xl bg-[#bf5b88] px-5 py-4 text-center font-extrabold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#a84571]"
              >
                Request a Booking
              </Link>
            </div>
          </section>
        </div>


        {event.aboutUs && (
          <section className="mt-8 rounded-3xl border border-[#e8f4eb] bg-white p-6 shadow-lg shadow-emerald-50 sm:p-8">
            <p className="text-xs font-extrabold tracking-[0.16em] text-[#4c9460]">
              ABOUT THE ORGANIZER
            </p>
            <h2 className="mt-2 text-2xl font-black text-[#3d2b3d]">
              A little more about {event.organizer?.companyName || "the team"}
            </h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">
              {event.aboutUs}
            </p>
          </section>
        )}


        {/* Reviews section */}
        <section className="mt-10 rounded-3xl border border-[#f2d9e6] bg-white p-6 shadow-lg shadow-rose-50 sm:p-8">
          <h2 className="text-2xl font-black text-[#3d2b3d]">Guest reviews</h2>


          {reviewsLoading ? (
            <p className="mt-4 text-sm text-slate-500">Loading reviews...</p>
          ) : eventRating ? (
            <div className="mt-4 flex items-center gap-3">
              <span className="flex items-center gap-2 text-3xl font-black text-[#bf5b88]">
                ⭐ {eventRating.average.toFixed(1)}
              </span>
              <span className="text-sm font-bold text-slate-500">
                ({eventRating.total} review{eventRating.total !== 1 ? "s" : ""})
              </span>
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No reviews yet</p>
          )}


          {reviews.length > 0 && (
            <div className="mt-6 space-y-4">
              {reviews.map((r) => (
                <article
                  key={r.id}
                  className="rounded-2xl border border-[#f4e8ef] p-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-black text-[#52384f]">
                      {r.userName}
                    </p>
                    <div className="flex items-center gap-1 text-sm font-extrabold text-[#bf5b88]">
                      ⭐ {r.rating}
                    </div>
                  </div>


                  {r.review && (
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {r.review}
                    </p>
                  )}


                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(r.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric"
                    })}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}


export default EventDetails;