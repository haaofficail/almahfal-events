import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import BookingDetails from "@/pages/BookingDetails";
import BookingDetailsNew from "@/pages/BookingDetailsNew";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import NotificationPrompt from "./components/NotificationPrompt";
import { SEOHead, createWebsiteSchema } from "./components/SEOHead";
import { withPublicLayout } from "./components/PublicLayout";
import { ThemeProvider } from "./contexts/ThemeContext";
import { withAdminGuard, withVendorGuard, withClientGuard } from "./components/guards/withGuard";

// Portal System
import PortalSelector from "@/pages/portal/PortalSelector";
import ClientLayout from "@/layouts/ClientLayout";
import MarketplaceLayout from "@/layouts/MarketplaceLayout";
import NasaqLayout from "@/layouts/NasaqLayout";
import AdminLayout from "@/layouts/AdminLayout";
import NeutralLayout from "@/layouts/NeutralLayout";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Gallery from "@/pages/Gallery";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Booking from "./pages/Booking";
import BookingNew from "./pages/BookingNew";
import Payment from "./pages/Payment";
import Dashboard from "./pages/Dashboard";
import MyBookings from "./pages/MyBookings";
import MyProjects from "./pages/MyProjects";
import NotificationSettings from "./pages/NotificationSettings";
import Notifications from "./pages/Notifications";
import NotificationCenter from "./pages/NotificationCenter";
import InvoiceView from "./pages/InvoiceView";
import Admin from "./pages/Admin";
import AdminMain from "./pages/admin/AdminMain";
import AdminServices from "./pages/AdminServices";
import AdminBookings from "./pages/AdminBookings";
import AdminUsers from "./pages/AdminUsers";
// Moved to new structure
import CustomerProfile from "./pages/admin/CustomerProfile";
import Loyalty from "./pages/Loyalty";
import Referrals from "./pages/Referrals";
import AdminRewards from "./pages/admin/Rewards";
// Moved to new structure
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import FAQ from "./pages/FAQ";
import ClientDashboard from "./pages/ClientDashboard";
import BusinessDashboard from "./pages/business/BusinessDashboard";
import ClientPortal from "./pages/client/ClientPortal";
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
import PlanChoice from "./pages/PlanChoice";
import PlanTemplates from "./pages/PlanTemplates";
import PlanCustom from "./pages/PlanCustom";
import PlanTemplateDetails from "./pages/PlanTemplateDetails";
import BudgetDrafts from "./pages/BudgetDrafts";
import Directory from "./pages/Directory";
import PublicEventPage from "./pages/PublicEventPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Marketplace from "./pages/Marketplace";
import FacilityProfile from "./pages/FacilityProfile";
import FacilityRedirect from "./pages/FacilityRedirect";

