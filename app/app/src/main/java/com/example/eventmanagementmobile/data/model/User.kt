package com.example.eventmanagementmobile.data.model

data class LoginRequest(
    val email: String,
    val password: String
)

data class LoggedInUser(
    val id: String,
    val name: String? = null,
    val companyName: String? = null,
    val ownerName: String? = null,
    val email: String,
    val phone: String? = null,
    val city: String? = null,
    val state: String? = null,
    val role: String? = null,
    val verificationStatus: String? = null
)

data class AuthResponse(
    val success: Boolean,
    val message: String,
    val token: String? = null,
    val user: LoggedInUser? = null,
    val organizer: LoggedInUser? = null,
    val admin: LoggedInUser? = null
)