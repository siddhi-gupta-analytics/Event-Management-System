package com.example.eventmanagementmobile.ui.organizer

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.widget.ArrayAdapter
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.bumptech.glide.Glide
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.OrganizerEvent
import com.example.eventmanagementmobile.data.model.OrganizerEventRequest
import com.example.eventmanagementmobile.databinding.ActivityAddEventBinding
import com.example.eventmanagementmobile.utils.SessionHelper
import com.example.eventmanagementmobile.utils.errorMessage
import com.example.eventmanagementmobile.utils.toDeviceImageUrl
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.ByteArrayOutputStream

// Add Event aur Edit Event dono ek hi screen se (Edit me "EVENT_ID" intent extra aata hai)
class AddEventActivity : AppCompatActivity() {

    private lateinit var binding: ActivityAddEventBinding

    private var editingEventId: String? = null
    private val imageUrls = mutableListOf<String>()
    private val eventTypes = mutableListOf<String>()
    private var pendingSelectedType: String? = null

    private val pickImage =
        registerForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
            if (uri != null) uploadImage(uri)
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityAddEventBinding.inflate(layoutInflater)
        setContentView(binding.root)

        editingEventId = intent.getStringExtra("EVENT_ID")

        binding.btnBack.setOnClickListener { finish() }
        binding.btnAddImage.setOnClickListener {
            if (imageUrls.size >= 6) {
                Toast.makeText(this, "Maximum 6 images allowed", Toast.LENGTH_SHORT).show()
            } else {
                pickImage.launch("image/*")
            }
        }
        binding.btnSave.setOnClickListener { saveEvent() }

        if (editingEventId != null) {
            binding.tvTitle.text = "Edit Event"
            binding.btnSave.text = "Update Event"
            binding.switchActive.visibility = View.VISIBLE
        }

