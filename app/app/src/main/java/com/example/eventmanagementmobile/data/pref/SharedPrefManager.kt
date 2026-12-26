package com.example.eventmanagementmobile.data.pref

import android.content.Context
import com.example.eventmanagementmobile.utils.Constants

class SharedPrefManager(context: Context) {

    private val preferences = context.getSharedPreferences(
        Constants.PREF_NAME,
        Context.MODE_PRIVATE
    )

    fun saveLogin(token: String, userId: String, role: String) {
        preferences.edit()
            .putString(Constants.PREF_KEY_TOKEN, token)
            .putString(Constants.PREF_KEY_USER_ID, userId)
            .putString(Constants.PREF_KEY_USER_ROLE, role)
            .putBoolean(Constants.PREF_KEY_IS_LOGGED_IN, true)
            .apply()
    }

    fun getToken(): String? {
        return preferences.getString(Constants.PREF_KEY_TOKEN, null)
    }

    fun getUserId(): String? {
        return preferences.getString(Constants.PREF_KEY_USER_ID, null)
    }

    fun getUserRole(): String? {
        return preferences.getString(Constants.PREF_KEY_USER_ROLE, null)
    }

    fun isLoggedIn(): Boolean {
        return preferences.getBoolean(Constants.PREF_KEY_IS_LOGGED_IN, false)
    }

    fun logout() {
        preferences.edit().clear().apply()
    }
}