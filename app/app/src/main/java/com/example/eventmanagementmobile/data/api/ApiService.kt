package com.example.eventmanagementmobile.data.api

import com.example.eventmanagementmobile.data.model.AddToCartRequest
import com.example.eventmanagementmobile.data.model.AuthResponse
import com.example.eventmanagementmobile.data.model.CartResponse
import com.example.eventmanagementmobile.data.model.EventDetailsResponse
import com.example.eventmanagementmobile.data.model.EventsResponse
import com.example.eventmanagementmobile.data.model.LoginRequest
import com.example.eventmanagementmobile.data.model.SaveEventResponse
import com.example.eventmanagementmobile.data.model.SavedEventsResponse
import com.example.eventmanagementmobile.data.model.BookingRequest
import com.example.eventmanagementmobile.data.model.BookingResponse
import com.example.eventmanagementmobile.data.model.ProfileResponse
import com.example.eventmanagementmobile.data.model.UpdateProfileRequest
import com.example.eventmanagementmobile.data.model.ChangePasswordRequest
import com.example.eventmanagementmobile.data.model.SimpleResponse
import com.example.eventmanagementmobile.data.model.RegisterRequest
import com.example.eventmanagementmobile.data.model.NotificationsResponse
import com.example.eventmanagementmobile.data.model.PaymentRequest
import com.example.eventmanagementmobile.data.model.PaymentResponse
import com.example.eventmanagementmobile.data.model.CancelBookingResponse
import com.example.eventmanagementmobile.data.model.ReviewRequest
import com.example.eventmanagementmobile.data.model.ReviewCheckResponse
import com.example.eventmanagementmobile.data.model.ReviewSubmitResponse
import com.example.eventmanagementmobile.data.model.ForgotPasswordRequest
import com.example.eventmanagementmobile.data.model.ResetPasswordRequest
import com.example.eventmanagementmobile.data.model.OrganizerStatusRequest
import com.example.eventmanagementmobile.data.model.OrganizerStatusResponse
import com.example.eventmanagementmobile.data.model.OrganizerRegisterRequest
import com.example.eventmanagementmobile.data.model.OrganizerEventRequest
import com.example.eventmanagementmobile.data.model.OrganizerEventResponse
import com.example.eventmanagementmobile.data.model.OrganizerEventsResponse
import com.example.eventmanagementmobile.data.model.EventTypesResponse
import com.example.eventmanagementmobile.data.model.ImageUploadResponse
import com.example.eventmanagementmobile.data.model.OrganizerBookingsResponse
import com.example.eventmanagementmobile.data.model.OrganizerReplyRequest
import com.example.eventmanagementmobile.data.model.VerifyPaymentRequest
import com.example.eventmanagementmobile.data.model.OrganizerReviewsResponse
import com.example.eventmanagementmobile.data.model.OrganizerProfileResponse
import okhttp3.MultipartBody
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.Multipart
import retrofit2.http.Part
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Path
import retrofit2.http.Query

interface ApiService {

    @POST("auth/login/user")
    suspend fun loginUser(
        @Body request: LoginRequest
    ): Response<AuthResponse>

    @POST("auth/login/organizer")
    suspend fun loginOrganizer(
        @Body request: LoginRequest
    ): Response<AuthResponse>

    @POST("auth/login/admin")
    suspend fun loginAdmin(
        @Body request: LoginRequest
    ): Response<AuthResponse>

    @GET("user/events")
    suspend fun getEvents(
        @Query("search") search: String? = null,
        @Query("city") city: String? = null,
        @Query("state") state: String? = null,
        @Query("eventType") eventType: String? = null
    ): Response<EventsResponse>

    @GET("user/events/{eventId}")
    suspend fun getEventById(
        @Path("eventId") eventId: String
    ): Response<EventDetailsResponse>

    @POST("cart/add")
    suspend fun addToCart(
        @Header("Authorization") token: String,
        @Body request: AddToCartRequest
    ): Response<CartResponse>

    @GET("cart")
    suspend fun getCart(
        @Header("Authorization") token: String
    ): Response<CartResponse>

    @DELETE("cart/remove/{eventId}")
    suspend fun removeFromCart(
        @Header("Authorization") token: String,
        @Path("eventId") eventId: String
    ): Response<CartResponse>

    @DELETE("cart/clear")
    suspend fun clearCart(
        @Header("Authorization") token: String
    ): Response<CartResponse>

    @PUT("user/save-event/{eventId}")
    suspend fun saveEvent(
        @Header("Authorization") token: String,
        @Path("eventId") eventId: String
    ): Response<SaveEventResponse>

    @GET("user/saved-events")
    suspend fun getSavedEvents(
        @Header("Authorization") token: String
    ): Response<SavedEventsResponse>

    @POST("user/bookings")
    suspend fun createBooking(
        @Header("Authorization") token: String,
        @Body request: BookingRequest
    ): Response<BookingResponse>

    @GET("user/bookings")
    suspend fun getMyBookings(
        @Header("Authorization") token: String
    ): Response<BookingResponse>

    @PUT("user/bookings/{id}/payment")
    suspend fun submitPayment(
        @Header("Authorization") token: String,
        @Path("id") bookingId: String,
        @Body request: PaymentRequest
    ): Response<PaymentResponse>

    @PUT("user/bookings/{id}/cancel")
    suspend fun cancelBooking(
        @Header("Authorization") token: String,
        @Path("id") bookingId: String
    ): Response<CancelBookingResponse>

