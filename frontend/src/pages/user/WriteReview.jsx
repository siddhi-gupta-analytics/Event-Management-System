import { useParams, useNavigate, useLocation } from "react-router-dom";
import ReviewForm from "./ReviewForm";
import Navbar from "../../components/Navbar";

function WriteReview() {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { organizerId, eventId } = location.state || {};

  const handleSuccess = () => {
    navigate("/user/bookings");
  };

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <ReviewForm
          bookingId={bookingId}
          organizerId={organizerId || ""}
          eventId={eventId || ""}
          onSuccess={handleSuccess}
        />
      </main>
    </div>
  );
}

export default WriteReview;