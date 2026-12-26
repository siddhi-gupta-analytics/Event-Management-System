package com.example.eventmanagementmobile.ui.organizer

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.OrganizerEvent
import com.example.eventmanagementmobile.databinding.ActivityOrganizerEventsBinding
import com.example.eventmanagementmobile.utils.SessionHelper
import com.example.eventmanagementmobile.utils.errorMessage
import kotlinx.coroutines.launch

class OrganizerEventsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityOrganizerEventsBinding
    private lateinit var eventAdapter: OrganizerEventAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityOrganizerEventsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnBack.setOnClickListener { finish() }
        binding.btnAdd.setOnClickListener {
            startActivity(Intent(this, AddEventActivity::class.java))
        }

        eventAdapter = OrganizerEventAdapter(
            events = emptyList(),
            onEditClick = { event ->
                startActivity(
                    Intent(this, AddEventActivity::class.java).putExtra("EVENT_ID", event.id)
                )
            },
            onDeleteClick = { event -> confirmDelete(event) }
        )

        binding.rvEvents.layoutManager = LinearLayoutManager(this)
        binding.rvEvents.adapter = eventAdapter
    }

    // Add/Edit se wapas aane par list refresh
    override fun onResume() {
        super.onResume()
        fetchEvents()
    }

    private fun fetchEvents() {
        val token = SessionHelper.bearer(this)
        if (token == null) {
            SessionHelper.sessionExpired(this)
            return
        }

        binding.progressBar.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getOrganizerEvents(token)
                val body = response.body()

                if (response.code() == 401 || response.code() == 403) {
                    SessionHelper.sessionExpired(this@OrganizerEventsActivity)
                    return@launch
                }

                if (response.isSuccessful && body?.success == true) {
                    showEvents(body.events)
                } else {
                    showEvents(emptyList())
                    binding.tvEmpty.text = response.errorMessage("Unable to load events")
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

    private fun showEvents(events: List<OrganizerEvent>) {
        eventAdapter.updateEvents(events)
        binding.tvCount.text = "${events.size} event${if (events.size == 1) "" else "s"}"
        binding.tvEmpty.text = "You have not added any events yet"
        binding.tvEmpty.visibility = if (events.isEmpty()) View.VISIBLE else View.GONE
        binding.rvEvents.visibility = if (events.isEmpty()) View.GONE else View.VISIBLE
    }

    private fun confirmDelete(event: OrganizerEvent) {
        AlertDialog.Builder(this)
            .setTitle("Delete event")
            .setMessage("Are you sure you want to delete \"${event.eventName}\"?")
            .setPositiveButton("Delete") { _, _ -> deleteEvent(event) }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun deleteEvent(event: OrganizerEvent) {
        val token = SessionHelper.bearer(this) ?: return

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.deleteOrganizerEvent(token, event.id)
                if (response.isSuccessful && response.body()?.success == true) {
                    Toast.makeText(
                        this@OrganizerEventsActivity,
                        "Event deleted successfully",
                        Toast.LENGTH_SHORT
                    ).show()
                    fetchEvents()
                } else {
                    Toast.makeText(
                        this@OrganizerEventsActivity,
                        response.errorMessage("Failed to delete event"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@OrganizerEventsActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }
}
