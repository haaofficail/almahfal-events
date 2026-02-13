import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import BookingDetails from "@/pages/BookingDetails";

import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import NotificationPrompt from "./components/NotificationPrompt";
import { SEOHead, createWebsiteSchema } from "./components/SEOHead";
import { ThemeProvider } from "./contexts/ThemeContext";
import { withAdminGuard, withVendorGuard, withClientGuard } from "./components/guards/withGuard";
import AutoAppShell from "./components/AutoAppShell";

// Portal System
import PortalSelector from "@/pages/portal/PortalSelector";
import ClientLayout from "@/layouts/ClientLayout";
import MarketplaceLayout from "@/layouts/MarketplaceLayout";
import NasaqLayout from "@/layouts/NasaqLayout";
import AdminLayout from "@/layouts/AdminLayout";
import NeutralLayout from "@/layouts/NeutralLayout";
import Home from "@/pages/Home";
import MainLanding from "@/pages/MainLanding";

import AboutUs from "@/pages/AboutUs";
import TermsAndConditions from "@/pages/TermsAndConditions";
import ImportantLinks from "@/pages/ImportantLinks";

const MyBookings = lazy(() => import("./pages/MyBookings"));
const MyProjects = lazy(() => import("./pages/MyProjects"));
const NotificationSettings = lazy(() => import("./pages/NotificationSettings"));
const Notifications = lazy(() => import("./pages/Notifications"));
const NotificationCenter = lazy(() => import("./pages/NotificationCenter"));
const InvoiceView = lazy(() => import("./pages/InvoiceView"));
import { Invitations } from "./pages/Invitations";
import { Features } from "./pages/Features";

// Moved to new structure

const Loyalty = lazy(() => import("./pages/Loyalty"));
const Referrals = lazy(() => import("./pages/Referrals"));

// Moved to new structure
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));

const FAQ = lazy(() => import("./pages/FAQ"));
const ClientDashboard = lazy(() => import("./pages/ClientDashboard"));
const BusinessDashboard = lazy(() => import("./pages/business/BusinessDashboard"));
const ClientPortal = lazy(() => import("./pages/client/ClientPortal"));
const CreateEvent = lazy(() => import("./pages/CreateEvent"));
const EventDetail = lazy(() => import("./pages/EventDetail"));

const TaskDetail = lazy(() => import("./pages/TaskDetail"));
const PlanEvent = lazy(() => import("./pages/PlanEvent"));
const PlanChoice = lazy(() => import("./pages/PlanChoice"));
const PlanTemplates = lazy(() => import("./pages/PlanTemplates"));
const PlanCustom = lazy(() => import("./pages/PlanCustom"));
const PlanTemplateDetails = lazy(() => import("./pages/PlanTemplateDetails"));
const BudgetDrafts = lazy(() => import("./pages/BudgetDrafts"));
const Directory = lazy(() => import("./pages/Directory"));
const PublicEventPage = lazy(() => import("./pages/PublicEventPage"));
// import Login from "./pages/Login"; // تم حذفه - استخدام MahfalLogin بدلاً منه
const Register = lazy(() => import("./pages/Register"));

const MarketplaceHome = lazy(() => import("./pages/marketplace/MarketplaceHome"));
const MarketplaceServices = lazy(() => import("./pages/marketplace/MarketplaceServices"));
const ServiceDetails = lazy(() => import("./pages/marketplace/ServiceDetails"));

const FacilityDetails = lazy(() => import("./pages/FacilityDetails"));
const EventWebsite = lazy(() => import("./pages/EventWebsite"));
const EventGuests = lazy(() => import("./pages/EventGuests"));
const EventBudget = lazy(() => import("./pages/EventBudget"));
const EventTimeline = lazy(() => import("./pages/EventTimeline"));
const EventVendors = lazy(() => import("./pages/EventVendors"));
const EventTasks = lazy(() => import("./pages/EventTasks"));
const EventMembers = lazy(() => import("./pages/EventMembers"));
const EventRsvp = lazy(() => import("./pages/EventRsvp"));
const MyAssignedTasks = lazy(() => import("./pages/MyAssignedTasks"));
const CompareFacilities = lazy(() => import("./pages/marketplace/CompareFacilities"));
const FlowerShopPage = lazy(() => import("./pages/marketplace/FlowerShopPage"));
const FacilityRedirect = lazy(() => import("./pages/FacilityRedirect"));

// لوحة المورد الجديدة

const VendorDashboardNasaq = lazy(() => import("./pages/vendor/VendorDashboardNasaq"));

