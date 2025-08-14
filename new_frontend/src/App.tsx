import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

// Public pages
import Home from "@/pages/Home";
import Login from "@/pages/Auth/Login";
import Logout from "@/pages/Auth/Logout";
import Register from "@/pages/Auth/Register";
import NotFound from "@/pages/NotFound";
import ForgotPassword from "@/pages/ForgotPassword";
import VerifyEmail from '@/pages/Auth/VerifyEmail';
import EmailVerificationSuccess from '@/pages/Auth/EmailVerificationSuccess';

// Static pages
import About from "@/pages/About";
import Solutions from "@/pages/Solutions";
import Pricing from "@/pages/Pricing";
import Contact from "@/pages/Contact";
import HowItWorks from "@/pages/HowItWorks";
import FAQ from "@/pages/FAQ";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";

// Account pages
import AccountSettings from "@/pages/Account/Settings";

// Consultant pages
import ConsultantDashboard from "@/pages/Consultant/Dashboard";
import ConsultantProfile from "@/pages/Consultant/Profile";
import ConsultantDocuments from "@/pages/Consultant/Documents";
import ConsultantAvailability from "@/pages/Consultant/Availability";
import ConsultantPreferences from "@/pages/Consultant/Preferences";
import ConsultantMessages from "@/pages/Consultant/Messages";
import ConsultantMyJobs from "@/pages/Consultant/MyJobs";
import ConsultantOrganizations from "@/pages/Consultant/Organizations";
import ConsultantGigDetail from "@/pages/Consultant/GigDetail";
import ConsultantNewProfile from '@/pages/Consultant/NewProfile';
import Jobs from './pages/Consultant/jobs';

// Onboarding - Consultant
import ConsultantStep1PersonalDetails from "@/pages/Onboarding/Consultant/Step1PersonalDetails";
import ConsultantStep2Education from "@/pages/Onboarding/Consultant/Step2Education";
import ConsultantStep3WorkExperience from "@/pages/Onboarding/Consultant/Step3WorkExperience";
import ConsultantStep4ProfessionalBio from "@/pages/Onboarding/Consultant/Step4ProfessionalBio";
import ConsultantStep5SkillsServices from "@/pages/Onboarding/Consultant/Step5SkillsServices";
import ConsultantStep6Certifications from "@/pages/Onboarding/Consultant/Step6Certifications";
import ConsultantStep7Licenses from "@/pages/Onboarding/Consultant/Step7Licenses";
import ConsultantStep8PreferencesPricing from "@/pages/Onboarding/Consultant/Step8PreferencesPricing";
import ConsultantStep9Review from "@/pages/Onboarding/Consultant/Step9Review";
import ConsultantStep10Verification from "@/pages/Onboarding/Consultant/Step10Verification";
import ConsultantStep11CompleteRegistration from "@/pages/Onboarding/Consultant/Step11CompleteRegistration";
import WelcomeOnboarding from '@/pages/Onboarding/Welcome';

// Onboarding - Organization
import OrganizationStep1BasicInfo from "@/pages/Onboarding/Organization/Step1BasicInfo";
import OrganizationStep2Contacts from "@/pages/Onboarding/Organization/Step2Contacts";
import OrganizationStep3aJobBasics from "@/pages/Onboarding/Organization/Step3aJobBasics";
import OrganizationStep3bDefaults from "@/pages/Onboarding/Organization/Step3bDefaults";
import OrganizationStep3cPostRequestDecision from "@/pages/Onboarding/Organization/Step3cPostRequestDecision";
import OrganizationStep4aJobDescription from "@/pages/Onboarding/Organization/Step4aJobDescription";
import OrganizationStep4bSkillsExpertise from "@/pages/Onboarding/Organization/Step4bSkillsExpertise";
import OrganizationStep4cScopeDuration from "@/pages/Onboarding/Organization/Step4cScopeDuration";
import OrganizationStep4dBudgetTerms from "@/pages/Onboarding/Organization/Step4dBudgetTerms";
import OrganizationStep5Review from "@/pages/Onboarding/Organization/Step5Review";
import OrganizationStep6Verification from "@/pages/Onboarding/Organization/Step6Verification";
import OrganizationStep7CompleteRegistration from "@/pages/Onboarding/Organization/Step7CompleteRegistration";
import WelcomeOrganization from '@/pages/Onboarding/WelcomeOrganization';

