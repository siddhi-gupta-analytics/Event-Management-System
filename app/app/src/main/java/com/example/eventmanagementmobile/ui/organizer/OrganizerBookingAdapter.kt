package com.example.eventmanagementmobile.ui.organizer

import android.graphics.Color
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.example.eventmanagementmobile.data.model.OrganizerBooking
import com.example.eventmanagementmobile.databinding.ItemOrganizerBookingBinding

class OrganizerBookingAdapter(
    private var bookings: List<OrganizerBooking>,
    private val onAccept: (OrganizerBooking) -> Unit,
    private val onReject: (OrganizerBooking) -> Unit,
    private val onApproveCancel: (OrganizerBooking) -> Unit,
    private val onDeclineCancel: (OrganizerBooking) -> Unit,
    private val onVerifyPayment: (OrganizerBooking, String) -> Unit
) : RecyclerView.Adapter<OrganizerBookingAdapter.BookingViewHolder>() {

    inner class BookingViewHolder(
        private val binding: ItemOrganizerBookingBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(booking: OrganizerBooking) {
            val status = booking.bookingStatus ?: "pending"

            binding.tvEventName.text =
                booking.event?.eventName ?: booking.eventType ?: "Event"

            binding.tvUser.text = booking.user?.name ?: "User"
            binding.tvContact.text = listOfNotNull(booking.user?.email, booking.user?.phone)
                .filter { it.isNotBlank() }
                .joinToString(" • ")

            binding.tvDateTime.text =
                "📅 ${booking.eventDate?.take(10) ?: "-"} • ${booking.eventTime ?: "-"}"

            val budgetText = booking.budget?.let { "₹${String.format("%,.0f", it)}" } ?: "-"
            binding.tvPeopleBudget.text =
                "👥 ${booking.totalPeople ?: "-"} guests • Budget $budgetText"

            if (booking.description.isNullOrBlank()) {
                binding.tvDescription.visibility = View.GONE
            } else {
                binding.tvDescription.visibility = View.VISIBLE
                binding.tvDescription.text = booking.description
            }

            if (booking.organizerReply.isNullOrBlank()) {
                binding.tvOrganizerReply.visibility = View.GONE
            } else {
                binding.tvOrganizerReply.visibility = View.VISIBLE
                binding.tvOrganizerReply.text = "Your reply: ${booking.organizerReply}"
            }

            applyStatusStyle(status)

            // ---- Cancellation request ----
            if (status == "cancellation_requested") {
                binding.cancellationBox.visibility = View.VISIBLE
                binding.tvCancellationReason.text =
                    if (booking.cancellationReason.isNullOrBlank()) "No reason given"
                    else "Reason: ${booking.cancellationReason}"
            } else {
                binding.cancellationBox.visibility = View.GONE
            }
            binding.btnApproveCancel.setOnClickListener { onApproveCancel(booking) }
            binding.btnDeclineCancel.setOnClickListener { onDeclineCancel(booking) }

            // ---- Payment ----
            val paymentStatus = booking.paymentStatus ?: "pending"
            val method = booking.paymentMethod?.replaceFirstChar { it.uppercase() }
            binding.tvPayment.text = buildString {
                append("Payment: ")
                append(
                    when (paymentStatus) {
                        "submitted" -> "Waiting for your verification"
                        "paid" -> "Paid ✅"
                        "rejected" -> "Rejected ❌"
                        else -> "Not paid yet"
                    }
                )
                if (!method.isNullOrBlank() && paymentStatus != "pending") append(" ($method)")
            }

            if (!booking.paymentReference.isNullOrBlank() && paymentStatus != "pending") {
                binding.tvPaymentRef.visibility = View.VISIBLE
                binding.tvPaymentRef.text = "Transaction ID: ${booking.paymentReference}"
            } else {
                binding.tvPaymentRef.visibility = View.GONE
            }

            val canVerify = paymentStatus == "submitted" && status != "cancelled"
            binding.verifyButtons.visibility = if (canVerify) View.VISIBLE else View.GONE
            binding.btnMarkPaid.setOnClickListener { onVerifyPayment(booking, "paid") }
            binding.btnRejectPayment.setOnClickListener { onVerifyPayment(booking, "rejected") }

            // Payment box sirf tab dikhao jab accepted/completed ho ya payment aa chuka ho
            binding.paymentBox.visibility =
                if (status == "accepted" || status == "completed" ||
                    status == "cancellation_requested" || paymentStatus != "pending"
                ) View.VISIBLE else View.GONE

            // ---- Accept / Reject ----
            binding.decisionButtons.visibility =
                if (status == "pending") View.VISIBLE else View.GONE
            binding.btnAccept.setOnClickListener { onAccept(booking) }
            binding.btnReject.setOnClickListener { onReject(booking) }
        }

        private fun applyStatusStyle(status: String) {
            val (textColor, bgColor) = when (status) {
                "accepted" -> "#047857" to "#D1FAE5"
                "completed" -> "#1D4ED8" to "#DBEAFE"
                "rejected" -> "#B91C1C" to "#FEE2E2"
                "cancelled" -> "#6B7280" to "#F3F4F6"
                "cancellation_requested" -> "#946200" to "#FFF3E0"
                else -> "#B45309" to "#FEF3C7"
            }
            binding.tvStatus.text = status.replace("_", " ").replaceFirstChar { it.uppercase() }
            binding.tvStatus.setTextColor(Color.parseColor(textColor))
            binding.tvStatus.setBackgroundColor(Color.parseColor(bgColor))
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): BookingViewHolder {
        val binding = ItemOrganizerBookingBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return BookingViewHolder(binding)
    }

    override fun onBindViewHolder(holder: BookingViewHolder, position: Int) {
        holder.bind(bookings[position])
    }

    override fun getItemCount(): Int = bookings.size

    fun updateBookings(newBookings: List<OrganizerBooking>) {
        bookings = newBookings
        notifyDataSetChanged()
    }
}