const VendorDashboardEnterprise = lazy(() => import("./pages/vendor/VendorDashboardEnterprise"));
import NasaqEnterpriseLayout from "./layouts/NasaqEnterpriseLayout";

const VendorAddServiceWizard = lazy(() => import("./pages/vendor/VendorAddServiceWizard"));
const VendorAddMenu = lazy(() => import("./pages/vendor/VendorAddMenu"));
const VendorAddSubscription = lazy(() => import("./pages/vendor/VendorAddSubscription"));
const VendorAddProduct = lazy(() => import("./pages/vendor/VendorAddProduct"));
const VendorAddGiftCard = lazy(() => import("./pages/vendor/VendorAddGiftCard"));
const VendorAddPackage = lazy(() => import("./pages/vendor/VendorAddPackage"));

const VendorMore = lazy(() => import("./pages/vendor/VendorMore"));
const VendorOffers = lazy(() => import("./pages/vendor/VendorOffers"));
const VendorInvoices = lazy(() => import("./pages/vendor/VendorInvoices"));
const VendorReports = lazy(() => import("./pages/vendor/VendorReports"));
const VendorSubscription = lazy(() => import("./pages/vendor/VendorSubscription"));
const VendorActivityLog = lazy(() => import("./pages/vendor/VendorActivityLog"));

const VendorAlerts = lazy(() => import("./pages/vendor/VendorAlerts"));
const VendorDailyOps = lazy(() => import("./pages/vendor/VendorDailyOps"));
const VendorProjects = lazy(() => import("./pages/vendor/VendorProjects"));
const VendorCalendarSync = lazy(() => import("./pages/vendor/CalendarSync"));
const VendorProfile = lazy(() => import("./pages/vendor/VendorProfile"));
// import VendorLogin from "./pages/vendor/VendorLogin"; // Moved to ./pages/auth/VendorLogin
const VendorRegister = lazy(() => import("./pages/vendor/VendorRegister"));
const Favorites = lazy(() => import("./pages/Favorites"));
const Calendar = lazy(() => import("./pages/Calendar"));
const MicrositeSettings = lazy(() => import("./pages/vendor/MicrositeSettings"));
const ExternalBookings = lazy(() => import("./pages/vendor/ExternalBookings"));
const DepositSettings = lazy(() => import("./pages/vendor/DepositSettings"));
const VendorReviews = lazy(() => import("./pages/vendor/VendorReviews"));
const VendorWallet = lazy(() => import("./pages/vendor/VendorWallet"));
const VendorServices = lazy(() => import("./pages/vendor/VendorServices"));

const VendorBookingsEnterprise = lazy(() => import("./pages/vendor/VendorBookingsEnterprise"));
const VendorCustomersEnterprise = lazy(() => import("./pages/vendor/VendorCustomersEnterprise"));
const VendorSettingsEnterprise = lazy(() => import("./pages/vendor/VendorSettingsEnterprise"));
const VendorProviders = lazy(() => import("./pages/vendor/VendorProviders"));
const CustomerProfilePage = lazy(() => import("./pages/customer/CustomerProfile"));
const Messages = lazy(() => import("./pages/Messages"));
const VendorMessages = lazy(() => import("./pages/vendor/VendorMessages"));
const VendorFacilitySettings = lazy(() => import("./pages/vendor/settings/FacilitySettings"));
const VendorBankSettings = lazy(() => import("./pages/vendor/settings/BankSettings"));
const VendorNotificationSettings = lazy(() => import("./pages/vendor/settings/NotificationSettings"));
const VendorCommissionsSettings = lazy(() => import("./pages/vendor/settings/CommissionsSettings"));
const VendorPaymentMethodsSettings = lazy(() => import("./pages/vendor/settings/PaymentMethodsSettings"));
const VendorWorkingHoursSettings = lazy(() => import("./pages/vendor/settings/WorkingHoursSettings"));
const VendorBookingSettings = lazy(() => import("./pages/vendor/settings/BookingSettings"));
const VendorSecuritySettings = lazy(() => import("./pages/vendor/settings/SecuritySettings"));
const VendorHelpCenter = lazy(() => import("./pages/vendor/VendorHelpCenter"));
const VendorCreateFacility = lazy(() => import("./pages/vendor/CreateFacility"));
const VendorAddons = lazy(() => import("./pages/vendor/VendorAddons"));
const VendorCustomFields = lazy(() => import("./pages/vendor/VendorCustomFields"));
const VendorFlowerDashboard = lazy(() => import("./pages/vendor/VendorFlowerDashboard"));
const VendorFlowerInventory = lazy(() => import("./pages/vendor/VendorFlowerInventory"));
const VendorFlowerBouquets = lazy(() => import("./pages/vendor/VendorFlowerBouquets"));
const VendorFlowerVases = lazy(() => import("./pages/vendor/VendorFlowerVases"));
const VendorFlowerGifts = lazy(() => import("./pages/vendor/VendorFlowerGifts"));
const VendorFlowerDelivery = lazy(() => import("./pages/vendor/VendorFlowerDelivery"));
const VendorFlowerSeasonal = lazy(() => import("./pages/vendor/VendorFlowerSeasonal"));
const VendorFlowerDailyOffer = lazy(() => import("./pages/vendor/VendorFlowerDailyOffer"));
const VendorFlowerSchedule = lazy(() => import("./pages/vendor/VendorFlowerSchedule"));
const VendorFlowerGiftCards = lazy(() => import("./pages/vendor/VendorFlowerGiftCards"));
const VendorWhatsApp = lazy(() => import("./pages/vendor/VendorWhatsApp"));
const VendorWhatsAppTemplates = lazy(() => import("./pages/vendor/VendorWhatsAppTemplates"));
const VendorWhatsAppNotifications = lazy(() => import("./pages/vendor/VendorWhatsAppNotifications"));
const VendorWhatsAppCampaign = lazy(() => import("./pages/vendor/VendorWhatsAppCampaign"));
const BulkUpload = lazy(() => import("./pages/BulkUpload"));