// Organization pages
import OrganizationDashboard from "@/pages/Organization/Dashboard";
import OrganizationProfile from "@/pages/Organization/Profile";
import OrganizationPublicProfile from "@/pages/Organization/PublicProfile";
import PublicOrganizationProfile from "@/pages/Organization/PublicProfile";
import ConsultantDetail from "@/pages/Organization/ConsultantDetail";
import OrganizationPreferences from "@/pages/Organization/Preferences";
import OrganizationMessages from "@/pages/Organization/Messages";
import PostConsultingRequest from "@/pages/Organization/PostRequest";
import EditRequest from "@/pages/Organization/EditRequest";
import ManageRequests from "@/pages/Organization/ManageRequests";
import RequestDetail from "@/pages/Organization/RequestDetail";
import ApplicantsList from "@/pages/Organization/ApplicantsList";

// Admin pages
import AdminLogin from "@/pages/Admin/Login";
import AdminDashboard from "@/pages/Admin/Dashboard";
import AdminUsers from "@/pages/Admin/Users";
import AdminSubscriptions from "@/pages/Admin/Subscriptions";
import AdminAnalytics from "@/pages/Admin/Analytics";
import AdminSettings from "@/pages/Admin/Settings";
import AdminProtectedRoute from "@/components/AdminProtectedRoute";

// Find Consultants page
import FindConsultants from "@/pages/Organization/find-consultants";

// Subscription pages
import SubscriptionPlans from "@/pages/Subscription/Plans";
import SubscriptionBilling from "@/pages/Subscription/Billing";
import SubscriptionSuccess from "@/pages/Subscription/Success";

const queryClient = new QueryClient();

