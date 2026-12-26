package com.example.eventmanagementmobile.data.model

data class RegisterRequest(
    val name: String,
    val email: String,
    val phone: String,
    val password: String,
    val confirmPassword: String,
    val city: String,
    val state: String
)