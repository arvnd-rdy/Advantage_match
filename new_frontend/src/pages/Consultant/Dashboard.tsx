
import React, { useEffect, useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import DashboardSidebar from '@/components/DashboardSidebar';

import DashboardCard from '@/components/DashboardCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Check, File, Bell, Calendar, Mail, Clock, BarChart2, CreditCard, Crown, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import ConsultantTopNav from '@/components/ConsultantTopNav';
import ConsultantLayout from '@/components/ConsultantLayout';
import OnboardingPrompt from '@/components/OnboardingPrompt';
import OnboardingBanner from '@/components/OnboardingBanner';
import { useAuth } from '@/contexts/AuthContext';
import useOnboardingStatus from '@/hooks/useOnboardingStatus';
import subscriptionService, { Subscription } from '@/services/subscriptionService';

const ConsultantDashboard = () => {
  const { user } = useAuth();
  const {
    currentStatus,
    loading: onboardingLoading,
    hasSkippedOnboarding,
    hasCompletedOnboarding,
    isOnboardingInProgress,
    hasNotStartedOnboarding,
    shouldShowOnboardingPrompts,
    isOnboardingTrulyComplete
  } = useOnboardingStatus();
  
  // Get actual profile completion or default to 0
  const profileCompletion = currentStatus?.profileCompletion || 0;
  const userName = user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.firstName || "there";
  
  // Debug logging for onboarding status
  console.log('=== DASHBOARD DEBUG ===');
  console.log('currentStatus:', currentStatus);
  console.log('profileCompletion:', profileCompletion);
  console.log('hasCompletedOnboarding:', hasCompletedOnboarding);
  console.log('hasNotStartedOnboarding:', hasNotStartedOnboarding);
  console.log('hasSkippedOnboarding:', hasSkippedOnboarding);
  console.log('isOnboardingInProgress:', isOnboardingInProgress);
  console.log('shouldShowOnboardingPrompts:', shouldShowOnboardingPrompts);
  console.log('onboardingLoading:', onboardingLoading);
  
  // State for subscription data
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);

  // Mock consultant data
  const consultantData = {
    name: userName,
    profileCompletion,
    documentsToUpload: ["Professional Insurance", "Certifications"],
    upcomingActions: [
      { title: "Complete profile", completed: false, link: "/consultant/profile" },
      { title: "Upload required documents", completed: false, link: "/consultant/documents" },
      { title: "Set availability schedule", completed: true, link: "/consultant/availability" },
    ],
    messages: [
      { 
        id: "1", 
        sender: "Sarah Miller", 
        company: "Tech Solutions Inc.", 
        preview: "We're interested in your expertise for our upcoming project...", 
        time: "2 hours ago",
        read: false
      },
      { 
        id: "2", 
        sender: "David Wilson", 
        company: "Global Finance", 
        preview: "Following up on our discussion about the consulting opportunity...", 
        time: "Yesterday",
        read: true
      },
    ],
  };

  // Fetch subscription data
  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        setSubscriptionLoading(true);
        
        // Check if user just completed a subscription
        const subscriptionComplete = sessionStorage.getItem('subscriptionComplete');
        const newSubscriptionData = sessionStorage.getItem('newSubscriptionData');
        
        if (subscriptionComplete === 'true' && newSubscriptionData) {
          // Use the new subscription data from session storage
          const parsedSubscription = JSON.parse(newSubscriptionData);
          setSubscription(parsedSubscription);
          
          // Clear the session storage after using it
          sessionStorage.removeItem('subscriptionComplete');
          sessionStorage.removeItem('newSubscriptionData');
        } else {
          // Fetch from API as usual
          const currentSubscription = await subscriptionService.getCurrentSubscription();
          setSubscription(currentSubscription);
        }
      } catch (error) {
        console.error('Error fetching subscription:', error);
        // If no subscription found, that's okay - user might be on free plan
      } finally {
        setSubscriptionLoading(false);
      }
    };

    fetchSubscription();
  }, []);

  const [showCongrats, setShowCongrats] = useState(false);
  
  // Show onboarding components based on actual status
  const shouldShowPrompt = shouldShowOnboardingPrompts && (hasNotStartedOnboarding || hasSkippedOnboarding);
  const shouldShowBanner = !isOnboardingTrulyComplete || profileCompletion < 100;
  
  const [showOnboardingPrompt, setShowOnboardingPrompt] = useState(shouldShowPrompt);
  const [showOnboardingBanner, setShowOnboardingBanner] = useState(shouldShowBanner);

  useEffect(() => {
    // Show modal if onboarding just completed
    if (localStorage.getItem('onboardingComplete') === 'true') {
      setShowCongrats(true);
      localStorage.removeItem('onboardingComplete');
    }
  }, []);

  // Update component visibility based on onboarding status changes
  useEffect(() => {
    if (!onboardingLoading) {
      // Always show prompts if onboarding is incomplete
      const shouldShowPromptNow = shouldShowOnboardingPrompts;
      const shouldShowBannerNow = !isOnboardingTrulyComplete || profileCompletion < 100;
      
      setShowOnboardingPrompt(shouldShowPromptNow);
      setShowOnboardingBanner(shouldShowBannerNow);
    }
  }, [onboardingLoading, shouldShowOnboardingPrompts, isOnboardingTrulyComplete, profileCompletion]);

  const handleCloseCongrats = () => setShowCongrats(false);

  return (
    <ConsultantLayout>
      {/* Congratulatory modal */}
      <Dialog open={showCongrats} onOpenChange={setShowCongrats}>
        <DialogContent className="max-w-md w-full p-0">
          <DialogHeader className="p-8 pb-0">
            <DialogTitle className="text-2xl mb-4 text-center">Congratulations!</DialogTitle>
          </DialogHeader>
          <div className="p-8 pt-4 flex flex-col items-center justify-center">
            <span className="mb-4">
              <svg className="w-16 h-16 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="#22c55e" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2l4-4" stroke="#fff" /></svg>
            </span>
            <div className="text-green-700 font-semibold text-lg mb-2 text-center">Your profile is now complete and verified.</div>
            <div className="text-gray-600 text-center mb-6">Welcome to Insight Advantage! You can now explore jobs, connect with organizations, and make the most of your new account.</div>
            <DialogFooter className="w-full flex justify-center">
              <Button className="bg-green-600 hover:bg-green-700 text-white px-8" onClick={handleCloseCongrats}>Get Started</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
      <main className="p-6">
        {/* Onboarding Prompt - Show if user skipped onboarding */}
        {showOnboardingPrompt && (
          <div className="mb-6">
            <OnboardingPrompt 
              userType="consultant" 
              onDismiss={() => setShowOnboardingPrompt(false)}
            />
          </div>
        )}

        {/* Profile Completion Banner - Show if profile is incomplete */}
        {showOnboardingBanner && (
          <div className="mb-6">
            <OnboardingBanner 
              userType="consultant" 
              profileCompletion={consultantData.profileCompletion}
              onDismiss={() => setShowOnboardingBanner(false)}
            />
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome, {consultantData.name}!</h1>
          <p className="text-gray-600">
            {hasCompletedOnboarding 
              ? "Here's a quick overview of your profile and recent activity."
              : "Complete your onboarding to unlock all platform features and start connecting with clients."
            }
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Profile Completion Card */}
          <DashboardCard
            title="Onboarding Status"
            description="Complete your onboarding to build a strong consultant profile."
            icon={<BarChart2 size={20} />}
          >
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{consultantData.profileCompletion}% Complete</span>
                  <span className="text-muted-foreground">{100 - consultantData.profileCompletion}% remaining</span>
                </div>
                <Progress value={consultantData.profileCompletion} className="h-2" />
                {hasNotStartedOnboarding || hasSkippedOnboarding ? (
                  <Link to="/onboarding/consultant/welcome">
                    <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700">Start Onboarding</Button>
                  </Link>
                ) : isOnboardingInProgress ? (
                  <Link to={`/onboarding/consultant/step-${user?.onboardingStep || 1}`}>
                    <Button className="w-full mt-4 bg-orange-600 hover:bg-orange-700">Continue Onboarding</Button>
                  </Link>
                ) : (
                  <Link to="/consultant/profile">
                    <Button className="w-full mt-4">View Profile</Button>
                  </Link>
                )}
              </div>
          </DashboardCard>

          {/* Documents Needed Card */}
          <DashboardCard
            title="Documents Needed"
            description="Upload required documents to verify your profile."
            icon={<File size={20} />}
          >
            <div className="space-y-3">
              {consultantData.documentsToUpload.length > 0 ? (
                consultantData.documentsToUpload.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{doc}</span>
                    <Badge variant="outline" className="text-yellow-600 bg-yellow-50">
                      Required
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">All required documents uploaded!</p>
              )}
              <Link to="/consultant/documents">
                <Button variant="link" className="p-0 h-auto text-sm">
                  Upload Documents
                </Button>
              </Link>
            </div>
          </DashboardCard>

          {/* Subscription Card */}
          <DashboardCard
            title="Subscription"
            description="Manage your subscription and billing."
            icon={<Crown size={20} />}
          >
            {subscriptionLoading ? (
              <div className="space-y-3">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ) : subscription ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{subscription.plan.name} Plan</p>
                    <p className="text-xs text-gray-500">
                      {subscription.endDate ? `Next billing: ${new Date(subscription.endDate).toLocaleDateString()}` : 'No billing date'}
                    </p>
                  </div>
                  <Badge className={`${
                    subscription.status === 'active' ? 'bg-green-100 text-green-800' :
                    subscription.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  } hover:bg-opacity-80`}>
                    {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-600">Current Features:</p>
                  <div className="space-y-1">
                    {subscription.plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center text-xs">
                        <Check className="h-3 w-3 text-green-600 mr-2" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <Link to="/subscription/plans">
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white">
                      <Zap className="h-4 w-4 mr-2" />
                      {subscription.plan.price > 0 ? 'Upgrade Plan' : 'View Plans'}
                    </Button>
                  </Link>
                  <Link to="/subscription/billing">
                    <Button variant="outline" className="w-full text-sm">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Manage Billing
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-3">No active subscription</p>
                  <p className="text-xs text-gray-500 mb-4">You're currently on the free plan</p>
                </div>
                
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-600">Free Plan Features:</p>
                  <div className="space-y-1">
                    <div className="flex items-center text-xs">
                      <Check className="h-3 w-3 text-green-600 mr-2" />
                      <span>Professional profile</span>
                    </div>
                    <div className="flex items-center text-xs">
                      <Check className="h-3 w-3 text-green-600 mr-2" />
                      <span>2 document uploads</span>
                    </div>
                    <div className="flex items-center text-xs">
                      <Check className="h-3 w-3 text-green-600 mr-2" />
                      <span>3 monthly applications</span>
                    </div>
                    <div className="flex items-center text-xs">
                      <Check className="h-3 w-3 text-green-600 mr-2" />
                      <span>Basic support</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <Link to="/subscription/plans">
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white">
                      <Zap className="h-4 w-4 mr-2" />
                      Upgrade to Pro
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </DashboardCard>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Next Steps Card */}
          <DashboardCard
            title="Next Steps"
            description="Complete your onboarding to unlock all features."
            icon={<Bell size={20} />}
          >
            <div className="space-y-3">
              {consultantData.upcomingActions.map((action, index) => (
                <div key={index} className="flex items-center">
                  <div className={`flex-shrink-0 p-1 rounded-full mr-3 ${
                    action.completed ? 'bg-green-100' : 'bg-blue-100'
                  }`}>
                    {action.completed ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Clock className="h-4 w-4 text-brand-blue" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-medium flex items-center">
                      <span>{action.title}</span>
                      {action.completed && (
                        <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">
                          Complete
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DashboardCard>

          {/* Quick Actions Card */}
          <DashboardCard
            title="Quick Actions"
            description="Jump to common tasks."
            icon={<Clock size={20} />}
          >
            <div className="grid grid-cols-2 gap-3">
              <Link to="/consultant/my-jobs">
                <Button variant="outline" className="w-full">Find Jobs</Button>
              </Link>
              <Link to="/consultant/profile">
                <Button variant="outline" className="w-full">Edit Profile</Button>
              </Link>
              <Link to="/consultant/availability">
                <Button variant="outline" className="w-full">Set Availability</Button>
              </Link>
            </div>
          </DashboardCard>

          {/* Recent Messages Card */}
          <DashboardCard
            title="Recent Messages"
            description="Your latest communications."
            icon={<Mail size={20} />}
          >
            <div className="space-y-3">
              {consultantData.messages.length > 0 ? (
                consultantData.messages.slice(0, 2).map((message) => ( // Show only top 2 messages
                  <div key={message.id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-1">
                      <div className={`w-2 h-2 rounded-full ${message.read ? 'bg-gray-300' : 'bg-brand-blue'}`}></div>
                    </div>
                    <div className="text-sm">
                      <p className="font-medium">
                        {message.sender} <span className="font-normal text-gray-500">({message.company})</span>
                      </p>
                      <p className="text-gray-500 truncate">{message.preview}</p>
                      <p className="text-xs text-gray-400 mt-1">{message.time}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No new messages.</p>
              )}
            </div>
          </DashboardCard>
        </div>
      </main>
    </ConsultantLayout>
  );
};

export default ConsultantDashboard;
