import { Link } from "react-router-dom";


function EventCard({ event, onToggleSave, onAddToCart }) {
  const imageUrl =
    event.images && event.images.length > 0
      ? event.images[0]
      : "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=80";


  const formatBudget = (amount) => {
    if (amount === undefined || amount === null) {
      return "Not specified";
    }


    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };


 const renderStars = (rating, totalReviews) => {
  if (!totalReviews || totalReviews === 0) {
    return (
      <span className="text-xs text-slate-400">No reviews yet</span>
    );
  }


  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const stars = [];


  for (let i = 0; i < fullStars; i++) {
    stars.push("⭐");
  }


  if (hasHalfStar) {
    stars.push("½");
  }


  const emptyStars = 5 - stars.length;
  for (let i = 0; i < emptyStars; i++) {
    stars.push("☆");
  }


  return (
    <div className="flex items-center gap-1">
      <span className="text-sm">{stars.join("")}</span>
      <span className="text-xs font-bold text-slate-500">
        ({rating.toFixed(1)})
      </span>
      <span className="text-xs text-slate-400">
        ({totalReviews})
      </span>
    </div>
  );
};


  const handleSave = (e) => {
    e.preventDefault();
    if (onToggleSave) {
      onToggleSave(event.id);
    }
  };


  const handleAddToCart = (e) => {
    e.preventDefault();
    if (onAddToCart) {
      onAddToCart(event.id);
    }
  };


  return (
    <article className="group overflow-hidden rounded-3xl border border-white bg-white shadow-lg shadow-rose-100/50 transition duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-pink-100">
      <div className="relative h-56 overflow-hidden">
        <img
          src={imageUrl}
          alt={event.eventName}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />


        <div className="absolute inset-0 bg-linear-to-t from-[#3d2b3d]/55 via-transparent to-transparent" />


        <span className="absolute left-4 top-4 rounded-full bg-[#fff3b8] px-3 py-1.5 text-xs font-extrabold text-[#755d14] shadow-sm">
          {event.eventType || "Event"}
        </span>


        <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#52384f] backdrop-blur-sm">
          {event.companyName || "Event Organizer"}
        </span>


        {/* Save & Cart buttons */}
        <div className="absolute right-4 top-4 flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="rounded-full bg-white/90 p-2 text-sm text-red-600 shadow-sm backdrop-blur-sm transition hover:bg-red-600 hover:text-white"
            title="Save to favorites"
          >
            ❤️
          </button>


          <button
            type="button"
            onClick={handleAddToCart}
            className="rounded-full bg-white/90 p-2 text-sm text-blue-600 shadow-sm backdrop-blur-sm transition hover:bg-blue-600 hover:text-white"
            title="Add to cart"
          >
            🛒
          </button>
        </div>
      </div>


      <div className="p-5">
        <h3 className="truncate text-xl font-black text-[#3d2b3d]">
          {event.eventName}
        </h3>


        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e9f8ec] text-sm">
            📍
          </span>
          <span className="truncate">
            {event.area ? `${event.area}, ` : ""}
            {event.city || "Location not available"}
          </span>
        </p>


        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
          {event.description || "Celebrate your special moments with us."}
        </p>


        {/* Rating Stars */}
        <div className="mt-3">
          {renderStars(event.averageRating || 0, event.totalReviews || 0)}
        </div>


        <div className="mt-5 flex items-center justify-between border-t border-[#f4e8ef] pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Budget range
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#bf5b88]">
              {formatBudget(event.minBudget)} – {formatBudget(event.maxBudget)}
            </p>
          </div>


          <Link
            to={`/user/events/${event.id}`}
            className="rounded-xl bg-[#fce6f0] px-4 py-2.5 text-sm font-extrabold text-[#a84571] transition hover:bg-[#bf5b88] hover:text-white"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}


export default EventCard;