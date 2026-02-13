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

import MyBookings from "./pages/MyBookings";
import MyProjects from "./pages/MyProjects";
import NotificationSettings from "./pages/NotificationSettings";
import Notifications from "./pages/Notifications";
import NotificationCenter from "./pages/NotificationCenter";
import InvoiceView from "./pages/InvoiceView";
import { Invitations } from "./pages/Invitations";
import { Features } from "./pages/Features";

// Moved to new structure

import Loyalty from "./pages/Loyalty";
import Referrals from "./pages/Referrals";

// Moved to new structure
import PrivacyPolicy from "./pages/PrivacyPolicy";

import FAQ from "./pages/FAQ";
import ClientDashboard from "./pages/ClientDashboard";
import BusinessDashboard from "./pages/business/BusinessDashboard";
import ClientPortal from "./pages/client/ClientPortal";
import CreateEvent from "./pages/CreateEvent";
import EventDetail from "./pages/EventDetail";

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

import MarketplaceHome from "./pages/marketplace/MarketplaceHome";
import MarketplaceServices from "./pages/marketplace/MarketplaceServices";
import ServiceDetails from "./pages/marketplace/ServiceDetails";

import FacilityDetails from "./pages/FacilityDetails";
import EventWebsite from "./pages/EventWebsite";
import EventGuests from "./pages/EventGuests";
import EventBudget from "./pages/EventBudget";
import EventTimeline from "./pages/EventTimeline";
import EventVendors from "./pages/EventVendors";
import EventTasks from "./pages/EventTasks";
import EventMembers from "./pages/EventMembers";
import EventRsvp from "./pages/EventRsvp";
import MyAssignedTasks from "./pages/MyAssignedTasks";
import CompareFacilities from "./pages/marketplace/CompareFacilities";
import FlowerShopPage from "./pages/marketplace/FlowerShopPage";
import FacilityRedirect from "./pages/FacilityRedirect";

// لوحة المورد الجديدة

import VendorDashboardNasaq from "./pages/vendor/VendorDashboardNasaq";

import VendorDashboardEnterprise from "./pages/vendor/VendorDashboardEnterprise";
import NasaqEnterpriseLayout from "./layouts/NasaqEnterpriseLayout";

import VendorAddServiceWizard from "./pages/vendor/VendorAddServiceWizard";
import VendorAddMenu from "./pages/vendor/VendorAddMenu";
import VendorAddSubscription from "./pages/vendor/VendorAddSubscription";
import VendorAddProduct from "./pages/vendor/VendorAddProduct";
import VendorAddGiftCard from "./pages/vendor/VendorAddGiftCard";
import VendorAddPackage from "./pages/vendor/VendorAddPackage";

import VendorMore from "./pages/vendor/VendorMore";
import VendorOffers from "./pages/vendor/VendorOffers";
import VendorInvoices from "./pages/vendor/VendorInvoices";
import VendorReports from "./pages/vendor/VendorReports";
import VendorSubscription from "./pages/vendor/VendorSubscription";
import VendorActivityLog from "./pages/vendor/VendorActivityLog";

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
import VendorHelpCenter from "./pages/vendor/VendorHelpCenter";
import VendorCreateFacility from "./pages/vendor/CreateFacility";
import VendorAddons from "./pages/vendor/VendorAddons";
import VendorCustomFields from "./pages/vendor/VendorCustomFields";
import VendorFlowerDashboard from "./pages/vendor/VendorFlowerDashboard";
import VendorFlowerInventory from "./pages/vendor/VendorFlowerInventory";
import VendorFlowerBouquets from "./pages/vendor/VendorFlowerBouquets";
import VendorFlowerVases from "./pages/vendor/VendorFlowerVases";
import VendorFlowerGifts from "./pages/vendor/VendorFlowerGifts";
import VendorFlowerDelivery from "./pages/vendor/VendorFlowerDelivery";
import VendorFlowerSeasonal from "./pages/vendor/VendorFlowerSeasonal";
import VendorFlowerDailyOffer from "./pages/vendor/VendorFlowerDailyOffer";
import VendorFlowerSchedule from "./pages/vendor/VendorFlowerSchedule";
import VendorFlowerGiftCards from "./pages/vendor/VendorFlowerGiftCards";
import VendorWhatsApp from "./pages/vendor/VendorWhatsApp";
import VendorWhatsAppTemplates from "./pages/vendor/VendorWhatsAppTemplates";
import VendorWhatsAppNotifications from "./pages/vendor/VendorWhatsAppNotifications";
import VendorWhatsAppCampaign from "./pages/vendor/VendorWhatsAppCampaign";
import BulkUpload from "./pages/BulkUpload";

