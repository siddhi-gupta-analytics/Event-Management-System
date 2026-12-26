package com.example.eventmanagementmobile.data.model

data class ForgotPasswordRequest(
    val email: String,
    val role: String
)

data class ResetPasswordRequest(
    val email: String,
    val role: String,
    val otp: String,
    val newPassword: String,
    val confirmPassword: String
)

data class OrganizerStatusRequest(
    val email: String
)

data class OrganizerStatusResponse(
    val success: Boolean,
    val message: String? = null,
    val companyName: String? = null,
    val accountStatus: String? = null,
    val rejectionReason: String? = null
)

data class OrganizerRegisterRequest(
    val companyName: String,
    val ownerName: String,
    val email: String,
    val phone: String,
    val password: String,
    val confirmPassword: String,
    val city: String,
    val state: String
)
