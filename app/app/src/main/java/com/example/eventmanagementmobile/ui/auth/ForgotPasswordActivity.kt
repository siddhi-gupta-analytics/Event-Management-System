package com.example.eventmanagementmobile.ui.auth

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.R
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.ForgotPasswordRequest
import com.example.eventmanagementmobile.data.model.ResetPasswordRequest
import com.example.eventmanagementmobile.databinding.ActivityForgotPasswordBinding
import com.example.eventmanagementmobile.utils.errorMessage
import kotlinx.coroutines.launch

class ForgotPasswordActivity : AppCompatActivity() {

    private lateinit var binding: ActivityForgotPasswordBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityForgotPasswordBinding.inflate(layoutInflater)
        setContentView(binding.root)

        if (intent.getStringExtra("role") == "organizer") {
            binding.rbOrganizer.isChecked = true
        }

        binding.btnBack.setOnClickListener { finish() }
        binding.btnSendOtp.setOnClickListener { sendOtp() }
        binding.btnResetPassword.setOnClickListener { resetPassword() }
    }

    private fun role(): String =
        if (binding.rgRole.checkedRadioButtonId == R.id.rbOrganizer) "organizer" else "user"

    private fun sendOtp() {
        val email = binding.etEmail.text?.toString()?.trim().orEmpty()
        if (email.isEmpty()) {
            binding.etEmail.error = "Enter your email"
            return
        }

        binding.btnSendOtp.isEnabled = false

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.forgotPassword(
                    ForgotPasswordRequest(email, role())
                )
                if (response.isSuccessful && response.body()?.success == true) {
                    Toast.makeText(
                        this@ForgotPasswordActivity,
                        response.body()?.message ?: "OTP sent",
                        Toast.LENGTH_LONG
                    ).show()
                    binding.resetContainer.visibility = View.VISIBLE
                    binding.btnSendOtp.text = "Resend OTP"
                } else {
                    Toast.makeText(
                        this@ForgotPasswordActivity,
                        response.errorMessage("Could not send OTP"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@ForgotPasswordActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.btnSendOtp.isEnabled = true
            }
        }
    }

    private fun resetPassword() {
        val email = binding.etEmail.text?.toString()?.trim().orEmpty()
        val otp = binding.etOtp.text?.toString()?.trim().orEmpty()
        val newPassword = binding.etNewPassword.text?.toString().orEmpty()
        val confirmPassword = binding.etConfirmPassword.text?.toString().orEmpty()

        if (otp.length != 6) { binding.etOtp.error = "Enter 6-digit OTP"; return }
        if (newPassword.length < 6) { binding.etNewPassword.error = "Min 6 characters"; return }
        if (newPassword != confirmPassword) {
            binding.etConfirmPassword.error = "Passwords do not match"
            return
        }

        binding.btnResetPassword.isEnabled = false

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.resetPassword(
                    ResetPasswordRequest(email, role(), otp, newPassword, confirmPassword)
                )
                if (response.isSuccessful && response.body()?.success == true) {
                    Toast.makeText(
                        this@ForgotPasswordActivity,
                        response.body()?.message ?: "Password reset successful",
                        Toast.LENGTH_LONG
                    ).show()
                    finish()
                } else {
                    Toast.makeText(
                        this@ForgotPasswordActivity,
                        response.errorMessage("Could not reset password"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@ForgotPasswordActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.btnResetPassword.isEnabled = true
            }
        }
    }
}
