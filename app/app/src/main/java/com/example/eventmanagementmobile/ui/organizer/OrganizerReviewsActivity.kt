package com.example.eventmanagementmobile.ui.organizer

import android.os.Bundle
import android.view.View
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.databinding.ActivityOrganizerReviewsBinding
import com.example.eventmanagementmobile.utils.SessionHelper
import com.example.eventmanagementmobile.utils.errorMessage
import kotlinx.coroutines.launch

class OrganizerReviewsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityOrganizerReviewsBinding
    private lateinit var reviewAdapter: OrganizerReviewAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityOrganizerReviewsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnBack.setOnClickListener { finish() }

        reviewAdapter = OrganizerReviewAdapter(emptyList())
        binding.rvReviews.layoutManager = LinearLayoutManager(this)
        binding.rvReviews.adapter = reviewAdapter

        fetchReviews()
    }

    private fun fetchReviews() {
        val token = SessionHelper.bearer(this)
        if (token == null) {
            SessionHelper.sessionExpired(this)
            return
        }

        binding.progressBar.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getOrganizerReviews(token)
                val body = response.body()

                if (response.code() == 401 || response.code() == 403) {
                    SessionHelper.sessionExpired(this@OrganizerReviewsActivity)
                    return@launch
                }

                if (response.isSuccessful && body?.success == true) {
                    val average = body.organizerRating?.average ?: 0.0
                    val total = body.organizerRating?.total ?: body.reviews.size

                    binding.tvAverage.text = String.format("%.1f", average)
                    binding.tvAverageStars.text =
                        OrganizerReviewAdapter.stars(Math.round(average).toInt())
                    binding.tvTotal.text = "$total review${if (total == 1) "" else "s"}"

                    reviewAdapter.updateReviews(body.reviews)
                    binding.tvEmpty.visibility =
                        if (body.reviews.isEmpty()) View.VISIBLE else View.GONE
                    binding.rvReviews.visibility =
                        if (body.reviews.isEmpty()) View.GONE else View.VISIBLE
                } else {
                    binding.tvEmpty.text = response.errorMessage("Unable to load reviews")
                    binding.tvEmpty.visibility = View.VISIBLE
                }
            } catch (error: Exception) {
                binding.tvEmpty.text = "Connection error. Please make sure the backend is running."
                binding.tvEmpty.visibility = View.VISIBLE
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }
}
