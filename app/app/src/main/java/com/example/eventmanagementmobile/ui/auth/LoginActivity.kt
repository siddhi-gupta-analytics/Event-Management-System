package com.example.eventmanagementmobile.ui.auth

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.R
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.AuthResponse
import com.example.eventmanagementmobile.data.model.LoginRequest
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityLoginBinding
import com.example.eventmanagementmobile.ui.user.UserDashboardActivity
import com.example.eventmanagementmobile.ui.organizer.OrganizerDashboardActivity
import com.example.eventmanagementmobile.data.model.OrganizerStatusRequest
import com.example.eventmanagementmobile.utils.errorMessage
import android.text.InputType
import android.widget.EditText
import androidx.appcompat.app.AlertDialog
import kotlinx.coroutines.launch
import retrofit2.Response

class LoginActivity : AppCompatActivity() {

    private lateinit var binding: ActivityLoginBinding
    private lateinit var sharedPrefManager: SharedPrefManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityLoginBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        binding.btnLogin.setOnClickListener {
            loginUser()
        }

        binding.tvRegister.setOnClickListener {
            startActivity(Intent(this, RegisterActivity::class.java))
        }

        binding.tvRegisterOrganizer.setOnClickListener {
            startActivity(Intent(this, OrganizerRegisterActivity::class.java))
        }

        binding.tvForgotPassword.setOnClickListener {
            val role = if (binding.rgRole.checkedRadioButtonId == R.id.rbOrganizer) "organizer" else "user"
            startActivity(
                Intent(this, ForgotPasswordActivity::class.java).putExtra("role", role)
            )
        }

        binding.tvOrganizerStatus.setOnClickListener {
            showOrganizerStatusDialog(binding.etEmail.text?.toString()?.trim().orEmpty())
        }
    }

    private fun showOrganizerStatusDialog(prefillEmail: String) {
        val input = EditText(this).apply {
            hint = "Registered organizer email"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS
            setText(prefillEmail)
            setPadding(48, 32, 48, 32)
        }

        AlertDialog.Builder(this)
            .setTitle("Approval status")
            .setView(input)
            .setPositiveButton("Check") { _, _ ->
                checkOrganizerStatus(input.text.toString().trim())
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun checkOrganizerStatus(email: String) {
        if (email.isEmpty()) {
            Toast.makeText(this, "Enter email", Toast.LENGTH_SHORT).show()
            return
        }

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.organizerStatus(OrganizerStatusRequest(email))
                val body = response.body()

                val text = if (response.isSuccessful && body?.success == true) {
                    when (body.accountStatus) {
                        "approved" -> "${body.companyName}: Approved. You can now sign in."
                        "rejected" -> "${body.companyName}: Rejected. Reason: ${body.rejectionReason ?: "-"}"
                        else -> "${body.companyName}: Pending. Waiting for admin approval."
                    }
                } else {
                    response.errorMessage("Could not check status")
                }

                AlertDialog.Builder(this@LoginActivity)
                    .setTitle("Approval status")
                    .setMessage(text)
                    .setPositiveButton("OK", null)
                    .show()
            } catch (error: Exception) {
                Toast.makeText(
                    this@LoginActivity,
                    "Connection error: ${error.message ?: "Please try again"}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    private fun loginUser() {
        val email = binding.etEmail.text?.toString()?.trim().orEmpty()
        val password = binding.etPassword.text?.toString()?.trim().orEmpty()

        if (email.isEmpty()) {
            binding.etEmail.error = "Enter your email"
            binding.etEmail.requestFocus()
            return
        }

        if (password.isEmpty()) {
            binding.etPassword.error = "Enter your password"
            binding.etPassword.requestFocus()
            return
        }

        val selectedRole = when (binding.rgRole.checkedRadioButtonId) {
            R.id.rbOrganizer -> "organizer"
            else -> "user"
        }

        binding.btnLogin.isEnabled = false
        binding.btnLogin.text = "Signing you in..."

        lifecycleScope.launch {
            try {
                val request = LoginRequest(
                    email = email,
                    password = password
                )

                val response: Response<AuthResponse> = when (selectedRole) {
                    "organizer" -> ApiClient.apiService.loginOrganizer(request)
                    else -> ApiClient.apiService.loginUser(request)
                }

                handleLoginResponse(response, selectedRole)
            } catch (error: Exception) {
                Toast.makeText(
                    this@LoginActivity,
                    "Connection error: ${error.message ?: "Please try again"}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.btnLogin.isEnabled = true
                binding.btnLogin.text = "Sign In"
            }
        }
    }

    private fun handleLoginResponse(
        response: Response<AuthResponse>,
        selectedRole: String
    ) {
        val body = response.body()

        if (!response.isSuccessful || body?.success != true || body.token.isNullOrEmpty()) {
            Toast.makeText(
                this,
                response.errorMessage(body?.message ?: "Login failed. Please check your details."),
                Toast.LENGTH_LONG
            ).show()
            return
        }

        val loggedInAccount = when (selectedRole) {
            "organizer" -> body.organizer
            else -> body.user
        }

        val accountId = loggedInAccount?.id.orEmpty()
        // Role hamesha wahi save karo jo login screen par chuna tha (user / organizer)
        val accountRole = selectedRole

        sharedPrefManager.saveLogin(
            token = body.token,
            userId = accountId,
            role = accountRole
        )

        Toast.makeText(
            this,
            body.message,
            Toast.LENGTH_SHORT
        ).show()

        val destination = if (selectedRole == "organizer") {
            OrganizerDashboardActivity::class.java
        } else {
            UserDashboardActivity::class.java
        }

        startActivity(Intent(this, destination))
        finish()
    }
}