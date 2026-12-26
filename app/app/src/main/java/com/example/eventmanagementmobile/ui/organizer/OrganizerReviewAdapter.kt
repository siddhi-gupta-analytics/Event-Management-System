package com.example.eventmanagementmobile.ui.organizer

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.example.eventmanagementmobile.data.model.OrganizerReview
import com.example.eventmanagementmobile.databinding.ItemOrganizerReviewBinding

class OrganizerReviewAdapter(
    private var reviews: List<OrganizerReview>
) : RecyclerView.Adapter<OrganizerReviewAdapter.ReviewViewHolder>() {

    inner class ReviewViewHolder(
        private val binding: ItemOrganizerReviewBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: OrganizerReview) {
            binding.tvUserName.text = item.userName ?: "Anonymous"
            binding.tvStars.text = stars(item.rating)
            binding.tvEventName.text = item.eventName ?: ""

            if (item.review.isNullOrBlank()) {
                binding.tvReviewText.text = "(No written review)"
            } else {
                binding.tvReviewText.text = item.review
            }

            binding.tvDate.text = item.createdAt?.take(10) ?: ""
            binding.tvEventName.visibility =
                if (item.eventName.isNullOrBlank()) View.GONE else View.VISIBLE
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ReviewViewHolder {
        val binding = ItemOrganizerReviewBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return ReviewViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ReviewViewHolder, position: Int) {
        holder.bind(reviews[position])
    }

    override fun getItemCount(): Int = reviews.size

    fun updateReviews(newReviews: List<OrganizerReview>) {
        reviews = newReviews
        notifyDataSetChanged()
    }

    companion object {
        fun stars(rating: Int): String {
            val filled = rating.coerceIn(0, 5)
            return "★".repeat(filled) + "☆".repeat(5 - filled)
        }
    }
}