const BookingReview = lazy(() => import("./pages/BookingReview"));

// لوحة الأدمن الجديدة

// بوابة دخول محفل الخاصة
const MahfalLogin = lazy(() => import("./pages/auth/MahfalLogin"));
const MahfalRegister = lazy(() => import("./pages/auth/MahfalRegister"));

// نظام Magic Link للتسجيل الموحد
const MagicLinkLogin = lazy(() => import("./pages/auth/MagicLinkLogin"));
const MagicLinkVerify = lazy(() => import("./pages/auth/MagicLinkVerify"));
const CompleteProfile = lazy(() => import("./pages/auth/CompleteProfile"));
const OtpLogin = lazy(() => import("./pages/OtpLogin"));

const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const ErrorHelpCenter = lazy(() => import("./pages/admin/ErrorHelpCenter"));
const DiagnosticsPanel = lazy(() => import("./pages/admin/DiagnosticsPanel"));
const DiagnosticsCenter = lazy(() => import("./pages/admin/DiagnosticsCenter"));
const SystemStats = lazy(() => import("./pages/admin/SystemStats"));
const AdminThemeSettings = lazy(() => import("./pages/admin/AdminThemeSettings"));
const AdminUsersRBAC = lazy(() => import("./pages/admin/AdminUsersRBAC"));
const AdminDocuments = lazy(() => import("./pages/admin/AdminDocuments"));
const AdminServices = lazy(() => import("./pages/admin/AdminServices"));
const AdminNotifications = lazy(() => import("./pages/admin/AdminNotifications"));
const AdminActivityLog = lazy(() => import("./pages/admin/AdminActivityLog"));
const AdminDiagnostics = lazy(() => import("./pages/admin/AdminDiagnostics"));
const ThemeDiagnostics = lazy(() => import("./pages/admin/ThemeDiagnostics"));
const Categories = lazy(() => import("./pages/admin/Categories"));
const Coupons = lazy(() => import("./pages/admin/Coupons"));
const Reports = lazy(() => import("./pages/admin/Reports"));
const Facilities = lazy(() => import("./pages/admin/Facilities"));
const Bookings = lazy(() => import("./pages/admin/Bookings"));
const Providers = lazy(() => import("./pages/admin/Providers"));
const Reviews = lazy(() => import("./pages/admin/Reviews"));
const AdminSubscriptions = lazy(() => import("./pages/admin/Subscriptions"));
const Withdrawals = lazy(() => import("./pages/admin/Withdrawals"));
const AdminLoyalty = lazy(() => import("./pages/admin/Loyalty"));
const ReferralsAdmin = lazy(() => import("./pages/admin/ReferralsAdmin"));
const AdminWhatsApp = lazy(() => import("./pages/admin/AdminWhatsApp"));
const AdminWhatsAppAccounts = lazy(() => import("./pages/admin/AdminWhatsAppAccounts"));
const AdminWhatsAppTemplates = lazy(() => import("./pages/admin/AdminWhatsAppTemplates"));
const AdminWhatsAppCampaigns = lazy(() => import("./pages/admin/AdminWhatsAppCampaigns"));
const AdminWhatsAppContacts = lazy(() => import("./pages/admin/AdminWhatsAppContacts"));
const AdminWhatsAppNotifications = lazy(() => import("./pages/admin/AdminWhatsAppNotifications"));
const AdminWhatsAppLog = lazy(() => import("./pages/admin/AdminWhatsAppLog"));
const ClientLogin = lazy(() => import("./pages/auth/ClientLogin"));
const VendorLogin = lazy(() => import("./pages/vendor/VendorLogin"));
// Moved to new structure

