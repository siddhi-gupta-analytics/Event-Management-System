package com.example.eventmanagementmobile.ui.user

import android.app.DatePickerDialog
import android.app.TimePickerDialog
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.BookingRequest
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityBookingFormBinding
import kotlinx.coroutines.launch
import java.util.Calendar

class BookingFormActivity : AppCompatActivity() {

    private lateinit var binding: ActivityBookingFormBinding
    private lateinit var sharedPrefManager: SharedPrefManager
    private var eventId: String = ""

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityBookingFormBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        eventId = intent.getStringExtra("EVENT_ID").orEmpty()
        val eventName = intent.getStringExtra("EVENT_NAME").orEmpty()

        if (eventId.isBlank()) {
            Toast.makeText(this, "Invalid event", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        binding.tvEventName.text = "Booking for: $eventName"

        binding.btnBack.setOnClickListener { finish() }

        binding.etEventDate.setOnClickListener { showDatePicker() }
        binding.etEventTime.setOnClickListener { showTimePicker() }

        binding.btnSubmit.setOnClickListener { submitBooking() }
    }

    private fun showDatePicker() {
        val calendar = Calendar.getInstance()

        DatePickerDialog(
            this,
            { _, year, month, day ->
                binding.etEventDate.setText(
                    String.format("%04d-%02d-%02d", year, month + 1, day)
                )
            },
            calendar.get(Calendar.YEAR),
            calendar.get(Calendar.MONTH),
            calendar.get(Calendar.DAY_OF_MONTH)
        ).show()
    }

    private fun showTimePicker() {
        val calendar = Calendar.getInstance()

        TimePickerDialog(
            this,
            { _, hour, minute ->
                val amPm = if (hour < 12) "AM" else "PM"
                val hour12 = if (hour % 12 == 0) 12 else hour % 12
                binding.etEventTime.setText(
                    String.format("%02d:%02d %s", hour12, minute, amPm)
                )
            },
            calendar.get(Calendar.HOUR_OF_DAY),
            calendar.get(Calendar.MINUTE),
            false
        ).show()
    }

    private fun submitBooking() {
        val name = binding.etName.text?.toString()?.trim().orEmpty()
        val email = binding.etEmail.text?.toString()?.trim().orEmpty()
        val phone = binding.etPhone.text?.toString()?.trim().orEmpty()
        val eventDate = binding.etEventDate.text?.toString()?.trim().orEmpty()
        val eventTime = binding.etEventTime.text?.toString()?.trim().orEmpty()
        val eventType = binding.etEventType.text?.toString()?.trim().orEmpty()
        val totalPeopleText = binding.etTotalPeople.text?.toString()?.trim().orEmpty()
        val budgetText = binding.etBudget.text?.toString()?.trim().orEmpty()
        val area = binding.etArea.text?.toString()?.trim().orEmpty()
        val description = binding.etDescription.text?.toString()?.trim().orEmpty()

        if (name.isEmpty()) { binding.etName.error = "Required"; return }
        if (email.isEmpty()) { binding.etEmail.error = "Required"; return }
        if (phone.length != 10) { binding.etPhone.error = "Enter 10 digit number"; return }
        if (eventDate.isEmpty()) { Toast.makeText(this, "Select event date", Toast.LENGTH_SHORT).show(); return }
        if (eventTime.isEmpty()) { Toast.makeText(this, "Select event time", Toast.LENGTH_SHORT).show(); return }
        if (eventType.isEmpty()) { binding.etEventType.error = "Required"; return }

        val totalPeople = totalPeopleText.toIntOrNull()
        if (totalPeople == null || totalPeople <= 0) {
            binding.etTotalPeople.error = "Enter valid number"
            return
        }

        val budget = budgetText.toDoubleOrNull()
        if (budget == null || budget < 0) {
            binding.etBudget.error = "Enter valid budget"
            return
        }

        val token = sharedPrefManager.getToken()
        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            return
        }

        binding.btnSubmit.isEnabled = false
        binding.btnSubmit.text = "Submitting..."

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.createBooking(
                    token = "Bearer $token",
                    request = BookingRequest(
                        eventId = eventId,
                        name = name,
                        email = email,
                        phone = phone,
                        eventDate = eventDate,
                        eventTime = eventTime,
                        eventType = eventType,
                        totalPeople = totalPeople,
                        budget = budget,
                        area = area.ifEmpty { null },
                        description = description.ifEmpty { null }
                    )
                )

                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    Toast.makeText(
                        this@BookingFormActivity,
                        body.message ?: "Booking submitted successfully",
                        Toast.LENGTH_LONG
                    ).show()
                    finish()
                } else {
                    Toast.makeText(
                        this@BookingFormActivity,
                        body?.message ?: response.errorMessage("Unable to submit booking"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@BookingFormActivity,
                    "Connection error: ${error.message ?: "Please try again"}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.btnSubmit.isEnabled = true
                binding.btnSubmit.text = "Submit Booking Request"
            }
        }
    }
}