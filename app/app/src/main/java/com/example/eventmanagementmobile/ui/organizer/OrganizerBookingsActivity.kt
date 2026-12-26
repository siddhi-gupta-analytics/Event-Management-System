package com.example.eventmanagementmobile.ui.organizer

import android.os.Bundle
import android.view.View
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.EditText
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.OrganizerBooking
import com.example.eventmanagementmobile.data.model.OrganizerReplyRequest
import com.example.eventmanagementmobile.data.model.SimpleResponse
import com.example.eventmanagementmobile.data.model.VerifyPaymentRequest
import com.example.eventmanagementmobile.databinding.ActivityOrganizerBookingsBinding
import com.example.eventmanagementmobile.utils.SessionHelper
import com.example.eventmanagementmobile.utils.errorMessage
import kotlinx.coroutines.launch
import retrofit2.Response

class OrganizerBookingsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityOrganizerBookingsBinding
    private lateinit var bookingAdapter: OrganizerBookingAdapter

    private var allBookings: List<OrganizerBooking> = emptyList()

    // (spinner me dikhne wala naam, backend ka status; null = sab)
    private val filters = listOf(
        "All" to null,
        "Pending" to "pending",
        "Accepted" to "accepted",
        "Cancel requests" to "cancellation_requested",
        "Rejected" to "rejected",
        "Cancelled" to "cancelled",
        "Completed" to "completed"
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityOrganizerBookingsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnBack.setOnClickListener { finish() }

        bookingAdapter = OrganizerBookingAdapter(
            bookings = emptyList(),
            onAccept = { booking -> acceptBooking(booking) },
            onReject = { booking -> rejectBooking(booking) },
            onApproveCancel = { booking -> approveCancellation(booking) },
            onDeclineCancel = { booking -> declineCancellation(booking) },
            onVerifyPayment = { booking, status -> verifyPayment(booking, status) }
        )
        binding.rvBookings.layoutManager = LinearLayoutManager(this)
        binding.rvBookings.adapter = bookingAdapter

        binding.spFilter.adapter = ArrayAdapter(
            this,
            android.R.layout.simple_spinner_dropdown_item,
            filters.map { it.first }
        )
        binding.spFilter.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(
                parent: AdapterView<*>?, view: View?, position: Int, id: Long
            ) {
                applyFilter()
            }

            override fun onNothingSelected(parent: AdapterView<*>?) {}
        }

        fetchBookings()
    }

    // ---------------- Load ----------------
    private fun fetchBookings() {
        val token = SessionHelper.bearer(this)
        if (token == null) {
            SessionHelper.sessionExpired(this)
            return
        }

        binding.progressBar.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getOrganizerBookings(token)
                val body = response.body()

                if (response.code() == 401 || response.code() == 403) {
                    SessionHelper.sessionExpired(this@OrganizerBookingsActivity)
                    return@launch
                }

                if (response.isSuccessful && body?.success == true) {
                    allBookings = body.bookings
                    applyFilter()
                } else {
                    allBookings = emptyList()
                    applyFilter()
                    binding.tvEmpty.text = response.errorMessage("Unable to load bookings")
                    binding.tvEmpty.visibility = View.VISIBLE
                }
            } catch (error: Exception) {
                allBookings = emptyList()
                applyFilter()
                binding.tvEmpty.text = "Connection error. Please make sure the backend is running."
                binding.tvEmpty.visibility = View.VISIBLE
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun applyFilter() {
        val wanted = filters[binding.spFilter.selectedItemPosition.coerceAtLeast(0)].second
        val list = if (wanted == null) allBookings
        else allBookings.filter { it.bookingStatus == wanted }

        bookingAdapter.updateBookings(list)
        binding.tvCount.text = "${list.size} booking${if (list.size == 1) "" else "s"}"
        binding.tvEmpty.text = "No bookings found"
        binding.tvEmpty.visibility = if (list.isEmpty()) View.VISIBLE else View.GONE
        binding.rvBookings.visibility = if (list.isEmpty()) View.GONE else View.VISIBLE
    }

    // ---------------- Actions ----------------
    private fun acceptBooking(booking: OrganizerBooking) {
        askText(
            title = "Accept booking",
            hint = "Message for the user (optional)",
            required = false,
            positive = "Accept"
        ) { reply ->
            val message = reply.ifBlank { "Your booking has been accepted!" }
            runAction("Booking accepted!") { token ->
                ApiClient.apiService.acceptBooking(token, booking.id, OrganizerReplyRequest(message))
            }
        }
    }

    private fun rejectBooking(booking: OrganizerBooking) {
        askText(
            title = "Reject booking",
            hint = "Rejection reason (required)",
            required = true,
            positive = "Reject"
        ) { reason ->
            runAction("Booking rejected") { token ->
                ApiClient.apiService.rejectBooking(token, booking.id, OrganizerReplyRequest(reason))
            }
        }
    }

    private fun approveCancellation(booking: OrganizerBooking) {
        AlertDialog.Builder(this)
            .setTitle("Approve cancellation")
            .setMessage("Approve this cancellation request? The booking will be marked as cancelled.")
            .setPositiveButton("Approve") { _, _ ->
                runAction("Cancellation approved. Booking is now cancelled.") { token ->
                    ApiClient.apiService.approveCancellation(token, booking.id)
                }
            }
            .setNegativeButton("Back", null)
            .show()
    }

    private fun declineCancellation(booking: OrganizerBooking) {
        askText(
            title = "Decline cancellation",
            hint = "Note for the user (optional)",
            required = false,
            positive = "Decline"
        ) { note ->
            runAction("Cancellation request declined. Booking is active again.") { token ->
                ApiClient.apiService.rejectCancellation(token, booking.id, OrganizerReplyRequest(note))
            }
        }
    }

    private fun verifyPayment(booking: OrganizerBooking, status: String) {
        val label = if (status == "paid") "mark this payment as PAID" else "REJECT this payment"
        AlertDialog.Builder(this)
            .setTitle("Verify payment")
            .setMessage("Do you want to $label?")
            .setPositiveButton("Yes") { _, _ ->
                runAction("Payment $status successfully") { token ->
                    ApiClient.apiService.verifyPayment(token, booking.id, VerifyPaymentRequest(status))
                }
            }
            .setNegativeButton("No", null)
            .show()
    }

    // Ek hi jagah se API call + error handling + list refresh
    private fun runAction(
        successMessage: String,
        call: suspend (String) -> Response<SimpleResponse>
    ) {
        val token = SessionHelper.bearer(this)
        if (token == null) {
            SessionHelper.sessionExpired(this)
            return
        }

        binding.progressBar.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val response = call(token)

                if (response.isSuccessful && response.body()?.success == true) {
                    Toast.makeText(
                        this@OrganizerBookingsActivity, successMessage, Toast.LENGTH_SHORT
                    ).show()
                } else {
                    Toast.makeText(
                        this@OrganizerBookingsActivity,
                        response.errorMessage(response.body()?.message ?: "Action failed"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@OrganizerBookingsActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.progressBar.visibility = View.GONE
                fetchBookings()
            }
        }
    }

    // Text input wala dialog (reply / reason)
    private fun askText(
        title: String,
        hint: String,
        required: Boolean,
        positive: String,
        onResult: (String) -> Unit
    ) {
        val input = EditText(this).apply {
            this.hint = hint
            setPadding(48, 32, 48, 32)
        }

        val dialog = AlertDialog.Builder(this)
            .setTitle(title)
            .setView(input)
            .setPositiveButton(positive, null)
            .setNegativeButton("Cancel", null)
            .create()

        dialog.setOnShowListener {
            dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                val text = input.text.toString().trim()
                if (required && text.isEmpty()) {
                    input.error = "Required"
                } else {
                    dialog.dismiss()
                    onResult(text)
                }
            }
        }
        dialog.show()
    }
}