// لوحة الأدمن المتقدمة

const VendorFinance = lazy(() => import("./pages/VendorFinance"));
const Subscriptions = lazy(() => import("./pages/Subscriptions"));

const NasaqLanding = lazy(() => import("./pages/NasaqLanding"));
const NasaqLogin = lazy(() => import("./pages/nasaq/NasaqLogin"));
const NasaqForgotPassword = lazy(() => import("./pages/nasaq/NasaqForgotPassword"));
const NasaqResetPassword = lazy(() => import("./pages/nasaq/NasaqResetPassword"));
const NasaqServices = lazy(() => import("./pages/nasaq/NasaqServices"));
const NasaqBookings = lazy(() => import("./pages/nasaq/NasaqBookings"));
const NasaqServiceForm = lazy(() => import("./pages/nasaq/NasaqServiceForm"));
const NasaqBookingDetails = lazy(() => import("./pages/nasaq/NasaqBookingDetails"));
const NasaqCalendar = lazy(() => import("./pages/nasaq/NasaqCalendar"));
const NasaqLegalDocuments = lazy(() => import("./pages/nasaq/NasaqLegalDocuments"));
const NasaqInquiries = lazy(() => import("./pages/nasaq/NasaqInquiries"));
const SouqLogin = lazy(() => import("./pages/souq/SouqLogin"));
const SouqLanding = lazy(() => import("./pages/SouqLanding"));
const MahfalLanding = lazy(() => import("./pages/MahfalLanding"));
const MahfalLoginNew = lazy(() => import("./pages/mahfal/MahfalLogin"));
const MahfalPreview = lazy(() => import("./pages/mahfal/MahfalPreview"));
const ManageOffers = lazy(() => import("./pages/ManageOffers"));
const OfferDetail = lazy(() => import("./pages/OfferDetail"));
const OfferDetails = lazy(() => import("./pages/OfferDetails"));
const MySubscription = lazy(() => import("./pages/MySubscription"));
const Settings = lazy(() => import("./pages/Settings"));
const SubscriptionStatus = lazy(() => import("./pages/SubscriptionStatus"));
const MarketplaceOffers = lazy(() => import("./pages/MarketplaceOffers"));
const MarketplaceStores = lazy(() => import("./pages/MarketplaceStores"));
const MarketplaceStoreProfile = lazy(() => import("./pages/MarketplaceStoreProfile"));
const MarketplaceInfo = lazy(() => import("./pages/MarketplaceInfo"));
const PlanningInfo = lazy(() => import("./pages/PlanningInfo"));
const VendorsInfo = lazy(() => import("./pages/VendorsInfo"));

