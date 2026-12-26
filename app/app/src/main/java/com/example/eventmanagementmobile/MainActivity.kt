package com.example.eventmanagementmobile

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.ui.auth.LoginActivity
import com.example.eventmanagementmobile.ui.user.UserDashboardActivity
import com.example.eventmanagementmobile.ui.organizer.OrganizerDashboardActivity

class MainActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val sharedPrefManager = SharedPrefManager(this)

        val role = sharedPrefManager.getUserRole()

        if (sharedPrefManager.isLoggedIn() && role == "user") {
            startActivity(Intent(this, UserDashboardActivity::class.java))
        } else if (sharedPrefManager.isLoggedIn() && role == "organizer") {
            startActivity(Intent(this, OrganizerDashboardActivity::class.java))
        } else {
            startActivity(Intent(this, LoginActivity::class.java))
        }

        finish()
    }
}