package com.example.eventmanagementmobile.data.model

import com.google.gson.annotations.SerializedName

data class EventDetailsResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("event") val event: Event,
    @SerializedName("message") val message: String? = null
)