// لوحة المورد الجديدة
import VendorDashboard from "./pages/vendor/VendorDashboard";
import VendorDashboardNew from "./pages/vendor/VendorDashboardNew";
import VendorDashboardNasaq from "./pages/vendor/VendorDashboardNasaq";
import VendorDashboardGrid from "./pages/vendor/VendorDashboardGrid";
import VendorCustomers from "./pages/vendor/VendorCustomers";
import VendorAddService from "./pages/vendor/VendorAddService";
import VendorAddMenu from "./pages/vendor/VendorAddMenu";
import VendorAddSubscription from "./pages/vendor/VendorAddSubscription";
import VendorAddProduct from "./pages/vendor/VendorAddProduct";
import VendorAddGiftCard from "./pages/vendor/VendorAddGiftCard";
import VendorAddPackage from "./pages/vendor/VendorAddPackage";
import VendorBookings from "./pages/vendor/VendorBookings";
import VendorMore from "./pages/vendor/VendorMore";
import VendorOffers from "./pages/vendor/VendorOffers";
import VendorInvoices from "./pages/vendor/VendorInvoices";
import VendorReports from "./pages/vendor/VendorReports";
import VendorSubscription from "./pages/vendor/VendorSubscription";
import VendorActivityLog from "./pages/vendor/VendorActivityLog";
import VendorSettings from "./pages/vendor/VendorSettings";
import VendorAlerts from "./pages/vendor/VendorAlerts";
import VendorDailyOps from "./pages/vendor/VendorDailyOps";
import VendorProjects from "./pages/vendor/VendorProjects";
import VendorCalendarSync from "./pages/vendor/CalendarSync";
import VendorProfile from "./pages/vendor/VendorProfile";
import VendorLogin from "./pages/vendor/VendorLogin";
import VendorRegister from "./pages/vendor/VendorRegister";
import Favorites from "./pages/Favorites";
import Calendar from "./pages/Calendar";
import MicrositeSettings from "./pages/vendor/MicrositeSettings";
import ExternalBookings from "./pages/vendor/ExternalBookings";
import DepositSettings from "./pages/vendor/DepositSettings";
import VendorReviews from "./pages/vendor/VendorReviews";
import VendorWallet from "./pages/vendor/VendorWallet";
import VendorServices from "./pages/vendor/VendorServices";
import VendorProviders from "./pages/vendor/VendorProviders";
import CustomerProfilePage from "./pages/customer/CustomerProfile";
import Messages from "./pages/Messages";
import VendorMessages from "./pages/vendor/VendorMessages";
import VendorFacilitySettings from "./pages/vendor/settings/FacilitySettings";
import VendorBankSettings from "./pages/vendor/settings/BankSettings";
import VendorNotificationSettings from "./pages/vendor/settings/NotificationSettings";
import VendorCommissionsSettings from "./pages/vendor/settings/CommissionsSettings";
import VendorPaymentMethodsSettings from "./pages/vendor/settings/PaymentMethodsSettings";
import VendorWorkingHoursSettings from "./pages/vendor/settings/WorkingHoursSettings";
import VendorBookingSettings from "./pages/vendor/settings/BookingSettings";
import VendorSecuritySettings from "./pages/vendor/settings/SecuritySettings";
import VendorHelpCenter from "./pages/vendor/settings/HelpCenter";
import VendorCreateFacility from "./pages/vendor/CreateFacility";
import VendorAddons from "./pages/vendor/VendorAddons";
import VendorCustomFields from "./pages/vendor/VendorCustomFields";
import BookingReview from "./pages/BookingReview";

// لوحة الأدمن الجديدة
import AdminUsersManagement from "./pages/admin/AdminUsersManagement";
import AdminFacilitiesManagement from "./pages/admin/AdminFacilitiesManagement";
import AdminCreateFacility from "./pages/admin/AdminCreateFacility";
import AdminServicesManagement from "./pages/admin/AdminServicesManagement";
import AdminServiceForm from "./pages/admin/AdminServiceForm";
import AdminAllBookings from "./pages/admin/AdminAllBookings";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminSubscriptions from "./pages/admin/AdminSubscriptions";
import AdminPlans from "./pages/admin/AdminPlans";
import AdminReportsDashboard from "./pages/admin/AdminReportsDashboard";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminProviders from "./pages/admin/AdminProviders";
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminWithdrawals from "./pages/admin/AdminWithdrawals";
import AdminReports from "./pages/admin/AdminReports";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminLoyalty from "./pages/admin/AdminLoyalty";
import AdminReferrals from "./pages/admin/AdminReferrals";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminActivityLog from "./pages/admin/AdminActivityLog";
import AdminSettings from "./pages/admin/AdminSettings";
// بوابة دخول محفل الخاصة
import MahfalLogin from "./pages/auth/MahfalLogin";
import MahfalRegister from "./pages/auth/MahfalRegister";

// نظام Magic Link للتسجيل الموحد
import MagicLinkLogin from "./pages/auth/MagicLinkLogin";
import MagicLinkVerify from "./pages/auth/MagicLinkVerify";
import CompleteProfile from "./pages/auth/CompleteProfile";
import OtpLogin from "./pages/OtpLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLogin from "./pages/admin/AdminLogin";
// Moved to new structure

