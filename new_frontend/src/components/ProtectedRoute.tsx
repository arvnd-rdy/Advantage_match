import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireOnboarding = true 
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If onboarding is required and user hasn't completed it
  if (requireOnboarding && user && !user.onboardingCompleted) {
    // Determine the appropriate onboarding path based on role
    const onboardingPath = user.role === 'consultant' 
      ? '/onboarding/consultant/welcome'
      : '/onboarding/organization/welcome';
    
    // Don't redirect if already on an onboarding page
    if (!location.pathname.startsWith('/onboarding/')) {
      return <Navigate to={onboardingPath} replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;