package com.example.eventmanagementmobile.ui.organizer

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.ChangePasswordRequest
import com.example.eventmanagementmobile.data.model.OrganizerProfile
import com.example.eventmanagementmobile.databinding.ActivityOrganizerProfileBinding
import com.example.eventmanagementmobile.utils.SessionHelper
import com.example.eventmanagementmobile.utils.errorMessage
import kotlinx.coroutines.launch

// Organizer profile: details sirf dekh sakte hain, sirf password change ho sakta hai
class OrganizerProfileActivity : AppCompatActivity() {

    private lateinit var binding: ActivityOrganizerProfileBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityOrganizerProfileBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnBack.setOnClickListener { finish() }
        binding.btnChangePassword.setOnClickListener { changePassword() }

        fetchProfile()
    }

    private fun fetchProfile() {
        val token = SessionHelper.bearer(this)
        if (token == null) {
            SessionHelper.sessionExpired(this)
            return
        }

        binding.progressBar.visibility = View.VISIBLE
        binding.contentContainer.visibility = View.GONE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getOrganizerProfile(token)
                val organizer = response.body()?.organizer

                if (response.code() == 401 || response.code() == 403) {
                    SessionHelper.sessionExpired(this@OrganizerProfileActivity)
                    return@launch
                }

                if (response.isSuccessful && organizer != null) {
                    showProfile(organizer)
                } else {
                    Toast.makeText(
                        this@OrganizerProfileActivity,
                        response.errorMessage("Unable to load profile"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@OrganizerProfileActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun showProfile(organizer: OrganizerProfile) {
        binding.tvCompany.text = "Company: ${organizer.companyName ?: "-"}"
        binding.tvOwner.text = "Owner: ${organizer.ownerName ?: "-"}"
        binding.tvEmail.text = "Email: ${organizer.email ?: "-"}"
        binding.tvPhone.text = "Phone: ${organizer.phone ?: "-"}"
        binding.tvCityState.text =
            "City, State: ${organizer.city ?: "-"}, ${organizer.state ?: "-"}"
        binding.tvStatus.text = "Account status: Approved ✅"
        binding.tvTotalEvents.text = "Total events: ${organizer.totalEvents ?: 0}"
        binding.tvTotalBookings.text = "Total bookings: ${organizer.totalBookings ?: 0}"
        binding.contentContainer.visibility = View.VISIBLE
    }

    private fun changePassword() {
        val current = binding.etCurrentPassword.text?.toString()?.trim().orEmpty()
        val newPass = binding.etNewPassword.text?.toString()?.trim().orEmpty()
        val confirm = binding.etConfirmPassword.text?.toString()?.trim().orEmpty()

        if (current.isEmpty()) { binding.etCurrentPassword.error = "Required"; return }
        if (newPass.length < 6) { binding.etNewPassword.error = "Min 6 characters"; return }
        if (newPass != confirm) { binding.etConfirmPassword.error = "Passwords do not match"; return }

        val token = SessionHelper.bearer(this)
        if (token == null) {
            SessionHelper.sessionExpired(this)
            return
        }

        binding.btnChangePassword.isEnabled = false
        binding.btnChangePassword.text = "Changing..."

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.organizerChangePassword(
                    token,
                    ChangePasswordRequest(current, newPass, confirm)
                )
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    Toast.makeText(
                        this@OrganizerProfileActivity,
                        body.message ?: "Password changed successfully",
                        Toast.LENGTH_LONG
                    ).show()
                    binding.etCurrentPassword.text?.clear()
                    binding.etNewPassword.text?.clear()
                    binding.etConfirmPassword.text?.clear()
                } else {
                    Toast.makeText(
                        this@OrganizerProfileActivity,
                        response.errorMessage("Unable to change password"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@OrganizerProfileActivity,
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