// لوحة الأدمن المتقدمة
import AdminDashboardAdvanced from "./pages/admin/AdminDashboardAdvanced";
import AdminVendorsManagement from "./pages/admin/AdminVendorsManagement";
import AdminSubscriptionsAdvanced from "./pages/admin/AdminSubscriptionsAdvanced";
import AdminFinanceAdvanced from "./pages/admin/AdminFinanceAdvanced";
import AdminReportsAdvanced from "./pages/admin/AdminReportsAdvanced";
import AdminSettingsAdvanced from "./pages/admin/AdminSettingsAdvanced";
import AdminReviewsAdvanced from "./pages/admin/AdminReviewsAdvanced";
import AdminNotificationsAdvanced from "./pages/admin/AdminNotificationsAdvanced";
import AdminActivityAdvanced from "./pages/admin/AdminActivityAdvanced";
import AdminOffers from "./pages/admin/AdminOffers";
import AdminVendorRegistrations from "./pages/admin/AdminVendorRegistrations";
import AdminMarketplaceControl from "./pages/admin/AdminMarketplaceControl";
import AdminPlansManagement from "./pages/admin/AdminPlansManagement";
import AdminCreateVendor from "./pages/admin/AdminCreateVendor";
import AdminPushNotifications from "./pages/admin/PushNotifications";
import VendorFinance from "./pages/VendorFinance";
import Subscriptions from "./pages/Subscriptions";
import ProviderGuide from "./pages/ProviderGuide";
import VendorLanding from "./pages/VendorLanding";
import NasaqLanding from "./pages/NasaqLanding";
import OffersMarketplace from "./pages/OffersMarketplace";
import OfferDetail from "./pages/OfferDetail";
import MySubscription from "./pages/MySubscription";
import Settings from "./pages/Settings";
import SubscriptionStatus from "./pages/SubscriptionStatus";

