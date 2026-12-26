package com.example.eventmanagementmobile.ui.user

import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.Booking
import com.example.eventmanagementmobile.data.model.ChangePasswordRequest
import com.example.eventmanagementmobile.data.model.UserProfile
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityUserProfileBinding
import com.example.eventmanagementmobile.databinding.ItemBookingSummaryBinding
import kotlinx.coroutines.launch

class UserProfileActivity : AppCompatActivity() {

    private lateinit var binding: ActivityUserProfileBinding
    private lateinit var sharedPrefManager: SharedPrefManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityUserProfileBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        binding.btnBack.setOnClickListener { finish() }
        binding.btnChangePassword.setOnClickListener { changePassword() }
        binding.tvViewAllBookings.setOnClickListener {
            startActivity(Intent(this, MyBookingsActivity::class.java))
        }

        fetchProfile()
        fetchRecentBookings()
    }

    override fun onResume() {
        super.onResume()
        fetchRecentBookings()
    }

    private fun fetchProfile() {
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            finish()
            return
        }

        binding.progressBar.visibility = View.VISIBLE
        binding.contentContainer.visibility = View.GONE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getProfile("Bearer $token")
                val body = response.body()

                if (response.isSuccessful && body?.success == true && body.user != null) {
                    showProfile(body.user)
                } else {
                    Toast.makeText(
                        this@UserProfileActivity,
                        body?.message ?: response.errorMessage("Unable to load profile"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@UserProfileActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.progressBar.visibility = View.GONE
                binding.contentContainer.visibility = View.VISIBLE
            }
        }
    }

    private fun showProfile(user: UserProfile) {
        binding.tvName.text = "Name: ${user.name ?: "-"}"
        binding.tvEmail.text = "Email: ${user.email ?: "-"}"
        binding.tvPhone.text = "Phone: ${user.phone ?: "-"}"
        binding.tvCityState.text = "City, State: ${user.city ?: "-"}, ${user.state ?: "-"}"
    }

    private fun fetchRecentBookings() {
        val token = sharedPrefManager.getToken() ?: return

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getMyBookings("Bearer $token")
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    showRecentBookings(body.bookings.take(3))
                }
            } catch (error: Exception) {
                // Silently ignore — booking history is a secondary section on this screen.
            }
        }
    }

    private fun showRecentBookings(bookings: List<Booking>) {
        binding.bookingHistoryContainer.removeAllViews()

        if (bookings.isEmpty()) {
            binding.tvNoBookings.visibility = View.VISIBLE
            return
        }

        binding.tvNoBookings.visibility = View.GONE

        val inflater = LayoutInflater.from(this)

        bookings.forEach { booking ->
            val rowBinding = ItemBookingSummaryBinding.inflate(
                inflater,
                binding.bookingHistoryContainer,
                false
            )

            rowBinding.tvEventName.text = booking.eventId?.eventName ?: "Event"
            rowBinding.tvDate.text = booking.eventDate ?: "-"

            val status = booking.bookingStatus ?: "pending"
            rowBinding.tvStatus.text = status.replace("_", " ")
                .replaceFirstChar { it.uppercase() }

            val (bgColor, textColor) = when (status.lowercase()) {
                "accepted", "confirmed" -> "#E8F8EE" to "#1E7B45"
                "rejected", "cancelled" -> "#FDEAEA" to "#B3261E"
                "completed" -> "#E8F0FE" to "#1A56DB"
                "cancellation_requested" -> "#FFF3E0" to "#946200"
                else -> "#FFF8E1" to "#946200"
            }

            rowBinding.tvStatus.setBackgroundColor(Color.parseColor(bgColor))
            rowBinding.tvStatus.setTextColor(Color.parseColor(textColor))

            binding.bookingHistoryContainer.addView(rowBinding.root)
        }
    }

    private fun changePassword() {
        val current = binding.etCurrentPassword.text?.toString()?.trim().orEmpty()
        val newPass = binding.etNewPassword.text?.toString()?.trim().orEmpty()
        val confirm = binding.etConfirmPassword.text?.toString()?.trim().orEmpty()

        if (current.isEmpty()) { binding.etCurrentPassword.error = "Required"; return }
        if (newPass.length < 6) { binding.etNewPassword.error = "Min 6 characters"; return }
        if (newPass != confirm) { binding.etConfirmPassword.error = "Passwords do not match"; return }

        val token = sharedPrefManager.getToken() ?: return

        binding.btnChangePassword.isEnabled = false
        binding.btnChangePassword.text = "Changing..."

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.changePassword(
                    token = "Bearer $token",
                    request = ChangePasswordRequest(current, newPass, confirm)
                )

                val body = response.body()

                val message = if (response.isSuccessful && body?.success == true) {
                    body.message ?: "Password changed successfully"
                } else {
                    body?.message ?: response.errorMessage("Unable to change password")
                }

                Toast.makeText(this@UserProfileActivity, message, Toast.LENGTH_LONG).show()

                if (response.isSuccessful && body?.success == true) {
                    binding.etCurrentPassword.text?.clear()
                    binding.etNewPassword.text?.clear()
                    binding.etConfirmPassword.text?.clear()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@UserProfileActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.btnChangePassword.isEnabled = true
                binding.btnChangePassword.text = "Change Password"
            }
        }
    }
}
