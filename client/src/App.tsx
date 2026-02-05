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
import MainLanding from "@/pages/MainLanding";
import About from "@/pages/About";
import AboutUs from "@/pages/AboutUs";
import TermsAndConditions from "@/pages/TermsAndConditions";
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
// import Login from "./pages/Login"; // تم حذفه - استخدام MahfalLogin بدلاً منه
import Register from "./pages/Register";
import Marketplace from "./pages/Marketplace";
import MarketplaceHome from "./pages/marketplace/MarketplaceHome";
import MarketplaceServices from "./pages/marketplace/MarketplaceServices";
import MarketplaceServiceDetail from "./pages/marketplace/MarketplaceServiceDetail";
import FacilityDetails from "./pages/FacilityDetails";
import EventWebsite from "./pages/EventWebsite";
import EventGuests from "./pages/EventGuests";
import EventBudget from "./pages/EventBudget";
import EventTimeline from "./pages/EventTimeline";
import EventVendors from "./pages/EventVendors";
import EventTasks from "./pages/EventTasks";
import CompareFacilities from "./pages/marketplace/CompareFacilities";
import FacilityRedirect from "./pages/FacilityRedirect";

// لوحة المورد الجديدة
import VendorDashboard from "./pages/vendor/VendorDashboard";
import VendorDashboardNew from "./pages/vendor/VendorDashboardNew";
import VendorDashboardNasaq from "./pages/vendor/VendorDashboardNasaq";
import VendorDashboardGrid from "./pages/vendor/VendorDashboardGrid";
import VendorDashboardEnterprise from "./pages/vendor/VendorDashboardEnterprise";
import NasaqEnterpriseLayout from "./layouts/NasaqEnterpriseLayout";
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
// import VendorLogin from "./pages/vendor/VendorLogin"; // Moved to ./pages/auth/VendorLogin
import VendorRegister from "./pages/vendor/VendorRegister";
import Favorites from "./pages/Favorites";
import Calendar from "./pages/Calendar";
import MicrositeSettings from "./pages/vendor/MicrositeSettings";
import ExternalBookings from "./pages/vendor/ExternalBookings";
import DepositSettings from "./pages/vendor/DepositSettings";
import VendorReviews from "./pages/vendor/VendorReviews";
import VendorWallet from "./pages/vendor/VendorWallet";
import VendorServices from "./pages/vendor/VendorServices";
import VendorServicesEnterprise from "./pages/vendor/VendorServicesEnterprise";
import VendorBookingsEnterprise from "./pages/vendor/VendorBookingsEnterprise";
import VendorCustomersEnterprise from "./pages/vendor/VendorCustomersEnterprise";
import VendorSettingsEnterprise from "./pages/vendor/VendorSettingsEnterprise";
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
import VendorPaymentAgreements from "./pages/vendor/VendorPaymentAgreements";
import VendorPaymentAgreementDetails from "./pages/vendor/VendorPaymentAgreementDetails";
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
import ClientLogin from "./pages/auth/ClientLogin";
import VendorLogin from "./pages/auth/VendorLogin";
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
import NasaqLanding from "./pages/NasaqLanding";
import ManageOffers from "./pages/ManageOffers";
import OfferDetail from "./pages/OfferDetail";
import OfferDetails from "./pages/OfferDetails";
import MySubscription from "./pages/MySubscription";
import Settings from "./pages/Settings";
import SubscriptionStatus from "./pages/SubscriptionStatus";
import MarketplaceOffers from "./pages/MarketplaceOffers";
import MarketplaceStores from "./pages/MarketplaceStores";
import MarketplaceStoreProfile from "./pages/MarketplaceStoreProfile";
import MarketplaceInfo from "./pages/MarketplaceInfo";
import PlanningInfo from "./pages/PlanningInfo";
import VendorsInfo from "./pages/VendorsInfo";