const App = () => (
  <AuthProvider>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/logout" element={<Logout />} />
              <Route path="/register" element={<Register />} />
              <Route path="/register/verify-email" element={<VerifyEmail />} />
              <Route path="/verify-email" element={<EmailVerificationSuccess />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              
              {/* Static Pages */}
              <Route path="/about" element={<About />} />
              <Route path="/pricing" element={<SubscriptionPlans />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              
              {/* Account Management */}
              <Route path="/account/settings" element={<AccountSettings />} />
              
              {/* Onboarding - Consultant (Protected but don't require completed onboarding) */}
              <Route path="/onboarding/consultant/step-1" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep1PersonalDetails />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-2" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep2Education />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-3" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep3WorkExperience />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-4" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep4ProfessionalBio />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-5" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep5SkillsServices />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-6" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep6Certifications />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-7" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep7Licenses />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-8" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep8PreferencesPricing />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-9" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep9Review />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-10" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep10Verification />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/step-11" element={
                <ProtectedRoute requireOnboarding={false}>
                  <ConsultantStep11CompleteRegistration />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/consultant/welcome" element={
                <ProtectedRoute requireOnboarding={false}>
                  <WelcomeOnboarding />
                </ProtectedRoute>
              } />
              {/* Onboarding - Organization (Protected but don't require completed onboarding) */}
              <Route path="/onboarding/organization/step-1" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep1BasicInfo />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-2" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep2Contacts />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-3a" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep3aJobBasics />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-3b" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep3bDefaults />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-3c" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep3cPostRequestDecision />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-4a" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep4aJobDescription />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-4b" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep4bSkillsExpertise />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-4c" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep4cScopeDuration />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-4d" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep4dBudgetTerms />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-5" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep5Review />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-6" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep6Verification />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/step-7" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OrganizationStep7CompleteRegistration />
                </ProtectedRoute>
              } />
              <Route path="/onboarding/organization/welcome" element={
                <ProtectedRoute requireOnboarding={false}>
                  <WelcomeOrganization />
                </ProtectedRoute>
              } />
              
              {/* Consultant Routes */}
              <Route path="/consultant/dashboard" element={
                <ProtectedRoute>
                  <ConsultantDashboard />
                </ProtectedRoute>
              } />
              <Route path="/consultant/profile" element={
                <ProtectedRoute>
                  <ConsultantProfile />
                </ProtectedRoute>
              } />
              <Route path="/consultant/new-profile" element={
                <ProtectedRoute>
                  <ConsultantNewProfile />
                </ProtectedRoute>
              } />
              <Route path="/consultant/documents" element={
                <ProtectedRoute>
                  <ConsultantDocuments />
                </ProtectedRoute>
              } />
              <Route path="/consultant/availability" element={
                <ProtectedRoute>
                  <ConsultantAvailability />
                </ProtectedRoute>
              } />
              <Route path="/consultant/preferences" element={
                <ProtectedRoute>
                  <ConsultantPreferences />
                </ProtectedRoute>
              } />
              <Route path="/consultant/messages" element={
                <ProtectedRoute>
                  <ConsultantMessages />
                </ProtectedRoute>
              } />
              <Route path="/consultant/my-jobs" element={
                <ProtectedRoute>
                  <ConsultantMyJobs />
                </ProtectedRoute>
              } />
              <Route path="/consultant/gig/:gigId" element={
                <ProtectedRoute>
                  <ConsultantGigDetail />
                </ProtectedRoute>
              } />
              <Route path="/consultant/jobs" element={
                <ProtectedRoute>
                  <Jobs />
                </ProtectedRoute>
              } />
              
              {/* Organization Routes */}
              <Route path="/organization/dashboard" element={
                <ProtectedRoute>
                  <OrganizationDashboard />
                </ProtectedRoute>
              } />
              <Route path="/organization/profile" element={
                <ProtectedRoute>
                  <OrganizationProfile />
                </ProtectedRoute>
              } />
              <Route path="/organization/profile/public/:id" element={
                <OrganizationPublicProfile />
              } />
              <Route path="/organization/consultant/:id" element={
                <ProtectedRoute>
                  <ConsultantProfile />
                </ProtectedRoute>
              } />
              <Route path="/organization/preferences" element={
                <ProtectedRoute>
                  <OrganizationPreferences />
                </ProtectedRoute>
              } />
              <Route path="/organization/messages" element={
                <ProtectedRoute>
                  <OrganizationMessages />
                </ProtectedRoute>
              } />
              <Route path="/organization/post-request" element={
                <ProtectedRoute>
                  <PostConsultingRequest />
                </ProtectedRoute>
              } />
              <Route path="/organization/edit-request/:id" element={
                <ProtectedRoute>
                  <EditRequest />
                </ProtectedRoute>
              } />
              <Route path="/organization/manage-requests" element={
                <ProtectedRoute>
                  <ManageRequests />
                </ProtectedRoute>
              } />
              <Route path="/organization/request/:id" element={
                <ProtectedRoute>
                  <RequestDetail />
                </ProtectedRoute>
              } />
              <Route path="/organization/request/:id/applicants" element={
                <ProtectedRoute>
                  <ApplicantsList />
                </ProtectedRoute>
              } />
              <Route path="/organization/find-consultants" element={
                <ProtectedRoute>
                  <FindConsultants />
                </ProtectedRoute>
              } />
              
              {/* Admin Routes */}
              <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={
                <AdminProtectedRoute>
                  <AdminDashboard />
                </AdminProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <AdminProtectedRoute>
                  <AdminUsers />
                </AdminProtectedRoute>
              } />
              <Route path="/admin/subscriptions" element={
                <AdminProtectedRoute>
                  <AdminSubscriptions />
                </AdminProtectedRoute>
              } />
              <Route path="/admin/analytics" element={
                <AdminProtectedRoute>
                  <AdminAnalytics />
                </AdminProtectedRoute>
              } />
              <Route path="/admin/settings" element={
                <AdminProtectedRoute>
                  <AdminSettings />
                </AdminProtectedRoute>
              } />
              
              {/* Subscription Routes */}
              <Route path="/subscription/plans" element={<SubscriptionPlans />} />
              <Route path="/subscription/billing" element={<SubscriptionBilling />} />
              <Route path="/subscription/success" element={<SubscriptionSuccess />} />
              
              {/* Catch-all route for 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </AuthProvider>
);

export default App;

