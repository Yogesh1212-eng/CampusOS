import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VerifyOTP from "./pages/VerifyOTP";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Clubs from "./pages/Clubs";
import ClubDetail from "./pages/ClubDetail";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import CampusMap from "./pages/CampusMap";
import Notices from "./pages/Notices";
import AcademicHub from "./pages/AcademicHub";
import FacultyHub from "./pages/FacultyHub";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
      <ScrollToTop />
        <div className="min-h-screen flex flex-col relative">
          {/* 3D Animated Orbs, Glass Ring & Grid behind frosted glass */}
          <div className="campus-bg-canvas" aria-hidden="true">
            <div className="bg-grid-pattern" />
            <div className="sphere-3d-red -top-24 -left-24" />
            <div className="sphere-3d-blue top-12 -right-24" />
            <div className="glass-ring-3d top-24 left-1/2 -translate-x-1/2" />
            <div className="sphere-3d-blue -bottom-32 left-1/4" />
            <div className="sphere-3d-red -bottom-24 right-8" />
          </div>

          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/clubs" element={<Clubs />} />
              <Route path="/clubs/:identifier" element={<ClubDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/verify-otp" element={<VerifyOTP />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/:identifier" element={<EventDetail />} />
              <Route path="/map" element={<CampusMap />} />
              <Route path="/notices" element={<Notices />} />
              <Route path="/academics" element={<AcademicHub />} />
              <Route path="/faculty" element={<FacultyHub />} />

            </Routes>
          </main>
          <Footer />

        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;