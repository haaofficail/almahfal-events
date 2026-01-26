import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import BookingDetails from "@/pages/BookingDetails";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Gallery from "@/pages/Gallery";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Booking from "./pages/Booking";
import Payment from "./pages/Payment";
import Dashboard from "./pages/Dashboard";
import NotificationSettings from "./pages/NotificationSettings";
import Admin from "./pages/Admin";
import AdminServices from "./pages/AdminServices";
import AdminBookings from "./pages/AdminBookings";
import AdminUsers from "./pages/AdminUsers";
import AdminCoupons from "./pages/admin/Coupons";
import AdminReports from "./pages/admin/Reports";
import CustomerProfile from "./pages/admin/CustomerProfile";
import Loyalty from "./pages/Loyalty";
import Referrals from "./pages/Referrals";
import AdminRewards from "./pages/admin/Rewards";
import AdminReferrals from "./pages/admin/ReferralsAdmin";
import AdminCategories from "./pages/admin/Categories";
import AdminNotifications from "./pages/AdminNotifications";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import FAQ from "./pages/FAQ";
import ClientDashboard from "./pages/ClientDashboard";
import CreateEvent from "./pages/CreateEvent";
import EventDetail from "./pages/EventDetail";
import FacilityDashboard from "./pages/FacilityDashboard";
import FacilityEmployees from "./pages/FacilityEmployees";
import FacilityRoles from "./pages/FacilityRoles";
import FacilityServices from "./pages/FacilityServices";
import FacilityAvailability from "./pages/FacilityAvailability";
import FacilityBookings from "./pages/FacilityBookings";
import FacilityInvoices from "./pages/FacilityInvoices";
import FacilityMessages from "./pages/FacilityMessages";
import FacilityPricing from "./pages/FacilityPricing";
import TaskDetail from "./pages/TaskDetail";
import PlanEvent from "./pages/PlanEvent";
import Directory from "./pages/Directory";
import PublicEventPage from "./pages/PublicEventPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Marketplace from "./pages/Marketplace";
import FacilityProfile from "./pages/FacilityProfile";
import AppShell from "./components/AppShell";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
        <Route path="/gallery" component={Gallery} />
      <Route path="/services" component={Services} />
      <Route path="/search" component={Services} />
      <Route path="/service/:id" component={ServiceDetail} />
      <Route path="/booking/:id" component={Booking} />
      <Route path="/payment/:id" component={Payment} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/notifications/settings" component={NotificationSettings} />
      <Route path="/admin" component={Admin} />
      <Route path="/admin/services" component={AdminServices} />
      <Route path="/admin/bookings" component={AdminBookings} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/coupons" component={AdminCoupons} />
      <Route path="/admin/reports" component={AdminReports} />
      <Route path="/admin/customer/:userId" component={CustomerProfile} />
        <Route path="/loyalty" component={Loyalty} />
        <Route path="/referrals" component={Referrals} />
        <Route path="/admin/rewards" component={AdminRewards} />
        <Route path="/admin/referrals" component={AdminReferrals} />
        <Route path="/admin/categories" component={AdminCategories} />
        <Route path="/admin/notifications" component={AdminNotifications} />
      <Route path="/booking-details/:id" component={BookingDetails} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/faq" component={FAQ} />
      <Route path="/plan" component={PlanEvent} />
      <Route path="/plan/:templateId" component={PlanEvent} />
      <Route path="/directory" component={Directory} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/facility/:id" component={FacilityProfile} />
      <Route path="/my-events" component={ClientDashboard} />
      <Route path="/events/new" component={CreateEvent} />
      <Route path="/events/:id" component={EventDetail} />
      <Route path="/facility/dashboard" component={FacilityDashboard} />
      <Route path="/facility/:id/employees" component={FacilityEmployees} />
      <Route path="/facility/:id/roles" component={FacilityRoles} />
      <Route path="/facility/:id/services" component={FacilityServices} />
      <Route path="/facility/:id/availability" component={FacilityAvailability} />
      <Route path="/facility/:id/bookings" component={FacilityBookings} />
      <Route path="/facility/:id/invoices" component={FacilityInvoices} />
      <Route path="/facility/:id/messages" component={FacilityMessages} />
      <Route path="/facility/:id/pricing" component={FacilityPricing} />
      <Route path="/task/:id" component={TaskDetail} />
      <Route path="/e/:slug" component={PublicEventPage} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <AppShell>
            <Router />
          </AppShell>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