import BookingReview from "./pages/BookingReview";

// لوحة الأدمن الجديدة

// بوابة دخول محفل الخاصة
import MahfalLogin from "./pages/auth/MahfalLogin";
import MahfalRegister from "./pages/auth/MahfalRegister";

// نظام Magic Link للتسجيل الموحد
import MagicLinkLogin from "./pages/auth/MagicLinkLogin";
import MagicLinkVerify from "./pages/auth/MagicLinkVerify";
import CompleteProfile from "./pages/auth/CompleteProfile";
import OtpLogin from "./pages/OtpLogin";

import AdminLogin from "./pages/admin/AdminLogin";
import ErrorHelpCenter from "./pages/admin/ErrorHelpCenter";
import DiagnosticsPanel from "./pages/admin/DiagnosticsPanel";
import DiagnosticsCenter from "./pages/admin/DiagnosticsCenter";
import SystemStats from "./pages/admin/SystemStats";
import AdminThemeSettings from "./pages/admin/AdminThemeSettings";
import AdminUsersRBAC from "./pages/admin/AdminUsersRBAC";
import AdminDocuments from "./pages/admin/AdminDocuments";
import AdminServices from "./pages/admin/AdminServices";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminActivityLog from "./pages/admin/AdminActivityLog";
import AdminDiagnostics from "./pages/admin/AdminDiagnostics";
import ThemeDiagnostics from "./pages/admin/ThemeDiagnostics";
import Categories from "./pages/admin/Categories";
import Coupons from "./pages/admin/Coupons";
import Reports from "./pages/admin/Reports";
import Facilities from "./pages/admin/Facilities";
import Bookings from "./pages/admin/Bookings";
import Providers from "./pages/admin/Providers";
import Reviews from "./pages/admin/Reviews";
import AdminSubscriptions from "./pages/admin/Subscriptions";
import Withdrawals from "./pages/admin/Withdrawals";
import AdminLoyalty from "./pages/admin/Loyalty";
import ReferralsAdmin from "./pages/admin/ReferralsAdmin";
import AdminWhatsApp from "./pages/admin/AdminWhatsApp";
import AdminWhatsAppAccounts from "./pages/admin/AdminWhatsAppAccounts";
import AdminWhatsAppTemplates from "./pages/admin/AdminWhatsAppTemplates";
import AdminWhatsAppCampaigns from "./pages/admin/AdminWhatsAppCampaigns";
import AdminWhatsAppContacts from "./pages/admin/AdminWhatsAppContacts";
import AdminWhatsAppNotifications from "./pages/admin/AdminWhatsAppNotifications";
import AdminWhatsAppLog from "./pages/admin/AdminWhatsAppLog";
import ClientLogin from "./pages/auth/ClientLogin";
import VendorLogin from "./pages/auth/VendorLogin";
// Moved to new structure

// لوحة الأدمن المتقدمة

import VendorFinance from "./pages/VendorFinance";
import Subscriptions from "./pages/Subscriptions";

