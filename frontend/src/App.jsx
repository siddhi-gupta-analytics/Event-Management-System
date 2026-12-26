    import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
    import { useAuth } from "./context/AuthContext";
    import Login from "./pages/auth/Login";
    import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import OrganizerStatus from "./pages/auth/OrganizerStatus";
    import UserDashboard from "./pages/user/UserDashboard";
    import EventDetails from "./pages/user/EventDetails";
    import BookingForm from "./pages/user/BookingForm";
    import MyBookings from "./pages/user/MyBookings";
    import UserProfile from "./pages/user/UserProfile";
    import SavedEvents from "./pages/user/SavedEvents";
    import Cart from "./pages/user/Cart";
    import Payment from "./pages/user/Payment";
    import WriteReview from "./pages/user/WriteReview";
    import OrganizerDashboard from "./pages/organizer/OrganizerDashboard";
    import AddEvent from "./pages/organizer/AddEvent";
    import ManageEvents from "./pages/organizer/ManageEvents";
    import BookingRequests from "./pages/organizer/BookingRequests";
    import OrganizerProfile from "./pages/organizer/OrganizerProfile";
    import OrganizerReviews from "./pages/organizer/OrganizerReviews";
    import PaymentPage from "./pages/user/PaymentPage";
    import PaymentReceipt from "./pages/user/PaymentReceipt";
