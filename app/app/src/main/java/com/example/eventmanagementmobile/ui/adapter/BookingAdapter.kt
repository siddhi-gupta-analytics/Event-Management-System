package com.example.eventmanagementmobile.ui.adapter

import android.graphics.Color
import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.example.eventmanagementmobile.data.model.Booking
import com.example.eventmanagementmobile.databinding.ItemBookingBinding
import java.text.NumberFormat
import java.util.Locale

class BookingAdapter(
    private var bookings: List<Booking>,
    private val onPayClick: (Booking) -> Unit = {},
    private val onCancelClick: (Booking) -> Unit = {},
    private val onReviewClick: (Booking) -> Unit = {}
) : RecyclerView.Adapter<BookingAdapter.BookingViewHolder>() {

    inner class BookingViewHolder(
        private val binding: ItemBookingBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(booking: Booking) {
            binding.tvEventName.text = booking.eventId?.eventName ?: "Event"
            binding.tvOrganizerName.text =
                booking.organizerId?.companyName ?: "Organizer"

            binding.tvDateTime.text =
                "${booking.eventDate ?: "-"} • ${booking.eventTime ?: "-"}"

            binding.tvPeopleBudget.text =
                "${booking.totalPeople ?: 0} guests • ${formatAmount(booking.budget)}"

            val status = booking.bookingStatus ?: "pending"
            binding.tvStatus.text = status.replace("_", " ")
                .replaceFirstChar { it.uppercase() }

            val (bgColor, textColor) = when (status.lowercase()) {
                "accepted", "confirmed" -> "#E8F8EE" to "#1E7B45"
                "rejected", "cancelled" -> "#FDEAEA" to "#B3261E"
                "completed" -> "#E8F0FE" to "#1A56DB"
                "cancellation_requested" -> "#FFF3E0" to "#946200"
                else -> "#FFF8E1" to "#946200"
            }

            binding.tvStatus.setBackgroundColor(Color.parseColor(bgColor))
            binding.tvStatus.setTextColor(Color.parseColor(textColor))

            binding.tvOrganizerReply.text = booking.organizerReply
            binding.tvOrganizerReply.visibility =
                if (!booking.organizerReply.isNullOrBlank())
                    android.view.View.VISIBLE
                else
                    android.view.View.GONE

            val paymentStatus = booking.paymentStatus ?: "pending"
            binding.tvPaymentStatus.text =
                "Payment: ${paymentStatus.replaceFirstChar { it.uppercase() }}"

            val canPay = (status == "pending" || status == "accepted") &&
                paymentStatus != "paid"

            binding.btnPayNow.visibility =
                if (canPay) android.view.View.VISIBLE else android.view.View.GONE

            binding.btnPayNow.text =
                if (paymentStatus == "submitted") "View Payment" else "Make Payment"

            binding.btnPayNow.setOnClickListener { onPayClick(booking) }

            val canCancel = (status == "pending" || status == "accepted") &&
                paymentStatus != "paid"

            binding.btnCancelBooking.visibility =
                if (canCancel) android.view.View.VISIBLE else android.view.View.GONE

            binding.btnCancelBooking.setOnClickListener { onCancelClick(booking) }

            binding.tvCancellationPending.visibility =
                if (status == "cancellation_requested")
                    android.view.View.VISIBLE
                else
                    android.view.View.GONE

            val canReview = status == "completed" || status == "accepted"

            binding.btnWriteReview.visibility =
                if (canReview) android.view.View.VISIBLE else android.view.View.GONE

            binding.btnWriteReview.setOnClickListener { onReviewClick(booking) }
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): BookingViewHolder {
        val binding = ItemBookingBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return BookingViewHolder(binding)
    }

    override fun onBindViewHolder(holder: BookingViewHolder, position: Int) {
        holder.bind(bookings[position])
    }

    override fun getItemCount(): Int = bookings.size

    fun updateBookings(newBookings: List<Booking>) {
        bookings = newBookings
        notifyDataSetChanged()
    }

    private fun formatAmount(amount: Double?): String {
        if (amount == null) return "Budget N/A"
        val formatter = NumberFormat.getNumberInstance(Locale("en", "IN"))
        return "₹${formatter.format(amount)}"
    }
}