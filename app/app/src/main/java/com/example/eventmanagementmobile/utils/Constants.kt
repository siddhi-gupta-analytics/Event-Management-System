package com.example.eventmanagementmobile.utils

import android.os.Build

object Constants {

    // ---------------------------------------------------------------
    // API Base URL - EMULATOR aur REAL PHONE dono ek hi code se chalenge.
    //
    // Emulator      -> 10.0.2.2 (emulator ka PC ke liye special address)
    // Real phone    -> localhost, USB cable ke saath.
    //                  Phone USB se lagane ke baad PC ke terminal me
    //                  EK BAAR ye command chalao:
    //                      adb reverse tcp:5000 tcp:5000
    //                  (phone dobara connect kare to phir chalana)
    //
    // Agar USB nahi balki WiFi se chalana ho to PC_WIFI_IP badlo
    // (PC aur phone same WiFi par ho) aur USE_WIFI_FOR_PHONE = true karo.
    // ---------------------------------------------------------------
    //private const val USE_WIFI_FOR_PHONE = true
   // private const val PC_WIFI_IP = "192.168.29.147"
   //private const val PC_WIFI_IP = "192.168.29.155"
    //private const val EMULATOR_URL = "http://10.0.2.2:5000/api/"
    //private const val USB_PHONE_URL = "http://localhost:5000/api/"
    //private const val WIFI_PHONE_URL = "http://$PC_WIFI_IP:5000/api/"

    private const val USE_WIFI_FOR_PHONE = true

    private const val PC_WIFI_IP = "172.20.10.2"

    private const val EMULATOR_URL = "http://10.0.2.2:5000/api/"
    private const val USB_PHONE_URL = "http://localhost:5000/api/"
    private const val WIFI_PHONE_URL = "http://$PC_WIFI_IP:5000/api/"



    private fun isEmulator(): Boolean {
        return Build.FINGERPRINT.startsWith("generic") ||
            Build.FINGERPRINT.contains("emulator") ||
            Build.FINGERPRINT.contains("sdk_gphone") ||
            Build.MODEL.contains("Emulator") ||
            Build.MODEL.contains("Android SDK built for") ||
            Build.MANUFACTURER.contains("Genymotion") ||
            Build.HARDWARE.contains("goldfish") ||
            Build.HARDWARE.contains("ranchu") ||
            Build.PRODUCT.contains("sdk_gphone") ||
            Build.PRODUCT.contains("emulator")
    }

    val BASE_URL: String
        get() = when {
            isEmulator() -> EMULATOR_URL
            USE_WIFI_FOR_PHONE -> WIFI_PHONE_URL
            else -> USB_PHONE_URL
        }

    // Shared Preferences
    const val PREF_NAME = "event_management_pref"
    const val PREF_KEY_TOKEN = "token"
    const val PREF_KEY_USER_ID = "user_id"
    const val PREF_KEY_USER_ROLE = "user_role"
    const val PREF_KEY_IS_LOGGED_IN = "is_logged_in"
}