import Notifications from "./pages/organizer/Notifications";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageOrganizers from "./pages/admin/ManageOrganizers";
import ManageUsers from "./pages/admin/ManageUsers";
import AllBookings from "./pages/admin/AllBookings";
import AllReviews from "./pages/admin/AllReviews";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminProfile from "./pages/admin/AdminProfile";
import ManageEventTypes from "./pages/admin/ManageEventTypes";

    function DashboardPlaceholder({ title, description }) {
      const { user, logout } = useAuth();
      const navigate = useNavigate();


      const handleLogout = () => {
        logout();
        navigate("/login");
      };


      return (
        <main className="min-h-screen bg-[#fffaf8] p-6 sm:p-10">
          <section className="mx-auto max-w-4xl rounded-3xl border border-[#f2d9e6] bg-white p-8 shadow-xl shadow-rose-100">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-[#bf5b88]">
                  Welcome back
                </p>


                <h1 className="mt-2 text-3xl font-bold text-[#3d2b3d]">
                  {title}
                </h1>


                <p className="mt-3 text-slate-600">{description}</p>


                <p className="mt-5 text-sm text-slate-500">
                  Logged in as:{" "}
                  <span className="font-semibold">{user?.email}</span>
                </p>
              </div>


              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl bg-[#fff1f4] px-5 py-3 font-bold text-[#bf5b88] transition hover:bg-[#fce0e9]"
              >
                Logout
              </button>
            </div>
          </section>
        </main>
      );
    }


    function App() {
      const { user, loading, isAuthenticated } = useAuth();


      if (loading) {
        return (
          <div className="flex min-h-screen items-center justify-center bg-[#fffaf8]">
            <p className="text-lg font-medium text-[#52384f]">Loading...</p>
          </div>
        );
      }


      const getDashboardPath = () => {
        if (user?.role === "admin") return "/admin";
        if (user?.role === "organizer") return "/organizer";
        return "/user";
      };


      return (
        <Routes>
          {/* Authentication routes */}
          <Route
            path="/login"
            element={
              isAuthenticated ? (
                <Navigate to={getDashboardPath()} replace />
              ) : (
                <Login />
              )
            }
          />


          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/organizer-status" element={<OrganizerStatus />} />

          <Route
            path="/register"
            element={
              isAuthenticated ? (
                <Navigate to={getDashboardPath()} replace />
              ) : (
                <Register />
              )
            }
          />


          {/* User routes */}
          <Route
            path="/user"
            element={
              isAuthenticated ? <UserDashboard /> : <Navigate to="/login" replace />
            }
          />


          <Route
            path="/user/events/:id"
            element={
              isAuthenticated ? <EventDetails /> : <Navigate to="/login" replace />
            }
          />


          <Route
            path="/user/events/:id/book"
            element={
              isAuthenticated ? <BookingForm /> : <Navigate to="/login" replace />
            }
          />

    <Route
      path="/user/bookings/:bookingId/receipt"
      element={
        isAuthenticated ? <PaymentReceipt /> : <Navigate to="/login" replace />
      }
    />
          <Route
            path="/user/bookings"
            element={
              isAuthenticated ? <MyBookings /> : <Navigate to="/login" replace />
            }
          />

<Route
  path="/admin/notifications"
  element={
    isAuthenticated ? <AdminNotifications /> : <Navigate to="/login" replace />
  }
/>
          <Route
            path="/user/bookings/:bookingId/payment"
            element={
              isAuthenticated ? <Payment /> : <Navigate to="/login" replace />
            }
          />



    <Route 
    path="/user/reviews/write/:bookingId"
    element={ 
      isAuthenticated ? <WriteReview /> : <Navigate to="/login" replace /> 
    } 
  />
          <Route
            path="/user/profile"
            element={
              isAuthenticated ? <UserProfile /> : <Navigate to="/login" replace />
            }
          />



          <Route
            path="/user/saved-events"
            element={
              isAuthenticated ? <SavedEvents /> : <Navigate to="/login" replace />
            }
          />

            <Route
  path="/organizer/notifications"
  element={
    isAuthenticated ? <Notifications /> : <Navigate to="/login" replace />
  }
/>
          <Route
  path="/admin/profile"
  element={
    isAuthenticated ? <AdminProfile /> : <Navigate to="/login" replace />
  }
/>

          <Route
            path="/user/cart"
            element={
              isAuthenticated ? <Cart /> : <Navigate to="/login" replace />
            }
          />
        
        <Route
  path="/admin/event-types"
  element={
    isAuthenticated ? <ManageEventTypes /> : <Navigate to="/login" replace />
  }
/>

          {/* Organizer routes */}
          <Route
            path="/organizer"
            element={
              isAuthenticated ? <OrganizerDashboard /> : <Navigate to="/login" replace />
            }
          />


          <Route
            path="/organizer/events"
            element={
              isAuthenticated ? <ManageEvents /> : <Navigate to="/login" replace />
            }
          />


          <Route
            path="/organizer/bookings"
            element={
              isAuthenticated ? <BookingRequests /> : <Navigate to="/login" replace />
            }
          />


          <Route
            path="/organizer/reviews"
            element={
              isAuthenticated ? <OrganizerReviews /> : <Navigate to="/login" replace />
            }
          />


          <Route
            path="/organizer/profile"
            element={
              isAuthenticated ? <OrganizerProfile /> : <Navigate to="/login" replace />
            }
          />


          <Route
            path="/organizer/events/add"
            element={
              isAuthenticated ? <AddEvent /> : <Navigate to="/login" replace />
            }
          />


          {/* Edit Event Route */}
          <Route
            path="/organizer/events/:id/edit"
            element={
              isAuthenticated ? <AddEvent /> : <Navigate to="/login" replace />
            }
          />


          {/* Temporary admin route */}
          <Route
  path="/admin"
  element={
    isAuthenticated ? <AdminDashboard /> : <Navigate to="/login" replace />
  }
/>

<Route
  path="/admin/organizers"
  element={
    isAuthenticated ? <ManageOrganizers /> : <Navigate to="/login" replace />
  }
/>

<Route
  path="/admin/users"
  element={
    isAuthenticated ? <ManageUsers /> : <Navigate to="/login" replace />
  }
/>

<Route
  path="/admin/bookings"
  element={
    isAuthenticated ? <AllBookings /> : <Navigate to="/login" replace />
  }
/>

<Route
  path="/admin/reviews"
  element={
    isAuthenticated ? <AllReviews /> : <Navigate to="/login" replace />
  }
/>
          {/* Default route */}
          <Route
            path="/"
            element={
              <Navigate
                to={isAuthenticated ? getDashboardPath() : "/login"}
                replace
              />
            }
          />


          {/* Unknown routes */}
          <Route
            path="*"
            element={
              <Navigate
                to={isAuthenticated ? getDashboardPath() : "/login"}
                replace
              />
            }
          />
        </Routes>
      );
    }


    export default App;