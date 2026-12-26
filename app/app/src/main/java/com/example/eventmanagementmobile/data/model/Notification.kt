package com.example.eventmanagementmobile.data.model

data class NotificationsResponse(
    val success: Boolean,
    val message: String? = null,
    val count: Int? = null,
    val notifications: List<AppNotification> = emptyList()
)

data class AppNotification(
    val id: String,
    val title: String,
    val message: String,
    val type: String? = null,
    val isRead: Boolean = false,
    val bookingId: String? = null,
    val eventId: String? = null,
    val createdAt: String? = null
)