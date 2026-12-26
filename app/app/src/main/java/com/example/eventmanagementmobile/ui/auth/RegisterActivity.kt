package com.example.eventmanagementmobile.ui.auth

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.RegisterRequest
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityRegisterBinding
import com.example.eventmanagementmobile.ui.user.UserDashboardActivity
import com.example.eventmanagementmobile.utils.errorMessage
import kotlinx.coroutines.launch

class RegisterActivity : AppCompatActivity() {

    private lateinit var binding: ActivityRegisterBinding
    private lateinit var sharedPrefManager: SharedPrefManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityRegisterBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        binding.btnBack.setOnClickListener { finish() }
        binding.tvGoToLogin.setOnClickListener { finish() }
        binding.btnRegister.setOnClickListener { doRegister() }
    }

    private fun doRegister() {
        val name = binding.etName.text?.toString()?.trim().orEmpty()
        val email = binding.etEmail.text?.toString()?.trim().orEmpty()
        val phone = binding.etPhone.text?.toString()?.trim().orEmpty()
        val city = binding.etCity.text?.toString()?.trim().orEmpty()
        val state = binding.etState.text?.toString()?.trim().orEmpty()
        val password = binding.etPassword.text?.toString().orEmpty()
        val confirmPassword = binding.etConfirmPassword.text?.toString().orEmpty()

        if (name.isEmpty()) { binding.etName.error = "Required"; return }
        if (email.isEmpty()) { binding.etEmail.error = "Required"; return }
        if (phone.length != 10) { binding.etPhone.error = "Enter 10 digit number"; return }
        if (city.isEmpty()) { binding.etCity.error = "Required"; return }
        if (state.isEmpty()) { binding.etState.error = "Required"; return }
        if (password.length < 6) { binding.etPassword.error = "Min 6 characters"; return }
        if (password != confirmPassword) {
            binding.etConfirmPassword.error = "Passwords do not match"
            return
        }

        binding.btnRegister.isEnabled = false
        binding.btnRegister.text = "Creating account..."

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.registerUser(
                    RegisterRequest(name, email, phone, password, confirmPassword, city, state)
                )

                val body = response.body()

                if (response.isSuccessful && body?.success == true && !body.token.isNullOrEmpty()) {
                    sharedPrefManager.saveLogin(
                        token = body.token,
                        userId = body.user?.id.orEmpty(),
                        role = body.user?.role ?: "user"
                    )

                    Toast.makeText(
                        this@RegisterActivity,
                        body.message ?: "Account created successfully",
                        Toast.LENGTH_LONG
                    ).show()

                    val intent = Intent(this@RegisterActivity, UserDashboardActivity::class.java)
                    intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
                    startActivity(intent)
                    finish()
                } else {
                    Toast.makeText(
                        this@RegisterActivity,
                        response.errorMessage(body?.message ?: "Registration failed"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@RegisterActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.btnRegister.isEnabled = true
                binding.btnRegister.text = "Create Account"
            }
        }
    }
}