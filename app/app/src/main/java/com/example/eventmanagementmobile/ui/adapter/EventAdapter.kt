package com.example.eventmanagementmobile.ui.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.bumptech.glide.Glide
import com.example.eventmanagementmobile.utils.toDeviceImageUrl
import com.example.eventmanagementmobile.R
import com.example.eventmanagementmobile.data.model.Event
import com.example.eventmanagementmobile.databinding.ItemEventBinding
import java.text.NumberFormat
import java.util.Locale

class EventAdapter(
    private var events: List<Event>,
    private val onEventClick: (Event) -> Unit,
    private val onSaveClick: (Event) -> Unit,
    private val onCartClick: (Event) -> Unit
) : RecyclerView.Adapter<EventAdapter.EventViewHolder>() {

    inner class EventViewHolder(
        private val binding: ItemEventBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(event: Event) {
            binding.tvEventName.text = event.eventName
            binding.tvEventType.text = event.eventType ?: "Event"
            binding.tvCompanyName.text =
                event.companyName ?: event.organizer?.companyName ?: "Event Organizer"

            val location = listOfNotNull(event.area, event.city, event.state)
                .filter { it.isNotBlank() }
                .joinToString(", ")

            binding.tvLocation.text = if (location.isNotEmpty()) {
                "📍 $location"
            } else {
                "📍 Location not available"
            }

            binding.tvDescription.text =
                event.description ?: "Celebrate your special moments with us."

            val rating = event.averageRating ?: 0.0
            val totalReviews = event.totalReviews ?: 0

            binding.tvRating.text = if (totalReviews > 0) {
                "⭐ ${String.format(Locale.getDefault(), "%.1f", rating)} ($totalReviews reviews)"
            } else {
                "No reviews yet"
            }

            binding.tvBudget.text =
                "${formatAmount(event.minBudget)} – ${formatAmount(event.maxBudget)}"

            val imageUrl = event.images.firstOrNull()

            if (!imageUrl.isNullOrBlank()) {
                Glide.with(binding.ivEventImage.context)
                    .load(imageUrl.toDeviceImageUrl())
                    .placeholder(android.R.drawable.ic_menu_gallery)
                    .error(android.R.drawable.ic_menu_gallery)
                    .centerCrop()
                    .into(binding.ivEventImage)
            } else {
                binding.ivEventImage.setImageResource(android.R.drawable.ic_menu_gallery)
            }

            binding.root.setOnClickListener {
                onEventClick(event)
            }

            binding.btnViewDetails.setOnClickListener {
                onEventClick(event)
            }

            binding.btnSave.setOnClickListener {
                onSaveClick(event)
            }

            binding.btnCart.setOnClickListener {
                onCartClick(event)
            }
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): EventViewHolder {
        val binding = ItemEventBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return EventViewHolder(binding)
    }

    override fun onBindViewHolder(holder: EventViewHolder, position: Int) {
        holder.bind(events[position])
    }

    override fun getItemCount(): Int = events.size

    fun updateEvents(newEvents: List<Event>) {
        events = newEvents
        notifyDataSetChanged()
    }

    private fun formatAmount(amount: Double?): String {
        if (amount == null) return "Not specified"

        val formatter = NumberFormat.getNumberInstance(Locale("en", "IN"))
        return "₹${formatter.format(amount)}"
    }
}