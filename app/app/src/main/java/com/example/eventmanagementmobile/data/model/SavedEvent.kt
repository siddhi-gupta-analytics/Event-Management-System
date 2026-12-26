package com.example.eventmanagementmobile.data.model

data class SaveEventResponse(
    val success: Boolean,
    val message: String? = null,
    val saved: Boolean? = null
)

data class SavedEventsResponse(
    val success: Boolean,
    val message: String? = null,
    val count: Int? = null,
    val events: List<Event> = emptyList()
)