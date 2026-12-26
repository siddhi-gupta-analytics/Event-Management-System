package com.example.eventmanagementmobile.ui.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.bumptech.glide.Glide
import com.example.eventmanagementmobile.utils.toDeviceImageUrl
import com.example.eventmanagementmobile.data.model.CartItem
import com.example.eventmanagementmobile.databinding.ItemCartBinding
import java.text.NumberFormat
import java.util.Locale

class CartAdapter(
    private var items: List<CartItem>,
    private val onRemoveClick: (CartItem) -> Unit,
    private val onItemClick: (CartItem) -> Unit
) : RecyclerView.Adapter<CartAdapter.CartViewHolder>() {

    inner class CartViewHolder(
        private val binding: ItemCartBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: CartItem) {
            binding.tvEventName.text = item.eventName ?: "Event"
            binding.tvEventType.text = item.eventType ?: "Event"

            val location = listOfNotNull(item.city, item.state)
                .filter { it.isNotBlank() }
                .joinToString(", ")

            binding.tvLocation.text = if (location.isNotEmpty()) {
                "📍 $location"
            } else {
                "📍 Location not available"
            }

            binding.tvBudget.text =
                "${formatAmount(item.minBudget)} – ${formatAmount(item.maxBudget)}"

            val imageUrl = item.images.firstOrNull()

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
                onItemClick(item)
            }

            binding.btnRemove.setOnClickListener {
                onRemoveClick(item)
            }
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): CartViewHolder {
        val binding = ItemCartBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return CartViewHolder(binding)
    }

    override fun onBindViewHolder(holder: CartViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    fun updateItems(newItems: List<CartItem>) {
        items = newItems
        notifyDataSetChanged()
    }

    private fun formatAmount(amount: Double?): String {
        if (amount == null) return "Not specified"
        val formatter = NumberFormat.getNumberInstance(Locale("en", "IN"))
        return "₹${formatter.format(amount)}"
    }
}