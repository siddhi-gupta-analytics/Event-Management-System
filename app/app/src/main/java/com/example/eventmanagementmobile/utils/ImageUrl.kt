package com.example.eventmanagementmobile.utils

// Website se upload hui images ka URL "http://localhost:5000/uploads/x.png" hota hai.
// Emulator/phone par "localhost" ka matlab PC nahi hota, isliye host ko app ke
// server address (Constants.BASE_URL) se badal dete hain. Isse images har jagah dikhti hain.
fun String.toDeviceImageUrl(): String {
    val origin = Constants.BASE_URL.removeSuffix("/").removeSuffix("/api")
    return when {
        startsWith("http://") || startsWith("https://") ->
            Regex("^https?://[^/]+").replace(this, origin)
        startsWith("/") -> origin + this
        else -> "$origin/$this"
    }
}
