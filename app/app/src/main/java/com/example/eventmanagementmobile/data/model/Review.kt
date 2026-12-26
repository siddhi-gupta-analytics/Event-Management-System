package com.example.eventmanagementmobile.data.model

data class ReviewRequest(
    val organizerId: String,
    val eventId: String,
    val bookingId: String,
    val rating: Int,
    val review: String? = ""
)

data class ReviewInfo(
    val id: String? = null,
    val rating: Int? = null,
    val review: String? = null
)

data class ReviewCheckResponse(
    val success: Boolean,
    val message: String? = null,
    val hasReviewed: Boolean = false,
    val review: ReviewInfo? = null
)

data class ReviewSubmitResponse(
    val success: Boolean,
    val message: String? = null,
    val review: ReviewInfo? = null
)
