import React from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { Building2 } from 'lucide-react';

const WelcomeOrganization = () => {
  const navigate = useNavigate();
  const { user, token, updateOnboardingStatus } = useAuth();
  const orgName = user?.firstName || 'there';

  const handleGetStarted = () => {
    navigate('/onboarding/organization/step-1');
  };

  const handleSkipOnboarding = async () => {
    try {
      // Ensure token is set in headers before making the request
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      
      // Mark onboarding as skipped (step = -1)
      await api.put('/auth/onboarding', { 
        completed: true, 
        step: -1 
      });
      
      // Update local auth state
      updateOnboardingStatus(true, -1);
      
      // Navigate to dashboard
      navigate('/organization/dashboard');
    } catch (error) {
      console.error('Failed to skip onboarding:', error);
      // Still navigate to dashboard even if API call fails
      navigate('/organization/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Header */}
      <div className="w-full bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center">
                <Building2 size={20} className="text-white" />
              </div>
              <span className="text-xl font-semibold text-gray-900">Insight Advantage</span>
            </div>
            <div className="text-sm text-gray-500">
              Organization Onboarding
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div className="space-y-8">
            {/* Welcome Header */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-sm border border-blue-200/50 rounded-full text-sm font-medium text-blue-700 shadow-sm">
                <Building2 size={16} className="text-blue-500" />
                <span>Welcome to your journey!</span>
              </div>
              
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                  Welcome {orgName}, let's build
                </span>
                <span className="bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent block">
                  your dream team
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed">
                Set up your organization profile to connect with top-tier consultants who can drive your projects forward.
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">What you'll accomplish:</h2>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-brand-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Create Your Company Profile</h3>
                    <p className="text-gray-600">Share your organization's vision, culture, and what makes you unique</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Define Project Requirements</h3>
                    <p className="text-gray-600">Specify your needs, timelines, and ideal consultant qualifications</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-200 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-brand-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Connect with Top Talent</h3>
                    <p className="text-gray-600">Access pre-vetted consultants matched to your specific needs</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4 pt-4">
              <Button 
                onClick={handleGetStarted} 
                size="lg" 
                className="w-full lg:w-auto px-8 py-3 text-lg font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 group"
              >
                Get Started
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Button>
              
              <Button 
                onClick={handleSkipOnboarding} 
                variant="outline" 
                size="lg" 
                className="w-full lg:w-auto border-gray-300 hover:bg-blue-50 hover:border-blue-500 hover:text-blue-600 transition-all duration-200"
              >
                Skip for now
              </Button>
            </div>

            {/* Progress indicator */}
            <div className="pt-6 border-t border-gray-200">
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <div className="w-2 h-2 bg-brand-blue rounded-full"></div>
                <span>Step 1 of 7</span>
                <span>•</span>
                <span>Takes about 10 minutes</span>
              </div>
            </div>
          </div>

          {/* Right: Illustration */}
          <div className="flex items-center justify-center lg:justify-end">
            <div className="relative">
              {/* Background decoration */}
              <div className="absolute inset-0 bg-gradient-to-br from-brand-blue to-blue-100 rounded-3xl transform rotate-3"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-brand-navy rounded-3xl transform -rotate-3"></div>
              
              {/* Main illustration container */}
              <div className="relative bg-white rounded-3xl p-8 shadow-2xl border border-gray-100">
                <div className="w-80 h-80 flex items-center justify-center">
                  {/* Professional illustration SVG */}
                  <svg className="w-full h-full" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Background circles */}
                    <circle cx="200" cy="200" r="180" fill="url(#gradient1)" opacity="0.1"/>
                    <circle cx="200" cy="200" r="140" fill="url(#gradient2)" opacity="0.1"/>
                    
                    {/* Building */}
                    <rect x="140" y="120" width="120" height="140" rx="8" fill="#2563EB"/>
                    <rect x="150" y="130" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="180" y="130" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="210" y="130" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="240" y="130" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="150" y="160" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="180" y="160" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="210" y="160" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="240" y="160" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="150" y="190" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="180" y="190" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="210" y="190" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="240" y="190" width="20" height="20" rx="2" fill="white" opacity="0.9"/>
                    <rect x="180" y="220" width="40" height="40" rx="4" fill="#1E40AF"/>
                    
                    {/* People around building */}
                    <circle cx="100" cy="220" r="20" fill="#3B82F6"/>
                    <rect x="80" y="240" width="40" height="40" rx="20" fill="#3B82F6"/>
                    
                    <circle cx="300" cy="220" r="20" fill="#8B5CF6"/>
                    <rect x="280" y="240" width="40" height="40" rx="20" fill="#8B5CF6"/>
                    
                    {/* Connection lines */}
                    <path d="M120 240 L140 240" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" opacity="0.6"/>
                    <path d="M260 240 L280 240" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" opacity="0.6"/>
                    
                    {/* Document */}
                    <rect x="320" y="140" width="60" height="80" rx="4" fill="white" stroke="#E5E7EB" strokeWidth="2"/>
                    <rect x="330" y="155" width="40" height="3" rx="1.5" fill="#6B7280"/>
                    <rect x="330" y="165" width="30" height="3" rx="1.5" fill="#9CA3AF"/>
                    <rect x="330" y="175" width="35" height="3" rx="1.5" fill="#9CA3AF"/>
                    <rect x="330" y="185" width="25" height="3" rx="1.5" fill="#9CA3AF"/>
                    
                    {/* Checkmark badge */}
                    <circle cx="360" cy="200" r="12" fill="#10B981"/>
                    <path d="M355 200 L358 203 L365 196" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    
                    {/* Floating elements */}
                    <circle cx="80" cy="100" r="8" fill="#F59E0B" opacity="0.6"/>
                    <circle cx="320" cy="80" r="6" fill="#3B82F6" opacity="0.6"/>
                    <circle cx="360" cy="280" r="10" fill="#8B5CF6" opacity="0.6"/>
                    
                    {/* Stars */}
                    <path d="M60 160 L65 170 L75 170 L67 177 L70 187 L60 180 L50 187 L53 177 L45 170 L55 170 Z" fill="#FCD34D" opacity="0.6"/>
                    <path d="M340 40 L343 46 L349 46 L344 50 L346 56 L340 52 L334 56 L336 50 L331 46 L337 46 Z" fill="#FCD34D" opacity="0.6"/>
                    
                    {/* Gradients */}
                    <defs>
                      <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#2563EB"/>
                        <stop offset="100%" stopColor="#1E40AF"/>
                      </linearGradient>
                      <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3B82F6"/>
                        <stop offset="100%" stopColor="#1D4ED8"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                
                {/* Floating stats */}
                <div className="absolute -top-4 -left-4 bg-white rounded-2xl p-4 shadow-lg border border-gray-100">
                  <div className="text-2xl font-bold text-brand-blue">7</div>
                  <div className="text-xs text-gray-500">Steps</div>
                </div>
                
                <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl p-4 shadow-lg border border-gray-100">
                  <div className="text-2xl font-bold text-brand-navy">10m</div>
                  <div className="text-xs text-gray-500">Setup</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeOrganization;
