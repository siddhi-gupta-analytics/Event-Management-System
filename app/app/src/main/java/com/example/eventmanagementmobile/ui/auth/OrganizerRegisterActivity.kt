package com.example.eventmanagementmobile.ui.auth

import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.OrganizerRegisterRequest
import com.example.eventmanagementmobile.databinding.ActivityOrganizerRegisterBinding
import com.example.eventmanagementmobile.utils.errorMessage
import kotlinx.coroutines.launch

class OrganizerRegisterActivity : AppCompatActivity() {

    private lateinit var binding: ActivityOrganizerRegisterBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityOrganizerRegisterBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnBack.setOnClickListener { finish() }
        binding.tvGoToLogin.setOnClickListener { finish() }
        binding.btnRegister.setOnClickListener { register() }
    }

    private fun register() {
        val company = binding.etCompany.text?.toString()?.trim().orEmpty()
        val owner = binding.etOwner.text?.toString()?.trim().orEmpty()
        val email = binding.etEmail.text?.toString()?.trim().orEmpty()
        val phone = binding.etPhone.text?.toString()?.trim().orEmpty()
        val city = binding.etCity.text?.toString()?.trim().orEmpty()
        val state = binding.etState.text?.toString()?.trim().orEmpty()
        val password = binding.etPassword.text?.toString().orEmpty()
        val confirm = binding.etConfirmPassword.text?.toString().orEmpty()

        if (company.isEmpty()) { binding.etCompany.error = "Required"; return }
        if (owner.isEmpty()) { binding.etOwner.error = "Required"; return }
        if (email.isEmpty()) { binding.etEmail.error = "Required"; return }
        if (phone.length != 10) { binding.etPhone.error = "Enter 10 digit number"; return }
        if (city.isEmpty()) { binding.etCity.error = "Required"; return }
        if (state.isEmpty()) { binding.etState.error = "Required"; return }
        if (password.length < 6) { binding.etPassword.error = "Min 6 characters"; return }
        if (password != confirm) { binding.etConfirmPassword.error = "Passwords do not match"; return }

        binding.btnRegister.isEnabled = false
        binding.btnRegister.text = "Registering..."

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.registerOrganizer(
                    OrganizerRegisterRequest(company, owner, email, phone, password, confirm, city, state)
                )
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    AlertDialog.Builder(this@OrganizerRegisterActivity)
                        .setTitle("Registration submitted")
                        .setMessage(
                            "Your account is pending admin approval. " +
                                    "You can check your status anytime using 'Check approval status' on the login screen."
                        )
                        .setCancelable(false)
                        .setPositiveButton("OK") { _, _ -> finish() }
                        .show()
                } else {
                    Toast.makeText(
                        this@OrganizerRegisterActivity,
                        response.errorMessage(body?.message ?: "Registration failed"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@OrganizerRegisterActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.btnRegister.isEnabled = true
                binding.btnRegister.text = "Register as Organizer"
            }
        }
    }
}