import NasaqLanding from "./pages/NasaqLanding";
import NasaqLogin from "./pages/nasaq/NasaqLogin";
import NasaqForgotPassword from "./pages/nasaq/NasaqForgotPassword";
import NasaqResetPassword from "./pages/nasaq/NasaqResetPassword";
import NasaqServices from "./pages/nasaq/NasaqServices";
import NasaqBookings from "./pages/nasaq/NasaqBookings";
import NasaqServiceForm from "./pages/nasaq/NasaqServiceForm";
import NasaqBookingDetails from "./pages/nasaq/NasaqBookingDetails";
import NasaqCalendar from "./pages/nasaq/NasaqCalendar";
import NasaqLegalDocuments from "./pages/nasaq/NasaqLegalDocuments";
import NasaqInquiries from "./pages/nasaq/NasaqInquiries";
import SouqLogin from "./pages/souq/SouqLogin";
import SouqLanding from "./pages/SouqLanding";
import MahfalLanding from "./pages/MahfalLanding";
import MahfalLoginNew from "./pages/mahfal/MahfalLogin";
import MahfalPreview from "./pages/mahfal/MahfalPreview";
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
      

      {/* Redirect legacy /admin/* -> /vendor/admin/* */}
      <Route path="/admin/login" component={() => { window.location.href = "/vendor/admin/login"; return null; }} />
      <Route path="/admin/:rest*" component={({ rest }: any) => { window.location.href = `/vendor/admin/${rest ?? ""}`; return null; }} />
      <Route path="/admin" component={() => { window.location.href = "/vendor/admin"; return null; }} />

      {/* Redirect legacy /admin/* -> /vendor/admin/* */}
      <Route path="/admin/:rest*" component={({ rest }: any) => { window.location.href = `/vendor/admin/${rest ?? ""}`; return null; }} />
      <Route path="/admin" component={() => { window.location.href = "/vendor/admin"; return null; }} />

      {/* لوحة الأدمن - محمية بنظام AdminGuard */}
      <Route path="/vendor/admin/login" component={AdminLogin} />
      <Route path="/client/login" component={ClientLogin} />
      <Route path="/nasaq/login" component={VendorLogin} />
      <Route path="/vendor/login" component={VendorLogin} />
      
      {/* جميع مسارات Admin محمية ومغلفة بـ AdminLayout */}
      <Route path="/vendor/admin/stats" component={() => <AdminLayout><SystemStats /></AdminLayout>} />
      <Route path="/vendor/admin/users" component={() => <AdminLayout><AdminUsersRBAC /></AdminLayout>} />
      <Route path="/vendor/admin/categories" component={() => <AdminLayout><Categories /></AdminLayout>} />
      <Route path="/vendor/admin/coupons" component={() => <AdminLayout><Coupons /></AdminLayout>} />
      <Route path="/vendor/admin/reports" component={() => <AdminLayout><Reports /></AdminLayout>} />
      <Route path="/vendor/admin/theme" component={() => <AdminLayout><AdminThemeSettings /></AdminLayout>} />
      <Route path="/vendor/admin/documents" component={() => <AdminLayout><AdminDocuments /></AdminLayout>} />
      <Route path="/vendor/admin/dashboard" component={() => <AdminLayout><SystemStats /></AdminLayout>} />
      {/* صفحات الأدمن الفعلية */}
      <Route path="/vendor/admin/facilities" component={() => <AdminLayout><Facilities /></AdminLayout>} />
      <Route path="/vendor/admin/services" component={() => <AdminLayout><AdminServices /></AdminLayout>} />
      <Route path="/vendor/admin/bookings" component={() => <AdminLayout><Bookings /></AdminLayout>} />
      <Route path="/vendor/admin/providers" component={() => <AdminLayout><Providers /></AdminLayout>} />
      <Route path="/vendor/admin/reviews" component={() => <AdminLayout><Reviews /></AdminLayout>} />
      <Route path="/vendor/admin/subscriptions" component={() => <AdminLayout><AdminSubscriptions /></AdminLayout>} />
      <Route path="/vendor/admin/withdrawals" component={() => <AdminLayout><Withdrawals /></AdminLayout>} />
      <Route path="/vendor/admin/loyalty" component={() => <AdminLayout><AdminLoyalty /></AdminLayout>} />
      <Route path="/vendor/admin/referrals" component={() => <AdminLayout><ReferralsAdmin /></AdminLayout>} />
      <Route path="/vendor/admin/notifications" component={() => <AdminLayout><AdminNotifications /></AdminLayout>} />
      <Route path="/vendor/admin/activity-log" component={() => <AdminLayout><AdminActivityLog /></AdminLayout>} />
      <Route path="/vendor/admin/errors" component={() => <AdminLayout><ErrorHelpCenter /></AdminLayout>} />
      {/* ═══ واتساب الأدمن ═══ */}
      <Route path="/vendor/admin/whatsapp/accounts" component={() => <AdminLayout><AdminWhatsAppAccounts /></AdminLayout>} />
      <Route path="/vendor/admin/whatsapp/templates" component={() => <AdminLayout><AdminWhatsAppTemplates /></AdminLayout>} />
      <Route path="/vendor/admin/whatsapp/campaigns" component={() => <AdminLayout><AdminWhatsAppCampaigns /></AdminLayout>} />
      <Route path="/vendor/admin/whatsapp/contacts" component={() => <AdminLayout><AdminWhatsAppContacts /></AdminLayout>} />
      <Route path="/vendor/admin/whatsapp/notification-settings" component={() => <AdminLayout><AdminWhatsAppNotifications /></AdminLayout>} />
      <Route path="/vendor/admin/whatsapp/log" component={() => <AdminLayout><AdminWhatsAppLog /></AdminLayout>} />
      <Route path="/vendor/admin/whatsapp" component={() => <AdminLayout><AdminWhatsApp /></AdminLayout>} />
      <Route path="/vendor/admin/diagnostics" component={withAdminGuard(() => <AdminLayout><AdminDiagnostics /></AdminLayout>)} />
      <Route path="/vendor/admin/diagnostics/theme" component={withAdminGuard(() => <AdminLayout><ThemeDiagnostics /></AdminLayout>)} />
      <Route path="/vendor/admin" component={() => <AdminLayout><SystemStats /></AdminLayout>} />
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
