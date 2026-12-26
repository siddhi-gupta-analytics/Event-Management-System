package com.example.eventmanagementmobile.data.model

data class CartResponse(
    val success: Boolean,
    val message: String? = null,
    val cart: CartData? = null
)

data class CartData(
    val id: String,
    val itemCount: Int? = null,
    val items: List<CartItem>? = null
)

data class CartItem(
    val id: String,
    val eventName: String? = null,
    val eventType: String? = null,
    val location: String? = null,
    val city: String? = null,
    val state: String? = null,
    val minBudget: Double? = null,
    val maxBudget: Double? = null,
    val images: List<String> = emptyList(),
    val addedAt: String? = null
)