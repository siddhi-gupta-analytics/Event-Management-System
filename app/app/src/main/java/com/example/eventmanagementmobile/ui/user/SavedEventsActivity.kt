package com.example.eventmanagementmobile.ui.user

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.AddToCartRequest
import com.example.eventmanagementmobile.data.model.Event
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivitySavedEventsBinding
import com.example.eventmanagementmobile.ui.adapter.EventAdapter
import kotlinx.coroutines.launch

class SavedEventsActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySavedEventsBinding
    private lateinit var eventAdapter: EventAdapter
    private lateinit var sharedPrefManager: SharedPrefManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivitySavedEventsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        setupRecyclerView()
        fetchSavedEvents()
    }

    private fun setupRecyclerView() {
        eventAdapter = EventAdapter(
            events = emptyList(),

            onEventClick = { event ->
                val intent = android.content.Intent(this, EventDetailsActivity::class.java)
                intent.putExtra("EVENT_ID", event.id)
                startActivity(intent)
            },

            onSaveClick = { event ->
                unsaveEvent(event)
            },

            onCartClick = { event ->
                addEventToCart(event)
            }
        )

        binding.rvSavedEvents.apply {
            layoutManager = LinearLayoutManager(this@SavedEventsActivity)
            adapter = eventAdapter
        }
    }

    private fun fetchSavedEvents() {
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
                val response = ApiClient.apiService.getSavedEvents("Bearer $token")
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    showEvents(body.events)
                } else {
                    showEvents(emptyList())
                    binding.tvEmpty.text = body?.message ?: response.errorMessage("Unable to load saved events.")
                    binding.tvEmpty.visibility = View.VISIBLE
                }
            } catch (error: Exception) {
                showEvents(emptyList())
                binding.tvEmpty.text = "Connection error. Please make sure the backend is running."
                binding.tvEmpty.visibility = View.VISIBLE
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun showEvents(events: List<Event>) {
        eventAdapter.updateEvents(events)
        binding.tvSavedCount.text =
            "${events.size} saved event${if (events.size == 1) "" else "s"}"
        binding.tvEmpty.visibility = if (events.isEmpty()) View.VISIBLE else View.GONE
        if (events.isEmpty() && binding.tvEmpty.text.isBlank()) {
            binding.tvEmpty.text = "No saved events yet"
        }
    }

    private fun unsaveEvent(event: Event) {
        val token = sharedPrefManager.getToken() ?: return

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.saveEvent("Bearer $token", event.id)
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    Toast.makeText(this@SavedEventsActivity, body.message, Toast.LENGTH_SHORT).show()
                    fetchSavedEvents()
                } else {
                    Toast.makeText(
                        this@SavedEventsActivity,
                        body?.message ?: response.errorMessage("Unable to update favorites"),
                        Toast.LENGTH_SHORT
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@SavedEventsActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    private fun addEventToCart(event: Event) {
        val token = sharedPrefManager.getToken() ?: return

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.addToCart(
                    token = "Bearer $token",
                    request = AddToCartRequest(eventId = event.id)
                )
                val body = response.body()

                val message = if (response.isSuccessful && body?.success == true) {
                    body.message ?: "Added to cart"
                } else {
                    body?.message ?: response.errorMessage("Unable to add to cart")
                }

                Toast.makeText(this@SavedEventsActivity, message, Toast.LENGTH_SHORT).show()
            } catch (error: Exception) {
                Toast.makeText(
                    this@SavedEventsActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }
}