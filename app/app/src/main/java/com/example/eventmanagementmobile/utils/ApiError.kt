package com.example.eventmanagementmobile.utils

import org.json.JSONObject
import retrofit2.Response

// Backend jab 400/401/403/409 deta hai tab response.body() null hota hai.
// Ye function errorBody se asli "message" nikalta hai.
fun <T> Response<T>.errorMessage(default: String): String {
    return try {
        val raw = errorBody()?.string()
        if (raw.isNullOrEmpty()) default
        else JSONObject(raw).optString("message", default).ifEmpty { default }
    } catch (e: Exception) {
        default
    }
}
