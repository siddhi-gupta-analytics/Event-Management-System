package com.example.eventmanagementmobile.ui.user

import android.app.AlertDialog
import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.Booking
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityMyBookingsBinding
import com.example.eventmanagementmobile.ui.adapter.BookingAdapter
import kotlinx.coroutines.launch

class MyBookingsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMyBookingsBinding
    private lateinit var bookingAdapter: BookingAdapter
    private lateinit var sharedPrefManager: SharedPrefManager

    private val activityResultLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { fetchBookings() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityMyBookingsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        binding.btnBack.setOnClickListener { finish() }

        setupRecyclerView()
        fetchBookings()
    }

    private fun setupRecyclerView() {
        bookingAdapter = BookingAdapter(
            emptyList(),
            onPayClick = { booking -> openPayment(booking) },
            onCancelClick = { booking -> confirmCancelBooking(booking) },
            onReviewClick = { booking -> openReview(booking) }
        )

        binding.rvBookings.apply {
            layoutManager = LinearLayoutManager(this@MyBookingsActivity)
            adapter = bookingAdapter
        }
    }

    private fun openReview(booking: Booking) {
        val organizerId = booking.organizerId?.id
        val eventId = booking.eventId?.id

        if (organizerId.isNullOrBlank() || eventId.isNullOrBlank()) {
            Toast.makeText(this, "Unable to open review for this booking.", Toast.LENGTH_LONG).show()
            return
        }

        val intent = Intent(this, ReviewActivity::class.java).apply {
            putExtra(ReviewActivity.EXTRA_BOOKING_ID, booking.id)
            putExtra(ReviewActivity.EXTRA_ORGANIZER_ID, organizerId)
            putExtra(ReviewActivity.EXTRA_EVENT_ID, eventId)
            putExtra(ReviewActivity.EXTRA_EVENT_NAME, booking.eventId?.eventName ?: "Event")
            putExtra(
                ReviewActivity.EXTRA_ORGANIZER_NAME,
                booking.organizerId?.companyName ?: "Event Organizer"
            )
        }

        activityResultLauncher.launch(intent)
    }

    private fun openPayment(booking: Booking) {
        val amount = booking.finalAmount?.takeIf { it > 0 } ?: booking.budget ?: 0.0

        val intent = Intent(this, PaymentActivity::class.java).apply {
            putExtra(PaymentActivity.EXTRA_BOOKING_ID, booking.id)
            putExtra(PaymentActivity.EXTRA_EVENT_NAME, booking.eventId?.eventName ?: "Event")
            putExtra(
                PaymentActivity.EXTRA_ORGANIZER_NAME,
                booking.organizerId?.companyName ?: "Event Organizer"
            )
            putExtra(PaymentActivity.EXTRA_AMOUNT, amount)
            putExtra(PaymentActivity.EXTRA_PAYMENT_METHOD, booking.paymentMethod)
            putExtra(PaymentActivity.EXTRA_PAYMENT_REFERENCE, booking.paymentReference)
            putExtra(PaymentActivity.EXTRA_PAYMENT_STATUS, booking.paymentStatus)
        }

        activityResultLauncher.launch(intent)
    }

    private fun confirmCancelBooking(booking: Booking) {
        AlertDialog.Builder(this)
            .setTitle("Cancel booking?")
            .setMessage(
                "This will send a cancellation request to the organizer. " +
                    "The booking will only be cancelled once they approve it."
            )
            .setPositiveButton("Send Request") { _, _ -> cancelBooking(booking) }
            .setNegativeButton("Keep Booking", null)
            .show()
    }

    private fun cancelBooking(booking: Booking) {
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            return
        }

        binding.progressBar.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.cancelBooking("Bearer $token", booking.id)
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    Toast.makeText(
                        this@MyBookingsActivity,
                        body.message ?: "Cancellation request sent to the organizer",
                        Toast.LENGTH_LONG
                    ).show()
                    fetchBookings()
                } else {
                    Toast.makeText(
                        this@MyBookingsActivity,
                        body?.message ?: response.errorMessage("Unable to send cancellation request"),
                        Toast.LENGTH_LONG
                    ).show()
                    binding.progressBar.visibility = View.GONE
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@MyBookingsActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun fetchBookings() {
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            finish()
            return
        }

        binding.progressBar.visibility = View.VISIBLE
        binding.tvEmpty.visibility = View.GONE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getMyBookings("Bearer $token")
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    showBookings(body.bookings)
                } else {
                    showBookings(emptyList())
                    binding.tvEmpty.text = body?.message ?: response.errorMessage("Unable to load bookings.")
                    binding.tvEmpty.visibility = View.VISIBLE
                }
            } catch (error: Exception) {
                showBookings(emptyList())
                binding.tvEmpty.text = "Connection error. Please make sure the backend is running."
                binding.tvEmpty.visibility = View.VISIBLE
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun showBookings(bookings: List<Booking>) {
        bookingAdapter.updateBookings(bookings)

        binding.tvBookingCount.text =
            "${bookings.size} booking${if (bookings.size == 1) "" else "s"}"

        binding.tvEmpty.visibility = if (bookings.isEmpty()) View.VISIBLE else View.GONE
        binding.rvBookings.visibility = if (bookings.isEmpty()) View.GONE else View.VISIBLE

        if (bookings.isEmpty() && binding.tvEmpty.text.isBlank()) {
            binding.tvEmpty.text = "No bookings yet"
        }
    }
}