// الصفحة الخارجية للمورد
import VendorPublicPage from "./pages/public/VendorPage";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      {/* الصفحة الرئيسية - توزيع على الأنظمة الثلاثة */}
      <Route path="/">
        <MainLanding />
      </Route>
      
      {/* صفحة التوجيه القديمة (إذا لزم) */}
      <Route path="/portal">
        <NeutralLayout>
          <PortalSelector />
        </NeutralLayout>
      </Route>
      
      {/* صفحة Home القديمة - يمكن الوصول إليها من /home */}
      <Route path="/home" component={withPublicLayout(Home)} />
      
      {/* Redirects للمسارات القديمة */}
      <Route path="/my-events" component={() => { window.location.href = "/mahfal/events"; return null; }} />
      <Route path="/my-bookings" component={() => { window.location.href = "/mahfal/bookings"; return null; }} />
      <Route path="/my-projects" component={() => { window.location.href = "/mahfal/projects"; return null; }} />
      <Route path="/my-subscription" component={() => { window.location.href = "/mahfal/subscription"; return null; }} />
      <Route path="/client" component={() => { window.location.href = "/mahfal"; return null; }} />
      <Route path="/vendor" component={() => { window.location.href = "/nasaq/dashboard"; return null; }} />
      <Route path="/vendors" component={() => { window.location.href = "/nasaq"; return null; }} />
      <Route path="/join" component={() => { window.location.href = "/nasaq/join"; return null; }} />
      <Route path="/partner" component={() => { window.location.href = "/nasaq/join"; return null; }} />
      <Route path="/marketplace" component={() => { window.location.href = "/souq"; return null; }} />
      <Route path="/market" component={() => { window.location.href = "/souq"; return null; }} />
      <Route path="/offers" component={() => { window.location.href = "/souq/offers"; return null; }} />
      
      {/* صفحة الهبوط للموردين */}
      <Route path="/nasaq/join" component={NasaqLanding} />
      <Route path="/nasaq" component={NasaqLanding} />
      <Route path="/nasaq" component={NasaqLanding} />
      <Route path="/nasaq/join" component={NasaqLanding} />
      <Route path="/nasaq" component={NasaqLanding} />
      <Route path="/nasaq/offers" component={ManageOffers} />
      
      {/* الصفحة الخارجية للمورد */}
      <Route path="/b/:slug" component={VendorPublicPage} />
      <Route path="/about" component={AboutUs} />
      <Route path="/terms" component={TermsAndConditions} />
      <Route path="/gallery" component={withPublicLayout(Gallery)} />
      <Route path="/services" component={withPublicLayout(Services)} />
      <Route path="/search" component={withPublicLayout(Services)} />
      <Route path="/service/:id" component={withPublicLayout(ServiceDetail)} />
      <Route path="/booking/:id" component={withPublicLayout(Booking)} />
      <Route path="/booking-details/:id" component={withPublicLayout(BookingDetailsNew)} />
      <Route path="/book/:id" component={withPublicLayout(BookingNew)} />
      <Route path="/payment/:id" component={withPublicLayout(Payment)} />
      <Route path="/dashboard" component={withPublicLayout(Dashboard)} />
      <Route path="/mahfal/favorites" component={withPublicLayout(Favorites)} />
      <Route path="/mahfal/calendar" component={withPublicLayout(Calendar)} />
      <Route path="/mahfal/messages" component={withPublicLayout(Messages)} />
      <Route path="/mahfal/bookings" component={() => <ClientLayout><MyBookings /></ClientLayout>} />
      <Route path="/mahfal/projects" component={() => <ClientLayout><MyProjects /></ClientLayout>} />
      <Route path="/mahfal/notifications" component={withPublicLayout(Notifications)} />
      <Route path="/mahfal/notification-center" component={withPublicLayout(NotificationCenter)} />
      <Route path="/invoice/:id" component={withPublicLayout(InvoiceView)} />
      <Route path="/notifications/settings" component={withPublicLayout(NotificationSettings)} />
      <Route path="/subscription-status" component={SubscriptionStatus} />
            {/* لوحة الأدمن - محمية بنظام AdminGuard */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/client/login" component={ClientLogin} />
      <Route path="/nasaq/login" component={VendorLogin} />
      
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
      <Route path="/souq/offers" component={withPublicLayout(MarketplaceOffers)} />          <Route path="/souq/offer/:id" component={OfferDetails} />
          <Route path="/offer/:id" component={OfferDetail} />     <Route path="/souq/offers" component={() => <MarketplaceLayout><MarketplaceOffers /></MarketplaceLayout>} />
      <Route path="/souq/stores" component={() => <NeutralLayout><MarketplaceStores /></NeutralLayout>} />
      <Route path="/souq/store/:id" component={() => <NeutralLayout><MarketplaceStoreProfile /></NeutralLayout>} />
      <Route path="/marketplace-info" component={() => <NeutralLayout><MarketplaceInfo /></NeutralLayout>} />
      <Route path="/planning-info" component={() => <NeutralLayout><PlanningInfo /></NeutralLayout>} />
      <Route path="/vendors-info" component={() => <NeutralLayout><VendorsInfo /></NeutralLayout>} />
      <Route path="/facility" component={() => <NeutralLayout><VendorsInfo /></NeutralLayout>} />
      <Route path="/mahfal/subscription" component={() => <ClientLayout><MySubscription /></ClientLayout>} />
      <Route path="/settings" component={withPublicLayout(Settings)} />
      
      {/* لوحة المورد (نسق) - محمية بنظام VendorGuard */}
      <Route path="/nasaq/login" component={() => <NasaqLayout><VendorLogin /></NasaqLayout>} />
      <Route path="/nasaq/register" component={() => <NasaqLayout><VendorRegister /></NasaqLayout>} />
      <Route path="/nasaq/dashboard" component={() => (
        <NasaqEnterpriseLayout>
          <VendorDashboardEnterprise />
        </NasaqEnterpriseLayout>
      )} />
      <Route path="/nasaq/dashboard" component={withVendorGuard(VendorDashboardNasaq)} />
      <Route path="/vendor-old" component={withVendorGuard(VendorDashboard)} />
      <Route path="/vendor/customers" component={() => <NasaqEnterpriseLayout><VendorCustomersEnterprise /></NasaqEnterpriseLayout>} />
      <Route path="/vendor/add" component={() => <NasaqLayout><VendorAddMenu /></NasaqLayout>} />
      <Route path="/vendor/add/service" component={() => <NasaqLayout><VendorAddService /></NasaqLayout>} />
      <Route path="/vendor/add/subscription" component={() => <NasaqLayout><VendorAddSubscription /></NasaqLayout>} />
      <Route path="/vendor/add/product" component={() => <NasaqLayout><VendorAddProduct /></NasaqLayout>} />
      <Route path="/vendor/add/gift-card" component={() => <NasaqLayout><VendorAddGiftCard /></NasaqLayout>} />
      <Route path="/vendor/add/package" component={() => <NasaqLayout><VendorAddPackage /></NasaqLayout>} />
      <Route path="/vendor/bookings" component={() => <NasaqEnterpriseLayout><VendorBookingsEnterprise /></NasaqEnterpriseLayout>} />
      <Route path="/vendor/more" component={() => <NasaqLayout><VendorMore /></NasaqLayout>} />
      <Route path="/vendor/offers" component={() => <NasaqLayout><VendorOffers /></NasaqLayout>} />
      <Route path="/vendor/invoices" component={() => <NasaqLayout><VendorInvoices /></NasaqLayout>} />
      <Route path="/vendor/reports" component={() => <NasaqLayout><VendorReports /></NasaqLayout>} />
      <Route path="/vendor/subscription" component={() => <NasaqLayout><VendorSubscription /></NasaqLayout>} />
      <Route path="/vendor/activity-log" component={() => <NasaqLayout><VendorActivityLog /></NasaqLayout>} />
      <Route path="/vendor/settings" component={() => <NasaqEnterpriseLayout><VendorSettingsEnterprise /></NasaqEnterpriseLayout>} />
      <Route path="/vendor/alerts" component={() => <NasaqLayout><VendorAlerts /></NasaqLayout>} />
      <Route path="/vendor/daily" component={() => <NasaqLayout><VendorDailyOps /></NasaqLayout>} />
      <Route path="/vendor/projects" component={() => <NasaqLayout><VendorProjects /></NasaqLayout>} />
      <Route path="/vendor/finance" component={() => <NasaqLayout><VendorFinance /></NasaqLayout>} />
      <Route path="/vendor/calendar-sync" component={() => <NasaqLayout><VendorCalendarSync /></NasaqLayout>} />
      <Route path="/vendor/profile" component={() => <NasaqLayout><VendorProfile /></NasaqLayout>} />
      <Route path="/vendor/microsite" component={() => <NasaqLayout><MicrositeSettings /></NasaqLayout>} />
      <Route path="/vendor/external-bookings" component={() => <NasaqLayout><ExternalBookings /></NasaqLayout>} />
      <Route path="/vendor/deposit-settings" component={() => <NasaqLayout><DepositSettings /></NasaqLayout>} />
      <Route path="/vendor/reviews" component={() => <NasaqLayout><VendorReviews /></NasaqLayout>} />
      <Route path="/vendor/wallet" component={() => <NasaqLayout><VendorWallet /></NasaqLayout>} />
      <Route path="/vendor/services" component={() => <NasaqLayout><VendorServices /></NasaqLayout>} />
      <Route path="/vendor/providers" component={() => <NasaqLayout><VendorProviders /></NasaqLayout>} />
      <Route path="/vendor/messages" component={() => <NasaqLayout><VendorMessages /></NasaqLayout>} />
      <Route path="/vendor/facilities/create" component={() => <NasaqLayout><VendorCreateFacility /></NasaqLayout>} />
      <Route path="/vendor/settings/facility" component={() => <NasaqLayout><VendorFacilitySettings /></NasaqLayout>} />
      <Route path="/vendor/settings/bank" component={() => <NasaqLayout><VendorBankSettings /></NasaqLayout>} />
      <Route path="/vendor/settings/notifications" component={() => <NasaqLayout><VendorNotificationSettings /></NasaqLayout>} />
      <Route path="/vendor/settings/commissions" component={() => <NasaqLayout><VendorCommissionsSettings /></NasaqLayout>} />
      <Route path="/vendor/settings/payment-methods" component={() => <NasaqLayout><VendorPaymentMethodsSettings /></NasaqLayout>} />
      <Route path="/vendor/settings/working-hours" component={() => <NasaqLayout><VendorWorkingHoursSettings /></NasaqLayout>} />
      <Route path="/vendor/settings/booking" component={() => <NasaqLayout><VendorBookingSettings /></NasaqLayout>} />
      <Route path="/vendor/settings/security" component={() => <NasaqLayout><VendorSecuritySettings /></NasaqLayout>} />
      <Route path="/vendor/help" component={() => <NasaqLayout><VendorHelpCenter /></NasaqLayout>} />
      <Route path="/vendor/addons" component={() => <NasaqLayout><VendorAddons /></NasaqLayout>} />
      <Route path="/vendor/custom-fields" component={() => <NasaqLayout><VendorCustomFields /></NasaqLayout>} />
      <Route path="/booking-review/:id" component={withPublicLayout(BookingReview)} />
      <Route path="/customer/profile" component={CustomerProfilePage} />
      
      <Route path="/loyalty" component={withPublicLayout(Loyalty)} />
      <Route path="/referrals" component={withPublicLayout(Referrals)} />
      <Route path="/booking-details/:id" component={BookingDetails} />
      <Route path="/privacy" component={withPublicLayout(PrivacyPolicy)} />
      <Route path="/terms" component={withPublicLayout(TermsOfService)} />
      <Route path="/faq" component={withPublicLayout(FAQ)} />
      <Route path="/mahfal/plan" component={withPublicLayout(PlanChoice)} />
      <Route path="/plan/templates" component={withPublicLayout(PlanTemplates)} />
      <Route path="/plan/custom" component={withPublicLayout(PlanCustom)} />
      <Route path="/plan/details" component={withPublicLayout(PlanTemplateDetails)} />
      <Route path="/plan/drafts" component={withPublicLayout(BudgetDrafts)} />
      <Route path="/plan/:templateId" component={withPublicLayout(PlanEvent)} />
      <Route path="/souq/directory" component={withPublicLayout(Directory)} />
      <Route path="/souq" component={withPublicLayout(MarketplaceHome)} />
      <Route path="/souq/services" component={withPublicLayout(MarketplaceServices)} />
      <Route path="/souq/facilities/compare" component={withPublicLayout(CompareFacilities)} />
      <Route path="/souq" component={withPublicLayout(MarketplaceHome)} />
      <Route path="/souq/facilities/:id" component={withPublicLayout(FacilityDetails)} />
      <Route path="/mahfal/events" component={() => <ClientLayout><ClientDashboard /></ClientLayout>} />
      <Route path="/mahfal/events/:eventId/website" component={() => <ClientLayout><EventWebsite /></ClientLayout>} />
      <Route path="/mahfal/events/:eventId/guests" component={() => <ClientLayout><EventGuests /></ClientLayout>} />
      <Route path="/mahfal/events/:eventId/budget" component={() => <ClientLayout><EventBudget /></ClientLayout>} />
      <Route path="/mahfal/events/:eventId/timeline" component={() => <ClientLayout><EventTimeline /></ClientLayout>} />
      <Route path="/mahfal/events/:eventId/vendors" component={() => <ClientLayout><EventVendors /></ClientLayout>} />
      <Route path="/mahfal/events/:eventId/tasks" component={() => <ClientLayout><EventTasks /></ClientLayout>} />
      <Route path="/business" component={withPublicLayout(BusinessDashboard)} />
      <Route path="/mahfal" component={withPublicLayout(ClientPortal)} />
      <Route path="/mahfal/events/new" component={withPublicLayout(CreateEvent)} />
      <Route path="/mahfal/events/:id" component={withPublicLayout(EventDetail)} />
      {/* مسارات facility القديمة - توجيه إلى بوابة المورد */}
      <Route path="/souq/facilities/dashboard" component={FacilityRedirect} />
      <Route path="/souq/facilities/:id/employees" component={FacilityRedirect} />
      <Route path="/souq/facilities/:id/roles" component={FacilityRedirect} />
      <Route path="/souq/facilities/:id/services" component={FacilityRedirect} />
      <Route path="/souq/facilities/:id/availability" component={FacilityRedirect} />
      <Route path="/souq/facilities/:id/bookings" component={FacilityRedirect} />
      <Route path="/souq/facilities/:id/invoices" component={FacilityRedirect} />
      <Route path="/souq/facilities/:id/messages" component={FacilityRedirect} />
      <Route path="/souq/facilities/:id/pricing" component={FacilityRedirect} />
      <Route path="/task/:id" component={withPublicLayout(TaskDetail)} />
      <Route path="/e/:slug" component={withPublicLayout(PublicEventPage)} />
      {/* تم حذف /login القديم - استخدام /auth/login بدلاً منه */}
      <Route path="/login" component={() => { window.location.href = "/auth/login"; return null; }} />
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
