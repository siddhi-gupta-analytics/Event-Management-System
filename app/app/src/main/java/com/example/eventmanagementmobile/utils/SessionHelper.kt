package com.example.eventmanagementmobile.utils

import android.app.Activity
import android.content.Intent
import android.widget.Toast
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.ui.auth.LoginActivity

object SessionHelper {

    // Logout: saved login hatao aur Login screen par bhejo (back dabane par wapas na aaye)
    fun logout(activity: Activity) {
        SharedPrefManager(activity).logout()
        val intent = Intent(activity, LoginActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        activity.startActivity(intent)
        activity.finish()
    }

    // Token expire (401) hone par
    fun sessionExpired(activity: Activity) {
        Toast.makeText(activity, "Session expired. Please login again.", Toast.LENGTH_LONG).show()
        logout(activity)
    }

    // "Bearer xxx" token ya null (login nahi hai)
    fun bearer(activity: Activity): String? {
        val token = SharedPrefManager(activity).getToken()
        return if (token.isNullOrBlank()) null else "Bearer $token"
    }
}
