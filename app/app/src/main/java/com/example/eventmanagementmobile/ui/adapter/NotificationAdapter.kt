package com.example.eventmanagementmobile.ui.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.example.eventmanagementmobile.data.model.AppNotification
import com.example.eventmanagementmobile.databinding.ItemNotificationBinding

class NotificationAdapter(
    private var notifications: List<AppNotification>,
    private val onItemClick: (AppNotification) -> Unit
) : RecyclerView.Adapter<NotificationAdapter.NotificationViewHolder>() {

    inner class NotificationViewHolder(
        private val binding: ItemNotificationBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: AppNotification) {
            binding.tvTitle.text = item.title
            binding.tvMessage.text = item.message
            binding.tvTime.text = item.createdAt?.take(10) ?: ""

            binding.unreadDot.visibility =
                if (!item.isRead) android.view.View.VISIBLE else android.view.View.GONE

            binding.root.alpha = if (item.isRead) 0.6f else 1f

            binding.root.setOnClickListener {
                onItemClick(item)
            }
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): NotificationViewHolder {
        val binding = ItemNotificationBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return NotificationViewHolder(binding)
    }

    override fun onBindViewHolder(holder: NotificationViewHolder, position: Int) {
        holder.bind(notifications[position])
    }

    override fun getItemCount(): Int = notifications.size

    fun updateNotifications(newItems: List<AppNotification>) {
        notifications = newItems
        notifyDataSetChanged()
    }
}