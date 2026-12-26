package com.example.eventmanagementmobile.ui.user

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.lifecycle.lifecycleScope
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.AddToCartRequest
import com.example.eventmanagementmobile.data.model.Event
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityEventDetailsBinding
import kotlinx.coroutines.launch
import java.text.NumberFormat
import java.util.Locale

class EventDetailsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityEventDetailsBinding
    private lateinit var sharedPrefManager: SharedPrefManager
    private var event: Event? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityEventDetailsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        val eventId = intent.getStringExtra("EVENT_ID")

        if (eventId.isNullOrEmpty()) {
            Toast.makeText(this, "Invalid event ID", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        setupTopBar()
        fetchEventDetails(eventId)
    }

    private fun setupTopBar() {
        binding.btnBack.setOnClickListener {
            finish()
        }
    }

    private fun fetchEventDetails(eventId: String) {
        showLoading(true)

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getEventById(eventId)
                val body = response.body()

                if (response.isSuccessful && body?.success == true && body.event != null) {
                    event = body.event
                    showEventDetails(body.event)
                } else {
                    showError(body?.message ?: response.errorMessage("Unable to load event details"))
                }
            } catch (error: Exception) {
                showError("Connection error: ${error.message}")
            } finally {
                showLoading(false)
            }
        }
    }

    private fun showEventDetails(eventData: Event) {
        binding.tvEventName.text = eventData.eventName
        binding.tvEventType.text = eventData.eventType ?: "Event"
        binding.tvEventLocation.text = buildLocationString(eventData)
        binding.tvEventDescription.text = eventData.description.orEmpty()

        val budgetText = "${formatBudget(eventData.minBudget)} – ${formatBudget(eventData.maxBudget)}"
        binding.tvBudgetValue.text = budgetText

        binding.btnSave.setOnClickListener {
            toggleSaveEvent(eventData)
        }

        binding.btnCart.setOnClickListener {
            addEventToCart(eventData)
        }

        binding.btnBookNow.setOnClickListener {
            val intent = android.content.Intent(this, BookingFormActivity::class.java)
            intent.putExtra("EVENT_ID", eventData.id)
            intent.putExtra("EVENT_NAME", eventData.eventName)
            startActivity(intent)
        }

        binding.contentContainer.visibility = View.VISIBLE
    }

    private fun buildLocationString(eventData: Event): String {
        val parts = mutableListOf<String>()

        if (!eventData.location.isNullOrEmpty()) parts.add(eventData.location)
        if (!eventData.area.isNullOrEmpty()) parts.add(eventData.area)
        if (!eventData.city.isNullOrEmpty()) parts.add(eventData.city)
        if (!eventData.state.isNullOrEmpty()) parts.add(eventData.state)

        return if (parts.isEmpty()) {
            "Location not available"
        } else {
            "📍 ${parts.joinToString(", ")}"
        }
    }

    private fun formatBudget(amount: Double?): String {
        if (amount == null) return "Not specified"
        val formatter = NumberFormat.getNumberInstance(Locale("en", "IN"))
        return "₹${formatter.format(amount)}"
    }

    private fun showLoading(isLoading: Boolean) {
        binding.progressBar.visibility = if (isLoading) View.VISIBLE else View.GONE

        if (!isLoading) {
            binding.contentContainer.visibility = View.VISIBLE
        }
    }

    private fun showError(message: String) {
        binding.tvError.text = message
        binding.tvError.visibility = View.VISIBLE
        binding.contentContainer.visibility = View.GONE
    }

    private fun addEventToCart(eventData: Event) {
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            return
        }

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.addToCart(
                    token = "Bearer $token",
                    request = AddToCartRequest(eventId = eventData.id)
                )

                val body = response.body()

                val message = if (response.isSuccessful && body?.success == true) {
                    body.message ?: "Event added to cart"
                } else {
                    body?.message
                        ?: response.errorBody()?.string()
                        ?: "Unable to add event to cart"
                }

                Toast.makeText(this@EventDetailsActivity, message, Toast.LENGTH_LONG).show()
            } catch (error: Exception) {
                Toast.makeText(
                    this@EventDetailsActivity,
                    "Connection error: ${error.message ?: "Please try again"}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    private fun toggleSaveEvent(eventData: Event) {
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            return
        }

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.saveEvent(
                    token = "Bearer $token",
                    eventId = eventData.id
                )

                val body = response.body()

                val message = if (response.isSuccessful && body?.success == true) {
                    body.message ?: "Updated favorites"
                } else {
                    body?.message ?: response.errorMessage("Unable to save event")
                }

                Toast.makeText(this@EventDetailsActivity, message, Toast.LENGTH_SHORT).show()
            } catch (error: Exception) {
                Toast.makeText(
                    this@EventDetailsActivity,
                    "Connection error: ${error.message ?: "Please try again"}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }
}