package com.example.eventmanagementmobile.ui.organizer

import android.graphics.Color
import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.bumptech.glide.Glide
import com.example.eventmanagementmobile.data.model.OrganizerEvent
import com.example.eventmanagementmobile.databinding.ItemOrganizerEventBinding
import com.example.eventmanagementmobile.utils.toDeviceImageUrl

class OrganizerEventAdapter(
    private var events: List<OrganizerEvent>,
    private val onEditClick: (OrganizerEvent) -> Unit,
    private val onDeleteClick: (OrganizerEvent) -> Unit
) : RecyclerView.Adapter<OrganizerEventAdapter.EventViewHolder>() {

    inner class EventViewHolder(
        private val binding: ItemOrganizerEventBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(event: OrganizerEvent) {
            binding.tvEventName.text = event.eventName
            binding.tvType.text = event.eventType ?: ""

            binding.tvLocation.text = listOfNotNull(
                event.location, event.area, event.city, event.state
            ).filter { it.isNotBlank() }.joinToString(", ")

            binding.tvBudget.text =
                "Budget: ${formatAmount(event.minBudget)} – ${formatAmount(event.maxBudget)}"
            binding.tvBookings.text = "Bookings: ${event.bookingCount ?: 0}"

            if (event.isActive) {
                binding.tvStatus.text = "Active"
                binding.tvStatus.setTextColor(Color.parseColor("#047857"))
                binding.tvStatus.setBackgroundColor(Color.parseColor("#D1FAE5"))
            } else {
                binding.tvStatus.text = "Inactive"
                binding.tvStatus.setTextColor(Color.parseColor("#6B7280"))
                binding.tvStatus.setBackgroundColor(Color.parseColor("#F3F4F6"))
            }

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

            binding.btnEdit.setOnClickListener { onEditClick(event) }
            binding.btnDelete.setOnClickListener { onDeleteClick(event) }
        }

        private fun formatAmount(value: Double?): String {
            if (value == null) return "₹0"
            return "₹${String.format("%,.0f", value)}"
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): EventViewHolder {
        val binding = ItemOrganizerEventBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return EventViewHolder(binding)
    }

    override fun onBindViewHolder(holder: EventViewHolder, position: Int) {
        holder.bind(events[position])
    }

    override fun getItemCount(): Int = events.size

    fun updateEvents(newEvents: List<OrganizerEvent>) {
        events = newEvents
        notifyDataSetChanged()
    }
}
