package com.example.eventmanagementmobile.ui.user

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.core.widget.addTextChangedListener
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.AddToCartRequest
import com.example.eventmanagementmobile.data.model.Event
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityUserDashboardBinding
import com.example.eventmanagementmobile.ui.adapter.EventAdapter
import com.example.eventmanagementmobile.ui.auth.LoginActivity
import com.example.eventmanagementmobile.ui.user.CartActivity
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

class UserDashboardActivity : AppCompatActivity() {

    private lateinit var binding: ActivityUserDashboardBinding
    private lateinit var eventAdapter: EventAdapter
    private lateinit var sharedPrefManager: SharedPrefManager

    private var searchJob: Job? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityUserDashboardBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        setupRecyclerView()
        setupFilters()
        setupTopActions()
        fetchEvents()
    }

    private fun setupRecyclerView() {

        eventAdapter = EventAdapter(
            events = emptyList(),

            onEventClick = { event ->
                val intent = Intent(this, EventDetailsActivity::class.java)
                intent.putExtra("EVENT_ID", event.id)
                startActivity(intent)
            },

            onSaveClick = { event ->
                saveEvent(event)
            },

            onCartClick = { event ->
                addEventToCart(event)
            }
        )

        binding.rvEvents.apply {
            layoutManager = LinearLayoutManager(this@UserDashboardActivity)
            adapter = eventAdapter
            isNestedScrollingEnabled = false
        }
    }

    private fun setupFilters() {

        val filterWatcher = {
            scheduleFilteredFetch()
        }

        binding.etSearch.addTextChangedListener {
            filterWatcher()
        }

        binding.etCity.addTextChangedListener {
            filterWatcher()
        }

        binding.etState.addTextChangedListener {
            filterWatcher()
        }

        binding.etEventType.addTextChangedListener {
            filterWatcher()
        }

        binding.btnClearFilters.setOnClickListener {

            binding.etSearch.text?.clear()
            binding.etCity.text?.clear()
            binding.etState.text?.clear()
            binding.etEventType.text?.clear()

            fetchEvents()
        }
    }

    private fun setupTopActions() {

        binding.tvMyBookings.setOnClickListener {
            startActivity(Intent(this, MyBookingsActivity::class.java))
        }


        binding.tvProfile.setOnClickListener {
            startActivity(Intent(this, UserProfileActivity::class.java))
        }

        binding.tvSaved.setOnClickListener {
            val intent = Intent(this, SavedEventsActivity::class.java)
            startActivity(intent)
        }

        binding.tvNotifications.setOnClickListener {
            startActivity(Intent(this, NotificationsActivity::class.java))
        }

        binding.tvCart.setOnClickListener {
            startActivity(Intent(this, CartActivity::class.java))
        }

        binding.tvDiscover.setOnClickListener {
            binding.etSearch.requestFocus()
            binding.rvEvents.smoothScrollToPosition(0)
        }

        binding.tvLogout.setOnClickListener {
            sharedPrefManager.logout()

            val intent = Intent(this, LoginActivity::class.java)
            intent.flags =
                Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_CLEAR_TASK

            startActivity(intent)
            finish()
        }
    }

    private fun scheduleFilteredFetch() {
        searchJob?.cancel()

        searchJob = lifecycleScope.launch {
            delay(350)
            fetchEvents()
        }
    }

    private fun fetchEvents() {

        val search = binding.etSearch.text?.toString()?.trim().orEmpty()
        val city = binding.etCity.text?.toString()?.trim().orEmpty()
        val state = binding.etState.text?.toString()?.trim().orEmpty()
        val eventType = binding.etEventType.text?.toString()?.trim().orEmpty()

        showLoading(true)

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getEvents(
                    search = search.takeIf { it.isNotEmpty() },
                    city = city.takeIf { it.isNotEmpty() },
                    state = state.takeIf { it.isNotEmpty() },
                    eventType = eventType.takeIf { it.isNotEmpty() }
                )

                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    showEvents(body.events)
                } else {
                    showError(body?.message ?: response.errorMessage("Unable to load events."))
                }
            } catch (error: Exception) {
                showError("Unable to load events. Please make sure the backend is running.")
            } finally {
                showLoading(false)
            }
        }
    }

    private fun showEvents(events: List<Event>) {
        eventAdapter.updateEvents(events)

        binding.tvEventCount.text =
            "${events.size} event${if (events.size == 1) "" else "s"} found"

        binding.tvEmpty.visibility = if (events.isEmpty()) View.VISIBLE else View.GONE
        binding.rvEvents.visibility = if (events.isEmpty()) View.GONE else View.VISIBLE
    }

    private fun showError(message: String) {
        eventAdapter.updateEvents(emptyList())

        binding.tvEventCount.text = "Unable to load events"
        binding.tvEmpty.text = message
        binding.tvEmpty.visibility = View.VISIBLE
        binding.rvEvents.visibility = View.GONE
    }

    private fun showLoading(isLoading: Boolean) {
        binding.progressBar.visibility = if (isLoading) View.VISIBLE else View.GONE

        if (isLoading) {
            binding.tvEventCount.text = "Loading events..."
            binding.tvEmpty.visibility = View.GONE
        }
    }

    private fun addEventToCart(event: Event) {
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(
                this,
                "Your login session has expired. Please sign in again.",
                Toast.LENGTH_LONG
            ).show()
            return
        }

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.addToCart(
                    token = "Bearer $token",
                    request = AddToCartRequest(eventId = event.id)
                )

                val body = response.body()

                val message = if (response.isSuccessful && body?.success == true) {
                    body.message ?: "Event added to cart"
                } else {
                    body?.message
                        ?: response.errorBody()?.string()
                        ?: "Unable to add event to cart. Code: ${response.code()}"
                }

                Toast.makeText(this@UserDashboardActivity, message, Toast.LENGTH_LONG).show()
            } catch (error: Exception) {
                Toast.makeText(
                    this@UserDashboardActivity,
                    "Connection error: ${error.message ?: "Please try again"}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    private fun saveEvent(event: Event) {
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            return
        }

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.saveEvent(
                    token = "Bearer $token",
                    eventId = event.id
                )

                val body = response.body()

                val message = if (response.isSuccessful && body?.success == true) {
                    body.message ?: "Event saved successfully"
                } else {
                    body?.message ?: response.errorMessage("Unable to save event")
                }

                Toast.makeText(this@UserDashboardActivity, message, Toast.LENGTH_SHORT).show()
            } catch (error: Exception) {
                Toast.makeText(
                    this@UserDashboardActivity,
                    "Connection error: ${error.message ?: "Please try again"}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }
}