    @GET("reviews/check/{bookingId}")
    suspend fun checkReview(
        @Header("Authorization") token: String,
        @Path("bookingId") bookingId: String
    ): Response<ReviewCheckResponse>

    @POST("reviews")
    suspend fun submitReview(
        @Header("Authorization") token: String,
        @Body request: ReviewRequest
    ): Response<ReviewSubmitResponse>

    @GET("user/profile")
    suspend fun getProfile(
        @Header("Authorization") token: String
    ): Response<ProfileResponse>

    @PUT("user/profile")
    suspend fun updateProfile(
        @Header("Authorization") token: String,
        @Body request: UpdateProfileRequest
    ): Response<ProfileResponse>

    @PUT("user/change-password")
    suspend fun changePassword(
        @Header("Authorization") token: String,
        @Body request: ChangePasswordRequest
    ): Response<SimpleResponse>

    @POST("auth/register/user")
    suspend fun registerUser(
        @Body request: RegisterRequest
    ): Response<AuthResponse>

    @GET("notifications")
    suspend fun getNotifications(
        @Header("Authorization") token: String
    ): Response<NotificationsResponse>

    @PUT("notifications/{id}/read")
    suspend fun markNotificationRead(
        @Header("Authorization") token: String,
        @Path("id") id: String
    ): Response<SimpleResponse>

    @PUT("notifications/read-all")
    suspend fun markAllNotificationsRead(
        @Header("Authorization") token: String
    ): Response<SimpleResponse>

    @POST("auth/register/organizer")
    suspend fun registerOrganizer(
        @Body request: OrganizerRegisterRequest
    ): Response<AuthResponse>

    @POST("auth/organizer-status")
    suspend fun organizerStatus(
        @Body request: OrganizerStatusRequest
    ): Response<OrganizerStatusResponse>

    @POST("auth/forgot-password")
    suspend fun forgotPassword(
        @Body request: ForgotPasswordRequest
    ): Response<SimpleResponse>

    @POST("auth/reset-password")
    suspend fun resetPassword(
        @Body request: ResetPasswordRequest
    ): Response<SimpleResponse>

    // ===================== ORGANIZER =====================

    @GET("organizer/events")
    suspend fun getOrganizerEvents(
        @Header("Authorization") token: String
    ): Response<OrganizerEventsResponse>

    @GET("organizer/events/{id}")
    suspend fun getOrganizerEvent(
        @Header("Authorization") token: String,
        @Path("id") eventId: String
    ): Response<OrganizerEventResponse>

    @POST("organizer/events")
    suspend fun createOrganizerEvent(
        @Header("Authorization") token: String,
        @Body request: OrganizerEventRequest
    ): Response<OrganizerEventResponse>

    @PUT("organizer/events/{id}")
    suspend fun updateOrganizerEvent(
        @Header("Authorization") token: String,
        @Path("id") eventId: String,
        @Body request: OrganizerEventRequest
    ): Response<OrganizerEventResponse>

    @DELETE("organizer/events/{id}")
    suspend fun deleteOrganizerEvent(
        @Header("Authorization") token: String,
        @Path("id") eventId: String
    ): Response<SimpleResponse>

    @GET("organizer/event-types")
    suspend fun getEventTypes(): Response<EventTypesResponse>

    @Multipart
    @POST("organizer/events/upload-image")
    suspend fun uploadEventImage(
        @Header("Authorization") token: String,
        @Part image: MultipartBody.Part
    ): Response<ImageUploadResponse>

    @GET("organizer/bookings")
    suspend fun getOrganizerBookings(
        @Header("Authorization") token: String
    ): Response<OrganizerBookingsResponse>

    @PUT("organizer/bookings/{id}/accept")
    suspend fun acceptBooking(
        @Header("Authorization") token: String,
        @Path("id") bookingId: String,
        @Body request: OrganizerReplyRequest
    ): Response<SimpleResponse>

    @PUT("organizer/bookings/{id}/reject")
    suspend fun rejectBooking(
        @Header("Authorization") token: String,
        @Path("id") bookingId: String,
        @Body request: OrganizerReplyRequest
    ): Response<SimpleResponse>

    @PUT("organizer/bookings/{id}/approve-cancellation")
    suspend fun approveCancellation(
        @Header("Authorization") token: String,
        @Path("id") bookingId: String
    ): Response<SimpleResponse>

    @PUT("organizer/bookings/{id}/reject-cancellation")
    suspend fun rejectCancellation(
        @Header("Authorization") token: String,
        @Path("id") bookingId: String,
        @Body request: OrganizerReplyRequest
    ): Response<SimpleResponse>

    @PUT("organizer/bookings/{id}/verify-payment")
    suspend fun verifyPayment(
        @Header("Authorization") token: String,
        @Path("id") bookingId: String,
        @Body request: VerifyPaymentRequest
    ): Response<SimpleResponse>

    @GET("organizer/reviews")
    suspend fun getOrganizerReviews(
        @Header("Authorization") token: String
    ): Response<OrganizerReviewsResponse>

    @GET("organizer/profile")
    suspend fun getOrganizerProfile(
        @Header("Authorization") token: String
    ): Response<OrganizerProfileResponse>

    @PUT("organizer/change-password")
    suspend fun organizerChangePassword(
        @Header("Authorization") token: String,
        @Body request: ChangePasswordRequest
    ): Response<SimpleResponse>
}
