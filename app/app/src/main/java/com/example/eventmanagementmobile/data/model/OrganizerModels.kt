package com.example.eventmanagementmobile.data.model

// ---------- Events ----------
data class OrganizerEvent(
    val id: String,
    val eventName: String = "",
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
    val isActive: Boolean = true,
    val bookingCount: Int? = null
)

data class OrganizerEventsResponse(
    val success: Boolean,
    val message: String? = null,
    val count: Int? = null,
    val events: List<OrganizerEvent> = emptyList()
)

data class OrganizerEventResponse(
    val success: Boolean,
    val message: String? = null,
    val event: OrganizerEvent? = null
)

data class OrganizerEventRequest(
    val eventName: String,
    val eventType: String,
    val description: String,
    val images: List<String>,
    val location: String,
    val area: String,
    val city: String,
    val state: String,
    val contactNumber: String,
    val aboutUs: String,
    val services: List<String>,
    val minBudget: Double,
    val maxBudget: Double,
    val isActive: Boolean? = null
)

data class EventTypeItem(
    val id: String? = null,
    val name: String,
    val isActive: Boolean = true
)

data class EventTypesResponse(
    val success: Boolean,
    val message: String? = null,
    val eventTypes: List<EventTypeItem> = emptyList()
)

data class ImageUploadResponse(
    val success: Boolean,
    val message: String? = null,
    val imageUrl: String? = null
)

// ---------- Bookings ----------
data class OrganizerBookingUser(
    val id: String? = null,
    val name: String? = null,
    val email: String? = null,
    val phone: String? = null,
    val city: String? = null,
    val state: String? = null
)

data class OrganizerBookingEvent(
    val id: String? = null,
    val eventName: String? = null,
    val eventType: String? = null,
    val location: String? = null,
    val area: String? = null,
    val city: String? = null,
    val state: String? = null
)

data class OrganizerBooking(
    val id: String,
    val user: OrganizerBookingUser? = null,
    val event: OrganizerBookingEvent? = null,
    val eventDate: String? = null,
    val eventTime: String? = null,
    val eventType: String? = null,
    val totalPeople: Int? = null,
    val budget: Double? = null,
    val finalAmount: Double? = null,
    val description: String? = null,
    val bookingStatus: String? = null,
    val organizerReply: String? = null,
    val cancellationReason: String? = null,
    val paymentMethod: String? = null,
    val paymentStatus: String? = null,
    val paymentReference: String? = null,
    val createdAt: String? = null
)

data class OrganizerBookingsResponse(
    val success: Boolean,
    val message: String? = null,
    val count: Int? = null,
    val bookings: List<OrganizerBooking> = emptyList()
)

data class OrganizerReplyRequest(
    val organizerReply: String
)

data class VerifyPaymentRequest(
    val paymentStatus: String
)

// ---------- Reviews ----------
data class OrganizerRatingSummary(
    val average: Double? = null,
    val total: Int? = null
)

data class OrganizerReview(
    val id: String,
    val userName: String? = null,
    val rating: Int = 0,
    val review: String? = null,
    val eventName: String? = null,
    val createdAt: String? = null
)

data class OrganizerReviewsResponse(
    val success: Boolean,
    val message: String? = null,
    val organizerRating: OrganizerRatingSummary? = null,
    val reviews: List<OrganizerReview> = emptyList()
)

// ---------- Profile ----------
data class OrganizerProfile(
    val id: String? = null,
    val companyName: String? = null,
    val ownerName: String? = null,
    val email: String? = null,
    val phone: String? = null,
    val city: String? = null,
    val state: String? = null,
    val verificationStatus: String? = null,
    val totalEvents: Int? = null,
    val totalBookings: Int? = null,
    val createdAt: String? = null
)

data class OrganizerProfileResponse(
    val success: Boolean,
    val message: String? = null,
    val organizer: OrganizerProfile? = null
)
