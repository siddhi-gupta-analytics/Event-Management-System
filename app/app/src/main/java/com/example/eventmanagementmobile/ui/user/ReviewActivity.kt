package com.example.eventmanagementmobile.ui.user

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.ReviewRequest
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityReviewBinding
import kotlinx.coroutines.launch

class ReviewActivity : AppCompatActivity() {

    private lateinit var binding: ActivityReviewBinding
    private lateinit var sharedPrefManager: SharedPrefManager

    private var bookingId: String = ""
    private var organizerId: String = ""
    private var eventId: String = ""

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityReviewBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        bookingId = intent.getStringExtra(EXTRA_BOOKING_ID).orEmpty()
        organizerId = intent.getStringExtra(EXTRA_ORGANIZER_ID).orEmpty()
        eventId = intent.getStringExtra(EXTRA_EVENT_ID).orEmpty()

        val eventName = intent.getStringExtra(EXTRA_EVENT_NAME) ?: "Event"
        val organizerName = intent.getStringExtra(EXTRA_ORGANIZER_NAME) ?: "Event Organizer"

        if (bookingId.isBlank() || organizerId.isBlank() || eventId.isBlank()) {
            Toast.makeText(this, "Missing booking details. Please try again.", Toast.LENGTH_LONG).show()
            finish()
            return
        }

        binding.btnBack.setOnClickListener { finish() }
        binding.tvEventName.text = eventName
        binding.tvOrganizerName.text = organizerName

        binding.btnSubmitReview.setOnClickListener { submitReview() }

        checkExistingReview()
    }

    private fun checkExistingReview() {
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            finish()
            return
        }

        binding.progressBar.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.checkReview("Bearer $token", bookingId)
                val body = response.body()

                if (response.isSuccessful && body?.success == true && body.hasReviewed) {
                    binding.cardReviewForm.visibility = View.GONE
                    binding.tvAlreadyReviewed.visibility = View.VISIBLE

                    body.review?.rating?.let {
                        binding.ratingBar.rating = it.toFloat()
                    }
                }
            } catch (error: Exception) {
                // If the check fails, just let the user try to submit normally.
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun submitReview() {
        val rating = binding.ratingBar.rating.toInt()

        if (rating < 1) {
            Toast.makeText(this, "Please select a star rating", Toast.LENGTH_SHORT).show()
            return
        }

        val reviewText = binding.etReviewText.text?.toString()?.trim().orEmpty()
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            return
        }

        binding.btnSubmitReview.isEnabled = false
        binding.btnSubmitReview.text = "Submitting..."

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.submitReview(
                    "Bearer $token",
                    ReviewRequest(
                        organizerId = organizerId,
                        eventId = eventId,
                        bookingId = bookingId,
                        rating = rating,
                        review = reviewText
                    )
                )

                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    Toast.makeText(
                        this@ReviewActivity,
                        body.message ?: "Review submitted successfully",
                        Toast.LENGTH_LONG
                    ).show()
                    setResult(RESULT_OK)
                    finish()
                } else {
                    Toast.makeText(
                        this@ReviewActivity,
                        body?.message ?: response.errorMessage("Unable to submit review"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@ReviewActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.btnSubmitReview.isEnabled = true
                binding.btnSubmitReview.text = "Submit Review"
            }
        }
    }

    companion object {
        const val EXTRA_BOOKING_ID = "extra_booking_id"
        const val EXTRA_ORGANIZER_ID = "extra_organizer_id"
        const val EXTRA_EVENT_ID = "extra_event_id"
        const val EXTRA_EVENT_NAME = "extra_event_name"
        const val EXTRA_ORGANIZER_NAME = "extra_organizer_name"
    }
}
