package com.example.eventmanagementmobile.ui.user

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.AppNotification
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityNotificationsBinding
import com.example.eventmanagementmobile.ui.adapter.NotificationAdapter
import kotlinx.coroutines.launch

class NotificationsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityNotificationsBinding
    private lateinit var notificationAdapter: NotificationAdapter
    private lateinit var sharedPrefManager: SharedPrefManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityNotificationsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        binding.btnBack.setOnClickListener { finish() }
        binding.btnMarkAllRead.setOnClickListener { markAllAsRead() }

        setupRecyclerView()
        fetchNotifications()
    }

    private fun setupRecyclerView() {
        notificationAdapter = NotificationAdapter(
            notifications = emptyList(),
            onItemClick = { notification ->
                if (!notification.isRead) {
                    markAsRead(notification)
                }
            }
        )

        binding.rvNotifications.apply {
            layoutManager = LinearLayoutManager(this@NotificationsActivity)
            adapter = notificationAdapter
        }
    }

    private fun fetchNotifications() {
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
                val response = ApiClient.apiService.getNotifications("Bearer $token")
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    showNotifications(body.notifications)
                } else {
                    showNotifications(emptyList())
                    binding.tvEmpty.text = body?.message ?: response.errorMessage("Unable to load notifications.")
                    binding.tvEmpty.visibility = View.VISIBLE
                }
            } catch (error: Exception) {
                showNotifications(emptyList())
                binding.tvEmpty.text = "Connection error. Please make sure the backend is running."
                binding.tvEmpty.visibility = View.VISIBLE
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun showNotifications(notifications: List<AppNotification>) {
        notificationAdapter.updateNotifications(notifications)
        binding.tvEmpty.visibility = if (notifications.isEmpty()) View.VISIBLE else View.GONE
        binding.rvNotifications.visibility = if (notifications.isEmpty()) View.GONE else View.VISIBLE

        if (notifications.isEmpty() && binding.tvEmpty.text.isBlank()) {
            binding.tvEmpty.text = "No notifications yet"
        }
    }

    private fun markAsRead(notification: AppNotification) {
        val token = sharedPrefManager.getToken() ?: return

        lifecycleScope.launch {
            try {
                ApiClient.apiService.markNotificationRead("Bearer $token", notification.id)
                fetchNotifications()
            } catch (error: Exception) {
                // Silently ignore — not critical if this fails
            }
        }
    }

    private fun markAllAsRead() {
        val token = sharedPrefManager.getToken() ?: return

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.markAllNotificationsRead("Bearer $token")

                if (response.isSuccessful) {
                    Toast.makeText(this@NotificationsActivity, "All marked as read", Toast.LENGTH_SHORT).show()
                    fetchNotifications()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@NotificationsActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }
}