package com.example.eventmanagementmobile.ui.user

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.PaymentRequest
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityPaymentBinding
import kotlinx.coroutines.launch
import java.text.NumberFormat
import java.util.Locale

class PaymentActivity : AppCompatActivity() {

    private lateinit var binding: ActivityPaymentBinding
    private lateinit var sharedPrefManager: SharedPrefManager
    private var bookingId: String = ""
    private var paymentStatus: String = "pending"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityPaymentBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        bookingId = intent.getStringExtra(EXTRA_BOOKING_ID).orEmpty()
        val eventName = intent.getStringExtra(EXTRA_EVENT_NAME) ?: "Event"
        val organizerName = intent.getStringExtra(EXTRA_ORGANIZER_NAME) ?: "Event Organizer"
        val amount = intent.getDoubleExtra(EXTRA_AMOUNT, 0.0)
        val existingMethod = intent.getStringExtra(EXTRA_PAYMENT_METHOD)
        val existingReference = intent.getStringExtra(EXTRA_PAYMENT_REFERENCE)
        paymentStatus = intent.getStringExtra(EXTRA_PAYMENT_STATUS) ?: "pending"

        if (bookingId.isBlank()) {
            Toast.makeText(this, "Booking not found.", Toast.LENGTH_LONG).show()
            finish()
            return
        }

        binding.btnBack.setOnClickListener { finish() }

        binding.tvEventName.text = eventName
        binding.tvOrganizerName.text = organizerName
        binding.tvAmount.text = formatAmount(amount)

        if (existingMethod == "upi") {
            binding.rbUpi.isChecked = true
            binding.tilUpiReference.visibility = View.VISIBLE
        } else {
            binding.rbCash.isChecked = true
        }

        if (!existingReference.isNullOrBlank()) {
            binding.etUpiReference.setText(existingReference)
        }

        binding.rgPaymentMethod.setOnCheckedChangeListener { _, checkedId ->
            binding.tilUpiReference.visibility =
                if (checkedId == binding.rbUpi.id) View.VISIBLE else View.GONE
        }

        if (paymentStatus == "paid") {
            binding.btnSubmitPayment.isEnabled = false
            binding.btnSubmitPayment.text = "Payment Already Verified"
        } else {
            binding.btnSubmitPayment.text = "Submit Payment Details"
        }

        binding.btnSubmitPayment.setOnClickListener { submitPayment() }
    }

    private fun submitPayment() {
        if (paymentStatus == "paid") return

        val method = if (binding.rbUpi.isChecked) "upi" else "cash"
        val reference = binding.etUpiReference.text?.toString()?.trim().orEmpty()

        if (method == "upi" && reference.isEmpty()) {
            binding.etUpiReference.error = "Enter your UPI reference number"
            return
        }

        val token = sharedPrefManager.getToken()
        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            return
        }

        binding.progressBar.visibility = View.VISIBLE
        binding.btnSubmitPayment.isEnabled = false

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.submitPayment(
                    "Bearer $token",
                    bookingId,
                    PaymentRequest(paymentMethod = method, paymentReference = reference)
                )

                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    Toast.makeText(
                        this@PaymentActivity,
                        body.message ?: "Payment details submitted successfully",
                        Toast.LENGTH_LONG
                    ).show()
                    setResult(RESULT_OK)
                    finish()
                } else {
                    Toast.makeText(
                        this@PaymentActivity,
                        body?.message ?: response.errorMessage("Unable to submit payment details"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@PaymentActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.progressBar.visibility = View.GONE
                binding.btnSubmitPayment.isEnabled = paymentStatus != "paid"
            }
        }
    }

    private fun formatAmount(amount: Double): String {
        val formatter = NumberFormat.getNumberInstance(Locale("en", "IN"))
        return "₹${formatter.format(amount)}"
    }

    companion object {
        const val EXTRA_BOOKING_ID = "extra_booking_id"
        const val EXTRA_EVENT_NAME = "extra_event_name"
        const val EXTRA_ORGANIZER_NAME = "extra_organizer_name"
        const val EXTRA_AMOUNT = "extra_amount"
        const val EXTRA_PAYMENT_METHOD = "extra_payment_method"
        const val EXTRA_PAYMENT_REFERENCE = "extra_payment_reference"
        const val EXTRA_PAYMENT_STATUS = "extra_payment_status"
    }
}
