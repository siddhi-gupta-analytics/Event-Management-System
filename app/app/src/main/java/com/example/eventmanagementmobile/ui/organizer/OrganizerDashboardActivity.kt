package com.example.eventmanagementmobile.ui.organizer

import android.content.Intent
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.databinding.ActivityOrganizerDashboardBinding
import com.example.eventmanagementmobile.databinding.ItemPendingRequestBinding
import com.example.eventmanagementmobile.ui.user.NotificationsActivity
import com.example.eventmanagementmobile.utils.SessionHelper
import kotlinx.coroutines.launch

class OrganizerDashboardActivity : AppCompatActivity() {

    private lateinit var binding: ActivityOrganizerDashboardBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityOrganizerDashboardBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.tvLogout.setOnClickListener { SessionHelper.logout(this) }

        binding.tvNotifications.setOnClickListener {
            startActivity(Intent(this, NotificationsActivity::class.java))
        }
        binding.btnAddEvent.setOnClickListener {
            startActivity(Intent(this, AddEventActivity::class.java))
        }
        binding.btnMyEvents.setOnClickListener {
            startActivity(Intent(this, OrganizerEventsActivity::class.java))
        }
        binding.btnBookings.setOnClickListener {
            startActivity(Intent(this, OrganizerBookingsActivity::class.java))
        }
        binding.btnReviews.setOnClickListener {
            startActivity(Intent(this, OrganizerReviewsActivity::class.java))
        }
        binding.btnProfile.setOnClickListener {
            startActivity(Intent(this, OrganizerProfileActivity::class.java))
        }
    }

    // Dusri screen se wapas aane par numbers refresh hon
    override fun onResume() {
        super.onResume()
        loadDashboard()
    }

    private fun loadDashboard() {
        val token = SessionHelper.bearer(this)
        if (token == null) {
            SessionHelper.sessionExpired(this)
            return
        }

        binding.progressBar.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val api = ApiClient.apiService

                val profileResponse = api.getOrganizerProfile(token)
                if (profileResponse.code() == 401 || profileResponse.code() == 403) {
                    SessionHelper.sessionExpired(this@OrganizerDashboardActivity)
                    return@launch
                }
                val company = profileResponse.body()?.organizer?.companyName
                binding.tvWelcome.text =
                    if (company.isNullOrBlank()) "Welcome back!" else "Welcome back, $company!"

                val eventsResponse = api.getOrganizerEvents(token)
                binding.tvTotalEvents.text =
                    (eventsResponse.body()?.events?.size ?: 0).toString()

                val bookingsResponse = api.getOrganizerBookings(token)
                val bookings = bookingsResponse.body()?.bookings ?: emptyList()
                val pending = bookings.filter { it.bookingStatus == "pending" }

                binding.tvTotalBookings.text = bookings.size.toString()
                binding.tvPendingCount.text = pending.size.toString()
                binding.tvAcceptedCount.text =
                    bookings.count { it.bookingStatus == "accepted" }.toString()

                // Pending requests ki chhoti list (max 5)
                binding.pendingContainer.removeAllViews()
                pending.take(5).forEach { booking ->
                    val row = ItemPendingRequestBinding.inflate(
                        LayoutInflater.from(this@OrganizerDashboardActivity),
                        binding.pendingContainer,
                        false
                    )
                    row.tvTitle.text = booking.event?.eventName ?: booking.eventType ?: "Event"
                    row.tvSub.text =
                        "${booking.user?.name ?: "User"} • ${booking.eventDate?.take(10) ?: "-"}"
                    row.root.setOnClickListener {
                        startActivity(
                            Intent(
                                this@OrganizerDashboardActivity,
                                OrganizerBookingsActivity::class.java
                            )
                        )
                    }
                    binding.pendingContainer.addView(row.root)
                }
                binding.tvNoPending.visibility =
                    if (pending.isEmpty()) View.VISIBLE else View.GONE

                // Unread notifications count (bell ke saath)
                val notifResponse = api.getNotifications(token)
                val unread = notifResponse.body()?.notifications?.count { !it.isRead } ?: 0
                binding.tvNotifications.text = if (unread > 0) "🔔 $unread" else "🔔"
            } catch (error: Exception) {
                Toast.makeText(
                    this@OrganizerDashboardActivity,
                    "Unable to load dashboard. Please make sure the backend is running.",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }
}