// الصفحة الخارجية للمورد
const VendorPublicPage = lazy(() => import("./pages/public/VendorPage"));
import ComingSoonPage from "./components/institutional/ComingSoonPage";
// Removed old AppShell imports - using AutoAppShell instead

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <AutoAppShell>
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
      <Route path="/home" component={Home} />
      
      {/* Redirects للمسارات القديمة */}
      <Route path="/my-events" component={() => { window.location.href = "/mahfal/events"; return null; }} />
      <Route path="/my-bookings" component={() => { window.location.href = "/mahfal/bookings"; return null; }} />
      <Route path="/my-projects" component={() => { window.location.href = "/mahfal/projects"; return null; }} />
      <Route path="/my-subscription" component={() => { window.location.href = "/mahfal/subscription"; return null; }} />
      <Route path="/client" component={ClientDashboard} />
      <Route path="/dashboard" component={() => { window.location.href = "/mahfal/events"; return null; }} />
      <Route path="/mahfal/dashboard" component={ClientDashboard} />
      <Route path="/vendor" component={() => { window.location.href = "/vendor/dashboard"; return null; }} />
      <Route path="/vendors" component={() => { window.location.href = "/vendor"; return null; }} />
      <Route path="/join" component={() => { window.location.href = "/vendor/join"; return null; }} />
      <Route path="/partner" component={() => { window.location.href = "/vendor/join"; return null; }} />
      <Route path="/marketplace/services" component={() => { window.location.href = "/souq/services"; return null; }} />
      <Route path="/marketplace/:rest*" component={() => { window.location.href = "/souq"; return null; }} />
      <Route path="/marketplace" component={() => { window.location.href = "/souq"; return null; }} />
      <Route path="/market" component={() => { window.location.href = "/souq"; return null; }} />
      <Route path="/offers" component={() => { window.location.href = "/souq/offers"; return null; }} />
      
      {/* Legacy /nasaq/* -> /vendor/* */}
      <Route path="/nasaq/:rest*" component={({ rest }: any) => { window.location.href = `/vendor/${rest ?? ""}`; return null; }} />

      {/* صفحة الهبوط للموردين */}
      <Route path="/nasaq/auth/login" component={NasaqLogin} />
      <Route path="/vendor/auth/login" component={NasaqLogin} />
      <Route path="/nasaq/forgot-password" component={NasaqForgotPassword} />
      <Route path="/vendor/forgot-password" component={NasaqForgotPassword} />
      <Route path="/nasaq/reset-password" component={NasaqResetPassword} />
      <Route path="/vendor/reset-password" component={NasaqResetPassword} />
      <Route path="/nasaq/join" component={NasaqLanding} />
      <Route path="/vendor/join" component={NasaqLanding} />
      <Route path="/souq/auth/login" component={SouqLogin} />
      <Route path="/mahfal/auth/login" component={MahfalLoginNew} />
      <Route path="/mahfal/preview" component={MahfalPreview} />
      <Route path="/nasaq/offers" component={ManageOffers} />
      <Route path="/b/:slug" component={VendorPublicPage} />
      <Route path="/mahfal/favorites" component={Favorites} />
      <Route path="/mahfal/calendar" component={Calendar} />
      <Route path="/mahfal/messages" component={Messages} />
      <Route path="/mahfal/bookings" component={MyBookings} />
      <Route path="/mahfal/projects" component={MyProjects} />
      <Route path="/mahfal/notifications" component={Notifications} />
      <Route path="/mahfal/notification-center" component={NotificationCenter} />
      <Route path="/invoice/:id" component={InvoiceView} />
      <Route path="/notifications/settings" component={NotificationSettings} />
      <Route path="/subscription-status" component={SubscriptionStatus} />
      

      {/* Redirect legacy /vendor/admin/* -> canonical /admin/* */}
      <Route path="/vendor/admin/login" component={() => { window.location.href = "/admin/login"; return null; }} />
      <Route path="/vendor/admin/:rest*" component={({ rest }: any) => { window.location.href = `/admin/${rest ?? ""}`; return null; }} />
      <Route path="/vendor/admin" component={() => { window.location.href = "/admin"; return null; }} />

      {/* لوحة الأدمن - مسارات مستقلة ومحمية */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/stats" component={withAdminGuard(() => <AdminLayout><SystemStats /></AdminLayout>)} />
      <Route path="/admin/users" component={withAdminGuard(() => <AdminLayout><AdminUsersRBAC /></AdminLayout>)} />
      <Route path="/admin/categories" component={withAdminGuard(() => <AdminLayout><Categories /></AdminLayout>)} />
      <Route path="/admin/coupons" component={withAdminGuard(() => <AdminLayout><Coupons /></AdminLayout>)} />
      <Route path="/admin/reports" component={withAdminGuard(() => <AdminLayout><Reports /></AdminLayout>)} />
      <Route path="/admin/theme" component={withAdminGuard(() => <AdminLayout><AdminThemeSettings /></AdminLayout>)} />
      <Route path="/admin/documents" component={withAdminGuard(() => <AdminLayout><AdminDocuments /></AdminLayout>)} />
      <Route path="/admin/dashboard" component={withAdminGuard(() => <AdminLayout><SystemStats /></AdminLayout>)} />
      <Route path="/admin/facilities" component={withAdminGuard(() => <AdminLayout><Facilities /></AdminLayout>)} />
      <Route path="/admin/services" component={withAdminGuard(() => <AdminLayout><AdminServices /></AdminLayout>)} />
      <Route path="/admin/bookings" component={withAdminGuard(() => <AdminLayout><Bookings /></AdminLayout>)} />
      <Route path="/admin/providers" component={withAdminGuard(() => <AdminLayout><Providers /></AdminLayout>)} />
      <Route path="/admin/reviews" component={withAdminGuard(() => <AdminLayout><Reviews /></AdminLayout>)} />
      <Route path="/admin/subscriptions" component={withAdminGuard(() => <AdminLayout><AdminSubscriptions /></AdminLayout>)} />
      <Route path="/admin/withdrawals" component={withAdminGuard(() => <AdminLayout><Withdrawals /></AdminLayout>)} />
      <Route path="/admin/loyalty" component={withAdminGuard(() => <AdminLayout><AdminLoyalty /></AdminLayout>)} />
      <Route path="/admin/referrals" component={withAdminGuard(() => <AdminLayout><ReferralsAdmin /></AdminLayout>)} />
      <Route path="/admin/notifications" component={withAdminGuard(() => <AdminLayout><AdminNotifications /></AdminLayout>)} />
      <Route path="/admin/activity-log" component={withAdminGuard(() => <AdminLayout><AdminActivityLog /></AdminLayout>)} />
      <Route path="/admin/errors" component={withAdminGuard(() => <AdminLayout><ErrorHelpCenter /></AdminLayout>)} />
      <Route path="/admin/whatsapp/accounts" component={withAdminGuard(() => <AdminLayout><AdminWhatsAppAccounts /></AdminLayout>)} />
      <Route path="/admin/whatsapp/templates" component={withAdminGuard(() => <AdminLayout><AdminWhatsAppTemplates /></AdminLayout>)} />
      <Route path="/admin/whatsapp/campaigns" component={withAdminGuard(() => <AdminLayout><AdminWhatsAppCampaigns /></AdminLayout>)} />
      <Route path="/admin/whatsapp/contacts" component={withAdminGuard(() => <AdminLayout><AdminWhatsAppContacts /></AdminLayout>)} />
      <Route path="/admin/whatsapp/notification-settings" component={withAdminGuard(() => <AdminLayout><AdminWhatsAppNotifications /></AdminLayout>)} />
      <Route path="/admin/whatsapp/log" component={withAdminGuard(() => <AdminLayout><AdminWhatsAppLog /></AdminLayout>)} />
      <Route path="/admin/whatsapp" component={withAdminGuard(() => <AdminLayout><AdminWhatsApp /></AdminLayout>)} />
      <Route path="/admin/diagnostics" component={withAdminGuard(() => <AdminLayout><AdminDiagnostics /></AdminLayout>)} />
      <Route path="/admin/diagnostics/theme" component={withAdminGuard(() => <AdminLayout><ThemeDiagnostics /></AdminLayout>)} />
      <Route path="/admin" component={withAdminGuard(() => <AdminLayout><SystemStats /></AdminLayout>)} />

      {/* مسارات الدخول الأخرى */}
      <Route path="/client/login" component={ClientLogin} />
      <Route path="/nasaq/login" component={VendorLogin} />
      <Route path="/vendor/login" component={VendorLogin} />
      <Route path="/subscriptions" component={Subscriptions} />

      <Route path="/souq/offers" component={MarketplaceOffers} />
      <Route path="/souq/offer/:id" component={OfferDetails} />
      <Route path="/offer/:id" component={OfferDetail} />
      <Route path="/souq/marketplace" component={() => { window.location.href = "/souq/stores"; return null; }} />
      <Route path="/souq/stores" component={MarketplaceStores} />
      <Route path="/souq/store/:id" component={MarketplaceStoreProfile} />
      <Route path="/marketplace-info" component={MarketplaceInfo} />
      <Route path="/planning-info" component={PlanningInfo} />
      <Route path="/vendors-info" component={VendorsInfo} />
      <Route path="/facility/:id">{(params: {id: string}) => { window.location.href = `/souq/facilities/${params.id}`; return null; }}</Route>
      <Route path="/facility" component={VendorsInfo} />
      <Route path="/mahfal/subscription" component={MySubscription} />
      <Route path="/settings" component={Settings} />
      
      {/* لوحة المورد (نسق) - محمية بنظام VendorGuard */}
      <Route path="/nasaq/login" component={VendorLogin} />
      <Route path="/vendor/login" component={VendorLogin} />
      <Route path="/nasaq/register" component={VendorRegister} />
      <Route path="/vendor/register" component={VendorRegister} />
      <Route path="/nasaq/dashboard" component={withVendorGuard(VendorDashboardEnterprise)} />
      <Route path="/nasaq/services" component={withVendorGuard(NasaqServices)} />
      <Route path="/nasaq/bookings" component={withVendorGuard(NasaqBookings)} />
      <Route path="/nasaq/bookings/:id" component={withVendorGuard(NasaqBookingDetails)} />
            <Route path="/vendor/bookings/:id" component={withVendorGuard(NasaqBookingDetails)} />
      <Route path="/nasaq/services/new" component={withVendorGuard(VendorAddServiceWizard)} />
            <Route path="/vendor/services/new" component={withVendorGuard(VendorAddServiceWizard)} />
      <Route path="/nasaq/services/:id/edit" component={withVendorGuard(NasaqServiceForm)} />
            <Route path="/vendor/services/:id/edit" component={withVendorGuard(NasaqServiceForm)} />
      <Route path="/nasaq/calendar" component={withVendorGuard(NasaqCalendar)} />
            <Route path="/vendor/calendar" component={withVendorGuard(NasaqCalendar)} />
      <Route path="/nasaq/legal-documents" component={withVendorGuard(NasaqLegalDocuments)} />
            <Route path="/vendor/legal-documents" component={withVendorGuard(NasaqLegalDocuments)} />
      <Route path="/nasaq/inquiries" component={withVendorGuard(NasaqInquiries)} />
            <Route path="/vendor/inquiries" component={withVendorGuard(NasaqInquiries)} />
      {/* Removed duplicate /nasaq/dashboard */}

      <Route path="/vendor/customers" component={withVendorGuard(VendorCustomersEnterprise)} />
      <Route path="/vendor/add" component={withVendorGuard(VendorAddMenu)} />
      <Route path="/vendor/add/service" component={withVendorGuard(VendorAddServiceWizard)} />
      <Route path="/vendor/add/subscription" component={withVendorGuard(VendorAddSubscription)} />
      <Route path="/vendor/add/product" component={withVendorGuard(VendorAddProduct)} />
      <Route path="/vendor/add/gift-card" component={withVendorGuard(VendorAddGiftCard)} />
      <Route path="/vendor/add/package" component={withVendorGuard(VendorAddPackage)} />
      <Route path="/vendor/bookings" component={withVendorGuard(VendorBookingsEnterprise)} />
      <Route path="/vendor/more" component={withVendorGuard(VendorMore)} />
      <Route path="/vendor/offers" component={withVendorGuard(VendorOffers)} />
      <Route path="/vendor/invoices" component={withVendorGuard(VendorInvoices)} />
      <Route path="/vendor/reports" component={withVendorGuard(VendorReports)} />
      <Route path="/vendor/subscription" component={withVendorGuard(VendorSubscription)} />
      <Route path="/vendor/activity-log" component={withVendorGuard(VendorActivityLog)} />
      <Route path="/vendor/settings" component={withVendorGuard(VendorSettingsEnterprise)} />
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
      {/* نظام محلات الورد */}
      <Route path="/vendor/flowers" component={withVendorGuard(VendorFlowerDashboard)} />
      <Route path="/vendor/flowers/inventory" component={withVendorGuard(VendorFlowerInventory)} />
      <Route path="/vendor/flowers/bouquets" component={withVendorGuard(VendorFlowerBouquets)} />
      <Route path="/vendor/flowers/vases" component={withVendorGuard(VendorFlowerVases)} />
      <Route path="/vendor/flowers/gifts" component={withVendorGuard(VendorFlowerGifts)} />
      <Route path="/vendor/flowers/delivery" component={withVendorGuard(VendorFlowerDelivery)} />
      <Route path="/vendor/flowers/seasonal" component={withVendorGuard(VendorFlowerSeasonal)} />
      <Route path="/vendor/flowers/daily-offer" component={withVendorGuard(VendorFlowerDailyOffer)} />
      <Route path="/vendor/flowers/schedule" component={withVendorGuard(VendorFlowerSchedule)} />
      <Route path="/vendor/flowers/gift-cards" component={withVendorGuard(VendorFlowerGiftCards)} />
      {/* نظام واتساب المورد */}
      <Route path="/vendor/whatsapp" component={withVendorGuard(VendorWhatsApp)} />
      <Route path="/vendor/whatsapp/templates" component={withVendorGuard(VendorWhatsAppTemplates)} />
      <Route path="/vendor/whatsapp/notifications" component={withVendorGuard(VendorWhatsAppNotifications)} />
      <Route path="/vendor/whatsapp/campaign" component={withVendorGuard(VendorWhatsAppCampaign)} />
      <Route path="/nasaq/bulk-upload" component={withVendorGuard(BulkUpload)} />
            <Route path="/vendor/bulk-upload" component={withVendorGuard(BulkUpload)} />

      {/* Auth Routes */}
      <Route path="/nasaq/login" component={VendorLogin} />
      <Route path="/vendor/login" component={VendorLogin} />
      <Route path="/nasaq/register" component={VendorRegister} />
      <Route path="/vendor/register" component={VendorRegister} />
      <Route path="/vendor/dashboard" component={withVendorGuard(VendorDashboardNasaq)} />

      {/* General Pages */}
      <Route path="/about" component={AboutUs} />
      <Route path="/terms" component={TermsAndConditions} />
      <Route path="/links" component={ImportantLinks} />

      <Route path="/booking-review/:id" component={BookingReview} />
      <Route path="/customer/profile" component={CustomerProfilePage} />
      
      <Route path="/loyalty" component={Loyalty} />
      <Route path="/referrals" component={Referrals} />
      <Route path="/booking-details/:id" component={BookingDetails} />
      <Route path="/privacy" component={PrivacyPolicy} />

      <Route path="/faq" component={FAQ} />
      <Route path="/mahfal/plan" component={PlanChoice} />
      <Route path="/mahfal/plan/templates" component={PlanTemplates} />
      <Route path="/mahfal/plan/custom" component={PlanCustom} />
      <Route path="/mahfal/plan/details" component={PlanTemplateDetails} />
      <Route path="/mahfal/plan/drafts" component={BudgetDrafts} />
      <Route path="/mahfal/plan/:templateId" component={PlanEvent} />
      <Route path="/souq/directory" component={Directory} />
      <Route path="/souq/services/:id" component={ServiceDetails} />
      <Route path="/souq/service/:id" component={({}) => { const id = window.location.pathname.split('/').pop(); window.location.replace(`/souq/services/${id}`); return null; }} />
      <Route path="/souq/services" component={MarketplaceServices} />
      <Route path="/souq/flower-shop/:id" component={FlowerShopPage} />
      <Route path="/souq/facilities/compare" component={CompareFacilities} />
      <Route path="/souq/facilities/:id" component={FacilityDetails} />
      <Route path="/mahfal/events" component={ClientDashboard} />
      <Route path="/mahfal/events/new" component={CreateEvent} />
      <Route path="/mahfal/events/:eventId/website" component={EventWebsite} />
      <Route path="/mahfal/events/:eventId/guests" component={EventGuests} />
      <Route path="/mahfal/events/:eventId/budget" component={EventBudget} />
      <Route path="/mahfal/events/:eventId/timeline" component={EventTimeline} />
      <Route path="/mahfal/events/:eventId/vendors" component={EventVendors} />
      <Route path="/mahfal/events/:eventId/tasks" component={EventTasks} />
      <Route path="/mahfal/events/:eventId/members" component={EventMembers} />
      <Route path="/mahfal/events/:eventId/rsvp" component={EventRsvp} />
      <Route path="/mahfal/my-tasks" component={MyAssignedTasks} />
      <Route path="/mahfal/events/:id" component={EventDetail} />
      <Route path="/events/new" component={CreateEvent} />
      <Route path="/events/:id" component={EventDetail} />
      <Route path="/business" component={BusinessDashboard} />
      <Route path="/business/add-service" component={withVendorGuard(VendorAddServiceWizard)} />
      <Route path="/mahfal/invitations" component={Invitations} />
      <Route path="/mahfal/features" component={Features} />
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
      <Route path="/task/:id" component={TaskDetail} />
      <Route path="/e/:slug" component={PublicEventPage} />
      {/* تم حذف /login و /auth/login - استخدام /mahfal/auth/login, /nasaq/auth/login, /souq/auth/login بدلاً منها */}
      <Route path="/register" component={Register} />
      
      {/* نظام Magic Link للتسجيل الموحد */}
      <Route path="/auth/magic-login" component={MagicLinkLogin} />
      <Route path="/auth/magic" component={MagicLinkVerify} />
      <Route path="/auth/complete-profile" component={CompleteProfile} />
      
      {/* نظام OTP الفعلي */}
      <Route path="/auth/otp" component={OtpLogin} />
      {/* Landing pages - يجب أن تكون بعد جميع المسارات الفرعية لتجنب التطابق المبكر */}
      <Route path="/nasaq" component={NasaqLanding} />
      <Route path="/souq" component={SouqLanding} />
      <Route path="/mahfal" component={MahfalLanding} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
      </Switch>
    </AutoAppShell>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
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
