import React from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { Sparkles } from 'lucide-react';

const WelcomeOnboarding = () => {
  const navigate = useNavigate();
  const { user, token, updateOnboardingStatus } = useAuth();
  
  const userName = user?.firstName || 'there';
  const userType = user?.role || 'consultant';

  const handleGetStarted = () => {
    if (userType === 'consultant') {
      navigate('/onboarding/consultant/step-1');
    } else {
      navigate('/onboarding/organization/step-1');
    }
  };

  const handleSkipOnboarding = async () => {
    try {
      // Debug: Check if token exists
      console.log('Token available:', !!token);
      console.log('Current auth headers:', api.defaults.headers.common['Authorization']);
      
      // Ensure token is set in headers before making the request
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      } else {
        console.error('No token available for skip onboarding request');
        // Try to get token from storage as fallback
        const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (storedToken) {
          api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        }
      }
      
      // Mark onboarding as skipped (step = -1)
      await api.put('/auth/onboarding', { 
        completed: true, 
        step: -1 
      });
      
      // Update local auth state
      updateOnboardingStatus(true, -1);
      
      // Navigate to dashboard
      if (userType === 'consultant') {
        navigate('/consultant/dashboard');
      } else {
        navigate('/organization/dashboard');
      }
    } catch (error) {
      console.error('Failed to skip onboarding:', error);
      // Still navigate to dashboard even if API call fails
      if (userType === 'consultant') {
        navigate('/consultant/dashboard');
      } else {
        navigate('/organization/dashboard');
      }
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
                <Sparkles size={20} className="text-white" />
              </div>
              <span className="text-xl font-semibold text-gray-900">Insight Advantage</span>
            </div>
            <div className="text-sm text-gray-500">
              {userType === 'consultant' ? 'Consultant Onboarding' : 'Organization Onboarding'}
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
                <Sparkles size={16} className="text-blue-500" />
                <span>Welcome aboard!</span>
              </div>
              
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                  Hey {userName}, let's get you
                </span>
                <span className="bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent block">
                  set up for success
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed">
                Complete your profile to unlock opportunities and connect with organizations looking for your expertise.
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">What you'll accomplish:</h2>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-brand-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Complete Your Profile</h3>
                    <p className="text-gray-600">Share your expertise, experience, and what makes you unique</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Set Your Preferences</h3>
                    <p className="text-gray-600">Define your ideal projects, rates, and availability</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-200 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-brand-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Start Connecting</h3>
                    <p className="text-gray-600">Get matched with organizations and opportunities that fit your expertise</p>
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
                <span>Step 1 of 11</span>
                <span>•</span>
                <span>Takes about 10-15 minutes</span>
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
                    
                    {/* Main character */}
                    <circle cx="200" cy="160" r="40" fill="#2563EB"/>
                    <rect x="160" y="200" width="80" height="100" rx="40" fill="#2563EB"/>
                    
                    {/* Arms */}
                    <rect x="140" y="220" width="20" height="60" rx="10" fill="#2563EB"/>
                    <rect x="240" y="220" width="20" height="60" rx="10" fill="#2563EB"/>
                    
                    {/* Document/Profile */}
                    <rect x="280" y="180" width="80" height="100" rx="8" fill="white" stroke="#E5E7EB" strokeWidth="2"/>
                    <rect x="290" y="200" width="60" height="4" rx="2" fill="#6B7280"/>
                    <rect x="290" y="210" width="40" height="4" rx="2" fill="#9CA3AF"/>
                    <rect x="290" y="220" width="50" height="4" rx="2" fill="#9CA3AF"/>
                    <rect x="290" y="240" width="60" height="4" rx="2" fill="#6B7280"/>
                    <rect x="290" y="250" width="35" height="4" rx="2" fill="#9CA3AF"/>
                    
                    {/* Checkmark */}
                    <circle cx="320" cy="270" r="15" fill="#2563EB"/>
                    <path d="M315 270 L318 273 L325 266" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    
                    {/* Connection lines */}
                    <path d="M240 250 Q260 240 280 230" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" opacity="0.6"/>
                    
                    {/* Floating elements */}
                    <circle cx="120" cy="120" r="8" fill="#3B82F6" opacity="0.6"/>
                    <circle cx="320" cy="100" r="6" fill="#8B5CF6" opacity="0.6"/>
                    <circle cx="80" cy="280" r="10" fill="#F59E0B" opacity="0.6"/>
                    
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
                  <div className="text-2xl font-bold text-brand-blue">11</div>
                  <div className="text-xs text-gray-500">Steps</div>
                </div>
                
                <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl p-4 shadow-lg border border-gray-100">
                  <div className="text-2xl font-bold text-brand-navy">15m</div>
                  <div className="text-xs text-gray-500">Average</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeOnboarding;