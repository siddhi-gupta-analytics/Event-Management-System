package com.example.eventmanagementmobile.data.model

data class BookingRequest(
    val eventId: String,
    val name: String,
    val email: String,
    val phone: String,
    val eventDate: String,
    val eventTime: String,
    val eventType: String,
    val totalPeople: Int,
    val budget: Double,
    val area: String? = null,
    val description: String? = null
)

data class BookingResponse(
    val success: Boolean,
    val message: String? = null,
    val booking: Booking? = null,
    val bookings: List<Booking> = emptyList()
)

data class Booking(
    val id: String,
    val eventId: BookingEventRef? = null,
    val organizerId: BookingOrganizerRef? = null,
    val userName: String? = null,
    val userEmail: String? = null,
    val userPhone: String? = null,
    val eventDate: String? = null,
    val eventTime: String? = null,
    val eventType: String? = null,
    val totalPeople: Int? = null,
    val budget: Double? = null,
    val finalAmount: Double? = null,
    val description: String? = null,
    val bookingStatus: String? = null,
    val organizerReply: String? = null,
    val paymentMethod: String? = null,
    val paymentStatus: String? = null,
    val paymentReference: String? = null,
    val createdAt: String? = null
)

data class PaymentRequest(
    val paymentMethod: String,
    val paymentReference: String? = ""
)

data class PaymentResponse(
    val success: Boolean,
    val message: String? = null
)

data class CancelBookingResponse(
    val success: Boolean,
    val message: String? = null
)

data class BookingEventRef(
    val id: String? = null,
    val eventName: String? = null,
    val eventType: String? = null,
    val location: String? = null,
    val city: String? = null,
    val state: String? = null
)

data class BookingOrganizerRef(
    val id: String? = null,
    val companyName: String? = null,
    val phone: String? = null,
    val email: String? = null
)