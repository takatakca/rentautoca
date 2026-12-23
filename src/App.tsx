import { Suspense, lazy } from "react";
import { GlobalPreferences } from "@/components/GlobalPreferences";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { RouteMeta } from "@/components/seo/RouteMeta";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Loader2 } from "lucide-react";
import Home from "./pages/Home";

const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const Explore = lazy(() => import("./pages/Explore"));
const Trips = lazy(() => import("./pages/Trips"));
const TripDetail = lazy(() => import("./pages/TripDetail"));
const Checkout = lazy(() => import("./pages/Checkout"));
const TripCheckIn = lazy(() => import("./pages/TripCheckIn"));
const TripCheckOut = lazy(() => import("./pages/TripCheckOut"));
const ReportIssue = lazy(() => import("./pages/ReportIssue"));
const Messages = lazy(() => import("./pages/Messages"));
const HostDashboard = lazy(() => import("./pages/HostDashboard"));
const HostOnboarding = lazy(() => import("./pages/HostOnboarding"));
const HostCars = lazy(() => import("./pages/HostCars"));
const HostCarNew = lazy(() => import("./pages/HostCarNew"));
const HostCarEdit = lazy(() => import("./pages/HostCarEdit"));
const HostVehicleDocuments = lazy(() => import("./pages/HostVehicleDocuments"));
const AdminPanel = lazy(() => import("./pages/AdminPanel"));
const AdminLaunchChecklist = lazy(() => import("./pages/AdminLaunchChecklist"));
const AdminVehicleReviews = lazy(() => import("./pages/AdminVehicleReviews"));
const AdminTripIncidents = lazy(() => import("./pages/AdminTripIncidents"));
const AdminCancellations = lazy(() => import("./pages/AdminCancellations"));
const AdminSettlements = lazy(() => import("./pages/AdminSettlements"));
const AdminSupport = lazy(() => import("./pages/AdminSupport"));
const AdminPrivacyRequests = lazy(() => import("./pages/AdminPrivacyRequests"));
const BecomeHost = lazy(() => import("./pages/BecomeHost"));
const Profile = lazy(() => import("./pages/Profile"));
const More = lazy(() => import("./pages/More"));
const CarListing = lazy(() => import("./pages/CarListing"));
const Favorites = lazy(() => import("./pages/Favorites"));
const Terms = lazy(() => import("./pages/legal/Terms"));
const Privacy = lazy(() => import("./pages/legal/Privacy"));
const PrivacyCenter = lazy(() => import("./pages/legal/PrivacyCenter"));
const Insurance = lazy(() => import("./pages/legal/Insurance"));
const CancellationPolicy = lazy(() => import("./pages/legal/CancellationPolicy"));
const Help = lazy(() => import("./pages/legal/Help"));
const HowItWorks = lazy(() => import("./pages/marketing/HowItWorks"));
const ForHosts = lazy(() => import("./pages/marketing/ForHosts"));
const AirportRentals = lazy(() => import("./pages/marketing/AirportRentals"));
const MonthlyRentals = lazy(() => import("./pages/marketing/MonthlyRentals"));
const ElectricVehicles = lazy(() => import("./pages/marketing/ElectricVehicles"));
const LuxuryRentals = lazy(() => import("./pages/marketing/LuxuryRentals"));
const Safety = lazy(() => import("./pages/marketing/Safety"));
const Tracking = lazy(() => import("./pages/marketing/Tracking"));
const DashboardLayout = lazy(() => import("./components/dashboard/DashboardLayout"));
const DashboardOverview = lazy(() => import("./pages/dashboard/Overview"));
const DashboardTrips = lazy(() => import("./pages/dashboard/Trips"));
const DashboardDocuments = lazy(() => import("./pages/dashboard/Documents"));
const DashboardPayments = lazy(() => import("./pages/dashboard/Payments"));
const DashboardSupport = lazy(() => import("./pages/dashboard/Support"));
const DashboardNotifications = lazy(() => import("./pages/dashboard/Notifications"));
const DashboardSecurity = lazy(() => import("./pages/dashboard/Security"));
const Concierge = lazy(() => import("./pages/Concierge"));
const TravelPlanner = lazy(() => import("./pages/TravelPlanner"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const PageFallback = () => (
  <div
    className="flex min-h-[50vh] items-center justify-center"
    role="status"
    aria-live="polite"
    aria-atomic="true"
  >
    <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
    <span className="sr-only">Loading page…</span>
  </div>
);

const StandaloneLayout = () => (
  <>
    <GlobalPreferences />
    <Outlet />
  </>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RouteMeta />
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/cars/:carId" element={<CarListing />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route
                  path="/trips"
                  element={
                    <ProtectedRoute>
                      <Trips />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/trips/:tripId"
                  element={
                    <ProtectedRoute>
                      <TripDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/checkout/:tripId"
                  element={
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  }
                />
                <Route path="/trips/:tripId/check-in" element={<ProtectedRoute><TripCheckIn /></ProtectedRoute>} />
                <Route path="/trips/:tripId/check-out" element={<ProtectedRoute><TripCheckOut /></ProtectedRoute>} />
                <Route path="/trips/:tripId/report-issue" element={<ProtectedRoute><ReportIssue /></ProtectedRoute>} />
                <Route
                  path="/messages"
                  element={
                    <ProtectedRoute>
                      <Messages />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route path="/more" element={<ProtectedRoute><More /></ProtectedRoute>} />
                <Route
                  path="/become-host"
                  element={
                    <ProtectedRoute>
                      <BecomeHost />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/host"
                  element={
                    <ProtectedRoute requiredRole="host">
                      <HostDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/host/onboarding"
                  element={
                    <ProtectedRoute requiredRole="host">
                      <HostOnboarding />
                    </ProtectedRoute>
                  }
                />
                <Route path="/host/cars" element={<ProtectedRoute requiredRole="host"><HostCars /></ProtectedRoute>} />
                <Route path="/host/cars/new" element={<ProtectedRoute requiredRole="host"><HostCarNew /></ProtectedRoute>} />
                <Route path="/host/cars/:id/edit" element={<ProtectedRoute requiredRole="host"><HostCarEdit /></ProtectedRoute>} />
                <Route path="/host/cars/:id/documents" element={<ProtectedRoute requiredRole="host"><HostVehicleDocuments /></ProtectedRoute>} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminPanel />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/launch-checklist"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminLaunchChecklist />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/vehicle-reviews"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminVehicleReviews />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/incidents"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminTripIncidents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/cancellations"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminCancellations />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/payouts"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminSettlements />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/privacy-requests"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminPrivacyRequests />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/support"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminSupport />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardOverview />} />
                  <Route path="trips" element={<DashboardTrips />} />
                  <Route path="favorites" element={<Favorites />} />
                  <Route path="messages" element={<Messages />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="documents" element={<DashboardDocuments />} />
                  <Route path="payments" element={<DashboardPayments />} />
                  <Route path="notifications" element={<DashboardNotifications />} />
                  <Route path="support" element={<DashboardSupport />} />
                  <Route path="security" element={<DashboardSecurity />} />
                </Route>
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/privacy-center" element={<PrivacyCenter />} />
                <Route path="/insurance" element={<Insurance />} />
                <Route path="/cancellation-policy" element={<CancellationPolicy />} />
                <Route path="/help" element={<Help />} />
                <Route path="/how-it-works" element={<HowItWorks />} />
                <Route path="/for-hosts" element={<ForHosts />} />
                <Route path="/airport-rentals" element={<AirportRentals />} />
                <Route path="/monthly-car-rentals" element={<MonthlyRentals />} />
                <Route path="/electric-vehicles" element={<ElectricVehicles />} />
                <Route path="/luxury-rentals" element={<LuxuryRentals />} />
                <Route path="/safety" element={<Safety />} />
                <Route path="/tracking" element={<Tracking />} />
                <Route path="/concierge" element={<Concierge />} />
                <Route path="/concierge/:threadId" element={<Concierge />} />
                <Route path="/travel-planner" element={<TravelPlanner />} />
              </Route>
              <Route element={<StandaloneLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
