package com.example.eventmanagementmobile.data.model

data class Event(
    val id: String,
    val organizerId: String? = null,
    val companyName: String? = null,
    val eventName: String,
    val eventType: String? = null,
    val description: String? = null,
    val images: List<String> = emptyList(),
    val location: String? = null,
    val area: String? = null,
    val city: String? = null,
    val state: String? = null,
    val contactNumber: String? = null,
    val aboutUs: String? = null,
    val services: List<String> = emptyList(),
    val minBudget: Double? = null,
    val maxBudget: Double? = null,
    val averageRating: Double? = null,
    val totalReviews: Int? = null,
    val organizer: EventOrganizer? = null
)

data class EventOrganizer(
    val id: String? = null,
    val companyName: String? = null,
    val ownerName: String? = null,
    val phone: String? = null,
    val email: String? = null
)

data class EventsResponse(
    val success: Boolean,
    val message: String? = null,
    val count: Int? = null,
    val events: List<Event> = emptyList()
)