// الصفحة الخارجية للمورد
import VendorPublicPage from "./pages/public/VendorPage";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      {/* صفحة التوجيه الرئيسية */}
      <Route path="/">
        <NeutralLayout>
          <PortalSelector />
        </NeutralLayout>
      </Route>
      
      {/* صفحة Home القديمة - يمكن الوصول إليها من /home */}
      <Route path="/home" component={withPublicLayout(Home)} />
      
      {/* صفحة الهبوط للموردين */}
      <Route path="/join" component={NasaqLanding} />
      <Route path="/nasaq" component={NasaqLanding} />
      <Route path="/vendors" component={NasaqLanding} />
      <Route path="/partner" component={NasaqLanding} />
      <Route path="/vendor-landing" component={VendorLanding} />
      
      {/* الصفحة الخارجية للمورد */}
      <Route path="/b/:slug" component={VendorPublicPage} />
      <Route path="/about" component={withPublicLayout(About)} />
      <Route path="/gallery" component={withPublicLayout(Gallery)} />
      <Route path="/services" component={withPublicLayout(Services)} />
      <Route path="/search" component={withPublicLayout(Services)} />
      <Route path="/service/:id" component={withPublicLayout(ServiceDetail)} />
      <Route path="/booking/:id" component={withPublicLayout(Booking)} />
      <Route path="/booking-details/:id" component={withPublicLayout(BookingDetailsNew)} />
      <Route path="/book/:id" component={withPublicLayout(BookingNew)} />
      <Route path="/payment/:id" component={withPublicLayout(Payment)} />
      <Route path="/dashboard" component={withPublicLayout(Dashboard)} />
      <Route path="/favorites" component={withPublicLayout(Favorites)} />
      <Route path="/calendar" component={withPublicLayout(Calendar)} />
      <Route path="/messages" component={withPublicLayout(Messages)} />
      <Route path="/my-bookings" component={withPublicLayout(MyBookings)} />
      <Route path="/my-projects" component={withPublicLayout(MyProjects)} />
      <Route path="/notifications" component={withPublicLayout(Notifications)} />
      <Route path="/notification-center" component={withPublicLayout(NotificationCenter)} />
      <Route path="/invoice/:id" component={withPublicLayout(InvoiceView)} />
      <Route path="/notifications/settings" component={withPublicLayout(NotificationSettings)} />
      <Route path="/subscription-status" component={SubscriptionStatus} />
            {/* لوحة الأدمن - محمية بنظام AdminGuard */}
      <Route path="/admin/login" component={AdminLogin} />
      
      {/* جميع مسارات Admin محمية ومغلفة بـ AdminLayout */}
      <Route path="/admin/:rest*">
        <AdminLayout>
          <Switch>
{/* لوحة الأدمن - محمية بنظام AdminGuard */}
      
      <Route path="/admin" component={withAdminGuard(AdminMain)} />
      <Route path="/admin/services" component={withAdminGuard(AdminServices)} />
      <Route path="/admin/bookings" component={withAdminGuard(AdminBookings)} />
      <Route path="/admin/users" component={withAdminGuard(AdminUsers)} />
      <Route path="/admin/coupons" component={withAdminGuard(AdminCoupons)} />
      <Route path="/admin/reports" component={withAdminGuard(AdminReports)} />
      <Route path="/admin/customer/:userId" component={withAdminGuard(CustomerProfile)} />
      <Route path="/admin/rewards" component={withAdminGuard(AdminRewards)} />
      <Route path="/admin/referrals" component={withAdminGuard(AdminReferrals)} />
      <Route path="/admin/categories" component={withAdminGuard(AdminCategories)} />
      <Route path="/admin/notifications" component={withAdminGuard(AdminNotifications)} />
      <Route path="/admin/dashboard" component={withAdminGuard(AdminDashboard)} />
      <Route path="/admin/users-management" component={withAdminGuard(AdminUsersManagement)} />
      <Route path="/admin/facilities" component={withAdminGuard(AdminFacilitiesManagement)} />
      <Route path="/admin/facilities/create" component={withAdminGuard(AdminCreateFacility)} />
      <Route path="/admin/services" component={withAdminGuard(AdminServicesManagement)} />
      <Route path="/admin/services/create" component={withAdminGuard(AdminServiceForm)} />
      <Route path="/admin/services/edit/:id" component={withAdminGuard(AdminServiceForm)} />
      <Route path="/admin/all-bookings" component={withAdminGuard(AdminAllBookings)} />
      <Route path="/admin/payments" component={withAdminGuard(AdminPayments)} />
      <Route path="/admin/plans" component={withAdminGuard(AdminPlans)} />
      <Route path="/admin/subscriptions" component={withAdminGuard(AdminSubscriptions)} />
      <Route path="/admin/categories" component={withAdminGuard(AdminCategories)} />
      <Route path="/admin/providers" component={withAdminGuard(AdminProviders)} />
      <Route path="/admin/coupons" component={withAdminGuard(AdminCoupons)} />
      <Route path="/admin/withdrawals" component={withAdminGuard(AdminWithdrawals)} />
      <Route path="/admin/reports" component={withAdminGuard(AdminReports)} />
      <Route path="/admin/reviews" component={withAdminGuard(AdminReviews)} />
      <Route path="/admin/loyalty" component={withAdminGuard(AdminLoyalty)} />
      <Route path="/admin/referrals" component={withAdminGuard(AdminReferrals)} />
      <Route path="/admin/notifications" component={withAdminGuard(AdminNotifications)} />
      <Route path="/admin/activity-log" component={withAdminGuard(AdminActivityLog)} />
      <Route path="/admin/settings" component={withAdminGuard(AdminSettings)} />
      <Route path="/admin/reports-dashboard" component={withAdminGuard(AdminReportsDashboard)} />
      <Route path="/admin/settings" component={withAdminGuard(AdminDashboard)} />
      <Route path="/admin/panel" component={withAdminGuard(AdminDashboard)} />
      <Route path="/admin/withdrawals" component={withAdminGuard(AdminWithdrawals)} />
      <Route path="/admin/advanced" component={withAdminGuard(AdminDashboardAdvanced)} />
      <Route path="/admin/vendors" component={withAdminGuard(AdminVendorsManagement)} />
      <Route path="/admin/vendors/create" component={withAdminGuard(AdminCreateVendor)} />
      <Route path="/admin/plans-management" component={withAdminGuard(AdminPlansManagement)} />
      <Route path="/admin/subscriptions-advanced" component={withAdminGuard(AdminSubscriptionsAdvanced)} />
      <Route path="/admin/plans" component={withAdminGuard(AdminSubscriptionsAdvanced)} />
      <Route path="/admin/finance" component={withAdminGuard(AdminFinanceAdvanced)} />
      <Route path="/admin/reports-advanced" component={withAdminGuard(AdminReportsAdvanced)} />
      <Route path="/admin/settings-advanced" component={withAdminGuard(AdminSettingsAdvanced)} />
      <Route path="/admin/reviews" component={withAdminGuard(AdminReviewsAdvanced)} />
      <Route path="/admin/notifications-advanced" component={withAdminGuard(AdminNotificationsAdvanced)} />
      <Route path="/admin/activity" component={withAdminGuard(AdminActivityAdvanced)} />
      <Route path="/admin/offers" component={withAdminGuard(AdminOffers)} />
      <Route path="/admin/vendor-registrations" component={withAdminGuard(AdminVendorRegistrations)} />
      <Route path="/admin/marketplace" component={withAdminGuard(AdminMarketplaceControl)} />
      <Route path="/admin/push-notifications" component={withAdminGuard(AdminPushNotifications)} />
          </Switch>
        </AdminLayout>
      </Route>
      <Route path="/subscriptions" component={withPublicLayout(Subscriptions)} />
      <Route path="/provider-guide" component={withPublicLayout(ProviderGuide)} />
      <Route path="/offers" component={withPublicLayout(OffersMarketplace)} />
      <Route path="/offer/:id" component={OfferDetail} />
      <Route path="/my-subscription" component={withPublicLayout(MySubscription)} />
      <Route path="/settings" component={withPublicLayout(Settings)} />
      
      {/* لوحة المورد (نسق) - محمية بنظام VendorGuard */}
      <Route path="/vendor/login" component={VendorLogin} />
      <Route path="/vendor/register" component={VendorRegister} />
      <Route path="/vendor" component={withVendorGuard(VendorDashboardGrid)} />
      <Route path="/vendor-nasaq" component={withVendorGuard(VendorDashboardNasaq)} />
      <Route path="/vendor-old" component={withVendorGuard(VendorDashboard)} />
      <Route path="/vendor/customers" component={withVendorGuard(VendorCustomers)} />
      <Route path="/vendor/add" component={withVendorGuard(VendorAddMenu)} />
      <Route path="/vendor/add/service" component={withVendorGuard(VendorAddService)} />
      <Route path="/vendor/add/subscription" component={withVendorGuard(VendorAddSubscription)} />
      <Route path="/vendor/add/product" component={withVendorGuard(VendorAddProduct)} />
      <Route path="/vendor/add/gift-card" component={withVendorGuard(VendorAddGiftCard)} />
      <Route path="/vendor/add/package" component={withVendorGuard(VendorAddPackage)} />
      <Route path="/vendor/bookings" component={withVendorGuard(VendorBookings)} />
      <Route path="/vendor/more" component={withVendorGuard(VendorMore)} />
      <Route path="/vendor/offers" component={withVendorGuard(VendorOffers)} />
      <Route path="/vendor/invoices" component={withVendorGuard(VendorInvoices)} />
      <Route path="/vendor/reports" component={withVendorGuard(VendorReports)} />
      <Route path="/vendor/subscription" component={withVendorGuard(VendorSubscription)} />
      <Route path="/vendor/activity-log" component={withVendorGuard(VendorActivityLog)} />
      <Route path="/vendor/settings" component={withVendorGuard(VendorSettings)} />
      <Route path="/vendor/alerts" component={withVendorGuard(VendorAlerts)} />
      <Route path="/vendor/daily" component={withVendorGuard(VendorDailyOps)} />
      <Route path="/vendor/projects" component={withVendorGuard(VendorProjects)} />
      <Route path="/vendor/finance" component={withVendorGuard(VendorFinance)} />
      <Route path="/vendor/calendar-sync" component={withVendorGuard(VendorCalendarSync)} />
      <Route path="/vendor/profile" component={withVendorGuard(VendorProfile)} />
      <Route path="/vendor/microsite" component={withVendorGuard(MicrositeSettings)} />
      <Route path="/vendor/external-bookings" component={withVendorGuard(ExternalBookings)} />
      <Route path="/vendor/deposit-settings" component={withVendorGuard(DepositSettings)} />
      <Route path="/vendor/reviews" component={withVendorGuard(VendorReviews)} />
      <Route path="/vendor/wallet" component={withVendorGuard(VendorWallet)} />
      <Route path="/vendor/services" component={withVendorGuard(VendorServices)} />
      <Route path="/vendor/providers" component={withVendorGuard(VendorProviders)} />
      <Route path="/vendor/messages" component={withVendorGuard(VendorMessages)} />
      <Route path="/vendor/facilities/create" component={withVendorGuard(VendorCreateFacility)} />
      <Route path="/vendor/settings/facility" component={withVendorGuard(VendorFacilitySettings)} />
      <Route path="/vendor/settings/bank" component={withVendorGuard(VendorBankSettings)} />
      <Route path="/vendor/settings/notifications" component={withVendorGuard(VendorNotificationSettings)} />
      <Route path="/vendor/settings/commissions" component={withVendorGuard(VendorCommissionsSettings)} />
      <Route path="/vendor/settings/payment-methods" component={withVendorGuard(VendorPaymentMethodsSettings)} />
      <Route path="/vendor/settings/working-hours" component={withVendorGuard(VendorWorkingHoursSettings)} />
      <Route path="/vendor/settings/booking" component={withVendorGuard(VendorBookingSettings)} />
      <Route path="/vendor/settings/security" component={withVendorGuard(VendorSecuritySettings)} />
      <Route path="/vendor/help" component={withVendorGuard(VendorHelpCenter)} />
      <Route path="/vendor/addons" component={withVendorGuard(VendorAddons)} />
      <Route path="/vendor/custom-fields" component={withVendorGuard(VendorCustomFields)} />
      <Route path="/booking-review/:id" component={withPublicLayout(BookingReview)} />
      <Route path="/customer/profile" component={CustomerProfilePage} />
      
      <Route path="/loyalty" component={withPublicLayout(Loyalty)} />
      <Route path="/referrals" component={withPublicLayout(Referrals)} />
      <Route path="/booking-details/:id" component={BookingDetails} />
      <Route path="/privacy" component={withPublicLayout(PrivacyPolicy)} />
      <Route path="/terms" component={withPublicLayout(TermsOfService)} />
      <Route path="/faq" component={withPublicLayout(FAQ)} />
      <Route path="/plan" component={withPublicLayout(PlanChoice)} />
      <Route path="/plan/templates" component={withPublicLayout(PlanTemplates)} />
      <Route path="/plan/custom" component={withPublicLayout(PlanCustom)} />
      <Route path="/plan/details" component={withPublicLayout(PlanTemplateDetails)} />
      <Route path="/plan/drafts" component={withPublicLayout(BudgetDrafts)} />
      <Route path="/plan/:templateId" component={withPublicLayout(PlanEvent)} />
      <Route path="/directory" component={withPublicLayout(Directory)} />
      <Route path="/marketplace" component={withPublicLayout(Marketplace)} />
      <Route path="/market" component={withPublicLayout(Marketplace)} />
      <Route path="/facility/:id" component={withPublicLayout(FacilityProfile)} />
      <Route path="/my-events" component={withPublicLayout(ClientDashboard)} />
      <Route path="/business" component={withPublicLayout(BusinessDashboard)} />
      <Route path="/client" component={withPublicLayout(ClientPortal)} />
      <Route path="/events/new" component={withPublicLayout(CreateEvent)} />
      <Route path="/events/:id" component={withPublicLayout(EventDetail)} />
      {/* مسارات facility القديمة - توجيه إلى بوابة المورد */}
      <Route path="/facility/dashboard" component={FacilityRedirect} />
      <Route path="/facility/:id/employees" component={FacilityRedirect} />
      <Route path="/facility/:id/roles" component={FacilityRedirect} />
      <Route path="/facility/:id/services" component={FacilityRedirect} />
      <Route path="/facility/:id/availability" component={FacilityRedirect} />
      <Route path="/facility/:id/bookings" component={FacilityRedirect} />
      <Route path="/facility/:id/invoices" component={FacilityRedirect} />
      <Route path="/facility/:id/messages" component={FacilityRedirect} />
      <Route path="/facility/:id/pricing" component={FacilityRedirect} />
      <Route path="/task/:id" component={withPublicLayout(TaskDetail)} />
      <Route path="/e/:slug" component={withPublicLayout(PublicEventPage)} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* بوابة دخول محفل الخاصة */}
      <Route path="/auth/login" component={MahfalLogin} />
      <Route path="/auth/register" component={MahfalRegister} />
      
      {/* نظام Magic Link للتسجيل الموحد */}
      <Route path="/auth/magic-login" component={MagicLinkLogin} />
      <Route path="/auth/magic" component={MagicLinkVerify} />
      <Route path="/auth/complete-profile" component={CompleteProfile} />
      
      {/* نظام OTP الفعلي */}
      <Route path="/auth/otp" component={OtpLogin} />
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
          <SEOHead schema={createWebsiteSchema()} />
          <Toaster />
          <Router />
          <NotificationPrompt />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
