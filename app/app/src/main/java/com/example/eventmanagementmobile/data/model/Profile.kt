package com.example.eventmanagementmobile.data.model

data class ProfileResponse(
    val success: Boolean,
    val message: String? = null,
    val user: UserProfile? = null
)

data class UserProfile(
    val id: String,
    val name: String? = null,
    val email: String? = null,
    val phone: String? = null,
    val city: String? = null,
    val state: String? = null,
    val role: String? = null,
    val accountStatus: String? = null,
    val createdAt: String? = null
)

data class UpdateProfileRequest(
    val name: String,
    val phone: String,
    val city: String,
    val state: String
)

data class ChangePasswordRequest(
    val currentPassword: String,
    val newPassword: String,
    val confirmPassword: String
)

data class SimpleResponse(
    val success: Boolean,
    val message: String? = null
)