        renderImages()
        loadEventTypes()
    }

    // ---------------- Event types ----------------
    private fun loadEventTypes() {
        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getEventTypes()
                val types = response.body()?.eventTypes
                    ?.filter { it.isActive }
                    ?.map { it.name }
                    ?: emptyList()
                eventTypes.clear()
                eventTypes.addAll(types)
            } catch (error: Exception) {
                Toast.makeText(
                    this@AddEventActivity,
                    "Could not load event types. Check backend connection.",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                bindEventTypeSpinner()
                editingEventId?.let { loadEventForEdit(it) }
            }
        }
    }

    private fun bindEventTypeSpinner() {
        val items = mutableListOf("Select event type")
        items.addAll(eventTypes)

        // Edit me purana type agar list me na ho to bhi dikhe
        val pending = pendingSelectedType
        if (!pending.isNullOrBlank() && !items.contains(pending)) {
            items.add(pending)
        }

        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, items)
        binding.spEventType.adapter = adapter

        if (!pending.isNullOrBlank()) {
            binding.spEventType.setSelection(items.indexOf(pending).coerceAtLeast(0))
        }
    }

    // ---------------- Edit mode: purana data bharo ----------------
    private fun loadEventForEdit(eventId: String) {
        val token = SessionHelper.bearer(this) ?: return
        binding.progressBar.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getOrganizerEvent(token, eventId)
                val event = response.body()?.event

                if (response.isSuccessful && event != null) {
                    fillForm(event)
                } else {
                    Toast.makeText(
                        this@AddEventActivity,
                        response.errorMessage("Failed to load event data"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@AddEventActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun fillForm(event: OrganizerEvent) {
        binding.etEventName.setText(event.eventName)
        binding.etDescription.setText(event.description ?: "")
        binding.etLocation.setText(event.location ?: "")
        binding.etArea.setText(event.area ?: "")
        binding.etCity.setText(event.city ?: "")
        binding.etState.setText(event.state ?: "")
        binding.etContact.setText(event.contactNumber ?: "")
        binding.etAboutUs.setText(event.aboutUs ?: "")
        binding.etServices.setText(event.services.joinToString(", "))
        binding.etMinBudget.setText(event.minBudget?.toLong()?.toString() ?: "")
        binding.etMaxBudget.setText(event.maxBudget?.toLong()?.toString() ?: "")
        binding.switchActive.isChecked = event.isActive

        imageUrls.clear()
        imageUrls.addAll(event.images)
        renderImages()

        pendingSelectedType = event.eventType
        bindEventTypeSpinner()
    }

    // ---------------- Images ----------------
    private fun renderImages() {
        binding.imagesContainer.removeAllViews()
        val size = (84 * resources.displayMetrics.density).toInt()
        val margin = (8 * resources.displayMetrics.density).toInt()

        imageUrls.forEachIndexed { index, url ->
            val imageView = ImageView(this).apply {
                layoutParams = LinearLayout.LayoutParams(size, size).apply { marginEnd = margin }
                scaleType = ImageView.ScaleType.CENTER_CROP
                setOnClickListener { confirmRemoveImage(index) }
            }
            Glide.with(this)
                .load(url.toDeviceImageUrl())
                .placeholder(android.R.drawable.ic_menu_gallery)
                .error(android.R.drawable.ic_menu_gallery)
                .centerCrop()
                .into(imageView)
            binding.imagesContainer.addView(imageView)
        }

        binding.tvImageHint.text = if (imageUrls.isEmpty()) {
            "No images added yet (at least 1 required)"
        } else {
            "${imageUrls.size}/6 images • tap a photo to remove it"
        }
    }

    private fun confirmRemoveImage(index: Int) {
        AlertDialog.Builder(this)
            .setTitle("Remove image")
            .setMessage("Remove this image from the event?")
            .setPositiveButton("Remove") { _, _ ->
                if (index in imageUrls.indices) {
                    imageUrls.removeAt(index)
                    renderImages()
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun uploadImage(uri: Uri) {
        val token = SessionHelper.bearer(this) ?: return

        binding.progressBar.visibility = View.VISIBLE
        binding.btnAddImage.isEnabled = false

        lifecycleScope.launch {
            try {
                // Badi photo ko chhota karke (max 1600px, JPEG) bhejte hain, taaki 5MB limit na toote
                val bytes = withContext(Dispatchers.IO) { compressImage(uri) }

                if (bytes == null) {
                    Toast.makeText(
                        this@AddEventActivity,
                        "Could not read this image",
                        Toast.LENGTH_LONG
                    ).show()
                    return@launch
                }

                val part = MultipartBody.Part.createFormData(
                    "image",
                    "event_image.jpg",
                    bytes.toRequestBody("image/jpeg".toMediaType())
                )

                val response = ApiClient.apiService.uploadEventImage(token, part)
                val url = response.body()?.imageUrl

                if (response.isSuccessful && !url.isNullOrBlank()) {
                    imageUrls.add(url)
                    renderImages()
                } else {
                    Toast.makeText(
                        this@AddEventActivity,
                        response.errorMessage("Failed to upload image"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@AddEventActivity,
                    "Upload error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.progressBar.visibility = View.GONE
                binding.btnAddImage.isEnabled = true
            }
        }
    }

    private fun compressImage(uri: Uri): ByteArray? {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }

        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null

        var sample = 1
        while (bounds.outWidth / sample > 1600 || bounds.outHeight / sample > 1600) {
            sample *= 2
        }

        val options = BitmapFactory.Options().apply { inSampleSize = sample }
        val bitmap = contentResolver.openInputStream(uri)?.use {
            BitmapFactory.decodeStream(it, null, options)
        } ?: return null

        val output = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.JPEG, 85, output)
        bitmap.recycle()
        return output.toByteArray()
    }

    // ---------------- Save ----------------
    private fun saveEvent() {
        val eventName = binding.etEventName.text?.toString()?.trim().orEmpty()
        val description = binding.etDescription.text?.toString()?.trim().orEmpty()
        val location = binding.etLocation.text?.toString()?.trim().orEmpty()
        val area = binding.etArea.text?.toString()?.trim().orEmpty()
        val city = binding.etCity.text?.toString()?.trim().orEmpty()
        val state = binding.etState.text?.toString()?.trim().orEmpty()
        val contact = binding.etContact.text?.toString()?.trim().orEmpty()
        val aboutUs = binding.etAboutUs.text?.toString()?.trim().orEmpty()
        val services = binding.etServices.text?.toString().orEmpty()
            .split(",")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
        val minBudget = binding.etMinBudget.text?.toString()?.trim()?.toDoubleOrNull()
        val maxBudget = binding.etMaxBudget.text?.toString()?.trim()?.toDoubleOrNull()

        val selectedType =
            if (binding.spEventType.selectedItemPosition > 0)
                binding.spEventType.selectedItem.toString()
            else ""

        if (eventName.isEmpty()) { binding.etEventName.error = "Required"; return }
        if (selectedType.isEmpty()) {
            Toast.makeText(this, "Please select an event type", Toast.LENGTH_SHORT).show()
            return
        }
        if (description.isEmpty()) { binding.etDescription.error = "Required"; return }
        if (imageUrls.isEmpty()) {
            Toast.makeText(this, "Please add at least 1 image", Toast.LENGTH_SHORT).show()
            return
        }
        if (location.isEmpty()) { binding.etLocation.error = "Required"; return }
        if (area.isEmpty()) { binding.etArea.error = "Required"; return }
        if (city.isEmpty()) { binding.etCity.error = "Required"; return }
        if (state.isEmpty()) { binding.etState.error = "Required"; return }
        if (!Regex("^\\d{10}$").matches(contact)) {
            binding.etContact.error = "Enter exactly 10 digits"
            return
        }
        if (aboutUs.isEmpty()) { binding.etAboutUs.error = "Required"; return }
        if (services.isEmpty()) { binding.etServices.error = "Add at least one service"; return }
        if (minBudget == null) { binding.etMinBudget.error = "Required"; return }
        if (maxBudget == null) { binding.etMaxBudget.error = "Required"; return }
        if (maxBudget < minBudget) {
            binding.etMaxBudget.error = "Must be ≥ minimum budget"
            return
        }

        val token = SessionHelper.bearer(this)
        if (token == null) {
            SessionHelper.sessionExpired(this)
            return
        }

        val request = OrganizerEventRequest(
            eventName = eventName,
            eventType = selectedType,
            description = description,
            images = imageUrls.toList(),
            location = location,
            area = area,
            city = city,
            state = state,
            contactNumber = contact,
            aboutUs = aboutUs,
            services = services,
            minBudget = minBudget,
            maxBudget = maxBudget,
            isActive = if (editingEventId != null) binding.switchActive.isChecked else null
        )

        binding.btnSave.isEnabled = false
        binding.progressBar.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val id = editingEventId
                val response =
                    if (id != null) ApiClient.apiService.updateOrganizerEvent(token, id, request)
                    else ApiClient.apiService.createOrganizerEvent(token, request)

                if (response.isSuccessful && response.body()?.success == true) {
                    Toast.makeText(
                        this@AddEventActivity,
                        if (id != null) "Event updated successfully!" else "Event created successfully!",
                        Toast.LENGTH_LONG
                    ).show()
                    finish()
                } else {
                    Toast.makeText(
                        this@AddEventActivity,
                        response.errorMessage("Failed to save event"),
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(
                    this@AddEventActivity,
                    "Connection error: ${error.message}",
                    Toast.LENGTH_LONG
                ).show()
            } finally {
                binding.btnSave.isEnabled = true
                binding.progressBar.visibility = View.GONE
            }
        }
    }
}
