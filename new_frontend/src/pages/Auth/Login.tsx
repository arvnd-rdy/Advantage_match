import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Users, TrendingUp, Shield, CheckCircle } from 'lucide-react';
import api from '@/services/api';

const Login = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await api.post('/auth/login', { email, password });
      const { tokens, user } = response.data.data;
      
      // Get the access token from tokens object
      const accessToken = tokens?.accessToken;
      
      if (!accessToken) {
        throw new Error('No access token received');
      }
      
      // Store token with remember me preference
      login(accessToken, user, rememberMe);
      
      // Ensure axios headers are set immediately
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      toast({
        title: "Login successful",
        description: "Welcome back to Insight Advantage.",
      });
      
      // Check if onboarding is completed
      if (!user.onboardingCompleted) {
        // Redirect to appropriate onboarding flow
        if (user.role === 'consultant') {
          navigate('/onboarding/consultant/welcome');
        } else if (user.role === 'organization') {
          navigate('/onboarding/organization/welcome');
        } else {
          navigate('/');
        }
      } else {
        // Normal dashboard redirect for completed users
        if (user.role === 'consultant') {
          navigate('/consultant/dashboard');
        } else if (user.role === 'organization') {
          navigate('/organization/dashboard');
        } else {
          navigate('/');
        }
      }
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.response?.data?.message || "An error occurred during login.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <div className="min-h-screen flex">
        {/* Left Side - Professional Content */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 relative overflow-hidden">
          {/* Background decorative elements */}
          <div className="absolute inset-0">
            <div className="absolute top-20 left-20 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-32 right-20 w-40 h-40 bg-blue-500/10 rounded-full blur-2xl"></div>
            <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
          </div>
          
          <div className="relative z-10 flex flex-col justify-center px-16 text-white">
            <div className="mb-8">
              <h1 className="text-4xl font-bold mb-4 leading-tight">
                Welcome to
                <span className="block bg-gradient-to-r from-blue-200 to-white bg-clip-text text-transparent">
                  Insight Advantage
                </span>
              </h1>
              <p className="text-xl text-blue-100 leading-relaxed">
                The professional platform connecting businesses with expert consultants worldwide.
              </p>
            </div>

            {/* Professional features */}
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-200" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Expert Network</h3>
                  <p className="text-sm text-blue-200">Connect with top-tier consultants</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-200" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Business Growth</h3>
                  <p className="text-sm text-blue-200">Accelerate your business success</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Shield className="h-5 w-5 text-blue-200" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Secure Platform</h3>
                  <p className="text-sm text-blue-200">Enterprise-grade security</p>
                </div>
              </div>
            </div>

            {/* Trust indicators */}
            <div className="mt-12 pt-8 border-t border-white/10">
              <div className="flex items-center gap-2 text-blue-200 text-sm">
                <CheckCircle className="h-4 w-4" />
                <span>Trusted by 500+ organizations worldwide</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 px-8 py-12">
          <div className="w-full max-w-md">
            {/* Professional header for mobile */}
            <div className="lg:hidden text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Insight Advantage</h1>
              <p className="text-gray-600">Professional consulting platform</p>
            </div>

            <Card className="shadow-xl border-0 rounded-xl overflow-hidden">
              <CardHeader className="bg-white px-8 pt-8 pb-6">
                <CardTitle className="text-2xl font-bold text-gray-900 text-center">
                  Welcome Back
                </CardTitle>
                <CardDescription className="text-center text-gray-600 text-base">
                  Sign in to your professional account
                </CardDescription>
              </CardHeader>
              
              <form onSubmit={handleSubmit}>
                <CardContent className="px-8 py-6 bg-white">
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your.email@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={isLoading}
                        className="h-11 border-gray-300 focus:border-blue-600 focus:ring-blue-600/20 rounded-lg"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                        Password
                      </Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={isLoading}
                        className="h-11 border-gray-300 focus:border-blue-600 focus:ring-blue-600/20 rounded-lg"
                      />
                    </div>
                    
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="remember"
                          checked={rememberMe}
                          onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                          disabled={isLoading}
                          className="border-gray-300"
                        />
                        <Label htmlFor="remember" className="text-sm text-gray-600 cursor-pointer">
                          Remember me
                        </Label>
                      </div>
                      <Link
                        to="/forgot-password"
                        className="text-sm text-blue-600 hover:text-blue-700 hover:underline font-medium"
                      >
                        Forgot password?
                      </Link>
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter className="px-8 pb-8 bg-white">
                  <div className="w-full space-y-4">
                    <Button
                      type="submit"
                      className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Signing in...' : 'Sign In'}
                    </Button>
                    
                    <div className="text-center">
                      <span className="text-gray-600">Don't have an account? </span>
                      <Link 
                        to="/register" 
                        className="text-blue-600 hover:text-blue-700 font-medium hover:underline"
                      >
                        Create Account
                      </Link>
                    </div>

                    {/* Professional assurance */}
                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                        <Shield className="h-3 w-3" />
                        <span>Secure & encrypted connection</span>
                      </div>
                    </div>
                  </div>
                </CardFooter>
              </form>
            </Card>

            {/* Additional mobile trust indicator */}
            <div className="lg:hidden mt-6 text-center">
              <p className="text-sm text-gray-500">
                Trusted by 500+ organizations worldwide
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Login;