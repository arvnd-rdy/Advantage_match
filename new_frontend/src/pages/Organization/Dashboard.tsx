
import React, { useEffect, useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import DashboardSidebar from '@/components/DashboardSidebar';

import DashboardCard from '@/components/DashboardCard';
import ConsultantCard from '@/components/ConsultantCard';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Search, Clock, Building, Users, Plus, FolderOpen, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

import OrganizationNavBar from '@/components/OrganizationNavBar';
import OnboardingPrompt from '@/components/OnboardingPrompt';
import OnboardingBanner from '@/components/OnboardingBanner';
import { useAuth } from '@/contexts/AuthContext';
import subscriptionService, { Subscription } from '@/services/subscriptionService';

const OrganizationDashboard = () => {
  const { user, refreshUser } = useAuth();
  
  // State for subscription data
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  
  // Calculate actual profile completion based on onboarding step
  const calculateProfileCompletion = () => {
    if (!user) return 0;
    // If onboarding is completed (regardless of step), profile is 100% complete
    if (user.onboardingCompleted) return 100;
    // Organization has 7 steps total
    return Math.round((user.onboardingStep / 7) * 100);
  };
  
  // Mock organization data
  const organizationData = {
    name: user?.firstName || "Emma Rodriguez",
    companyName: "TechVision Inc.",
    profileCompletion: calculateProfileCompletion(),
    recentSearches: [
      { id: "1", query: "Strategy consultants in Boston", date: "2 days ago" },
      { id: "2", query: "Digital marketing experts", date: "Last week" },
    ],
    recentConsultants: [
      {
        id: "1",
        name: "John Mitchell",
        title: "Strategy Consultant",
        location: "Boston, MA",
        hourlyRate: "$180",
        availability: "Full-time",
        expertise: ["Strategy", "Business Development", "Market Research"],
        description: "Experienced strategy consultant specializing in business development and market research.",
        avatarUrl: ""
      },
      {
        id: "2",
        name: "Lisa Chen",
        title: "Digital Marketing Specialist",
        location: "San Francisco, CA",
        hourlyRate: "$150",
        availability: "Part-time",
        expertise: ["SEO", "Social Media", "Content Strategy"],
        description: "Digital marketing specialist with expertise in SEO and content strategy.",
        avatarUrl: ""
      },
    ],
  };

  const [showCongrats, setShowCongrats] = useState(false);
  const [showOnboardingPrompt, setShowOnboardingPrompt] = useState(true);
  const [showOnboardingBanner, setShowOnboardingBanner] = useState(true);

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

  useEffect(() => {
    // Refresh user data to get latest onboarding status
    refreshUser();
    
    // Show modal only if not shown before and onboarding is complete
    if (!localStorage.getItem('orgProfileCongratsShown') && user?.onboardingCompleted) {
      setShowCongrats(true);
      localStorage.setItem('orgProfileCongratsShown', 'true');
    }
  }, []);
  
  // Re-check congrats modal when user data changes
  useEffect(() => {
    if (!localStorage.getItem('orgProfileCongratsShown') && user?.onboardingCompleted) {
      setShowCongrats(true);
      localStorage.setItem('orgProfileCongratsShown', 'true');
    }
  }, [user]);

  return (
    <>
      <OrganizationNavBar />
      <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        
        <div className="flex-1">
          
          
          <main className="p-6 max-w-7xl mx-auto">
            {/* Onboarding Prompt - Show only if user hasn't completed onboarding */}
            {showOnboardingPrompt && !user?.onboardingCompleted && (
              <div className="mb-6">
                <OnboardingPrompt 
                  userType="organization" 
                  onDismiss={() => setShowOnboardingPrompt(false)}
                />
              </div>
            )}

            {/* Profile Completion Banner - Show if profile is incomplete */}
            {showOnboardingBanner && organizationData.profileCompletion < 100 && (
              <div className="mb-6">
                <OnboardingBanner 
                  userType="organization" 
                  profileCompletion={organizationData.profileCompletion}
                  onDismiss={() => setShowOnboardingBanner(false)}
                />
              </div>
            )}

            <div className="mb-8">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    Welcome, {organizationData.name}
                  </h2>
                  <p className="text-gray-600">
                    Find the perfect consultant for your organization's needs.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Link to="/organization/manage-requests">
                    <Button variant="outline">
                      <FolderOpen className="h-4 w-4 mr-2" />
                      Manage Requests
                    </Button>
                  </Link>
                  <Link to="/organization/post-request">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Post New Request
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <DashboardCard 
                title="Onboarding Status" 
                description="Complete your onboarding to set up your company profile"
                icon={<Building size={20} />}
              >
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{organizationData.profileCompletion}% Complete</span>
                    <span className="text-muted-foreground">{100 - organizationData.profileCompletion}% remaining</span>
                  </div>
                  <Progress value={organizationData.profileCompletion} className="h-2" />
                  {!user?.onboardingCompleted ? (
                    <Link to="/onboarding/organization/welcome">
                      <Button variant="link" className="p-0 h-auto text-sm text-blue-600">
                        Start Onboarding Setup
                      </Button>
                    </Link>
                  ) : (
                    <Link to="/organization/profile">
                      <Button variant="link" className="p-0 h-auto text-sm">
                        View Profile
                      </Button>
                    </Link>
                  )}
                </div>
              </DashboardCard>
              
              <DashboardCard 
                title="Recent Searches" 
                description="Your recent consultant searches"
                icon={<Search size={20} />}
              >
                <div className="space-y-3">
                  {organizationData.recentSearches.map((search) => (
                    <div key={search.id} className="flex items-center justify-between">
                      <div className="text-sm">
                        <p className="font-medium">{search.query}</p>
                        <p className="text-gray-500 text-xs">{search.date}</p>
                      </div>
                      <Button variant="ghost" size="sm">View</Button>
                    </div>
                  ))}
                  <Link to="/organization/find-consultants">
                    <Button variant="link" className="p-0 h-auto text-sm">
                      New Search
                    </Button>
                  </Link>
                </div>
              </DashboardCard>
              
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
                      <p className="text-xs font-medium text-gray-600">
                        Plan Features:
                      </p>
                      <ul className="text-xs text-gray-500 space-y-1">
                        {subscription.plan.features?.slice(0, 3).map((feature, index) => (
                          <li key={index} className="flex items-center">
                            <span className="w-1 h-1 bg-green-500 rounded-full mr-2"></span>
                            {feature}
                          </li>
                        ))}
                        {subscription.plan.features?.length > 3 && (
                          <li className="text-xs text-blue-600">+{subscription.plan.features.length - 3} more features</li>
                        )}
                      </ul>
                    </div>
                    
                    <div className="pt-2 border-t">
                      <Link to="/subscription/plans">
                        <Button variant="outline" size="sm" className="w-full">
                          Manage Billing
                        </Button>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-900">No Active Subscription</p>
                      <p className="text-xs text-gray-500 mb-3">Upgrade to unlock premium features</p>
                      <Link to="/subscription/plans">
                        <Button size="sm" className="w-full">
                          Upgrade to Pro
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </DashboardCard>
            </div>
            
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">Recently Viewed Consultants</h3>
                <Link to="/organization/find-consultants">
                  <Button variant="outline">Find More Consultants</Button>
                </Link>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {organizationData.recentConsultants.map((consultant) => (
                  <ConsultantCard 
                    key={consultant.id}
                    id={consultant.id}
                    user_id={consultant.user_id}
                    name={consultant.name}
                    title={consultant.title}
                    location={consultant.location}
                    hourlyRate={consultant.hourlyRate}
                    availability={consultant.availability}
                    expertise={consultant.expertise}
                    description={consultant.description || "No description provided."}
                    avatarUrl={consultant.avatarUrl || ""}
                  />
                ))}
              </div>
            </div>
            
            <div>
              <DashboardCard 
                title="Insight Advantage Inc. Team" 
                description="Have questions? Our team is here to help."
                icon={<Users size={20} />}
              >
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-4">
                  <p className="text-sm">
                    Need help finding the perfect consultant? Our team can assist you with personalized recommendations.
                  </p>
                </div>
                <div className="flex space-x-4">
                  <Button variant="outline">Contact Support</Button>
                  <Button>Schedule a Call</Button>
                </div>
              </DashboardCard>
            </div>
          </main>
        </div>
      </div>
      {/* Congratulations Modal */}
      <Dialog open={showCongrats} onOpenChange={setShowCongrats}>
        <DialogContent className="max-w-md mx-auto text-center">
          <DialogHeader>
            <DialogTitle>Congratulations!</DialogTitle>
          </DialogHeader>
          <div className="text-lg text-gray-700 mb-4">Your organization profile is complete. Welcome to Insight Advantage!</div>
          <DialogFooter>
            <button
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              onClick={() => setShowCongrats(false)}
            >
              Close
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
    </>
  );
};

export default OrganizationDashboard;
