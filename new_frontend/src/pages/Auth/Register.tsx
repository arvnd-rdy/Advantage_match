
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';

const Register = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const queryParams = new URLSearchParams(location.search);
  const initialRole = queryParams.get('role') || 'consultant';
  
  const [role, setRole] = useState<'consultant' | 'organization'>(initialRole as 'consultant' | 'organization');
  const [isLoading, setIsLoading] = useState(false);
  
  // Form state for consultant
  const [consultantData, setConsultantData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    termsAccepted: false
  });
  
  // Form state for organization
  const [organizationData, setOrganizationData] = useState({
    companyName: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    termsAccepted: false
  });

  const handleRoleChange = (newRole: 'consultant' | 'organization') => {
    setRole(newRole);
    // Reset form data when switching roles
    setConsultantData({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      termsAccepted: false
    });
    setOrganizationData({
      companyName: '',
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      termsAccepted: false
    });
  };

  const handleConsultantChange = (field: string, value: string | boolean) => {
    setConsultantData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOrganizationChange = (field: string, value: string | boolean) => {
    setOrganizationData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (role === 'consultant') {
      const { firstName, lastName, email, password, termsAccepted } = consultantData;
      if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields.",
          variant: "destructive",
        });
        return false;
      }
      if (!termsAccepted) {
        toast({
          title: "Terms Required",
          description: "Please agree to the Terms of Service and Privacy Policy.",
          variant: "destructive",
        });
        return false;
      }
      if (password.length < 6) {
        toast({
          title: "Password Too Short",
          description: "Password must be at least 6 characters long.",
          variant: "destructive",
        });
        return false;
      }
    } else {
      const { companyName, firstName, lastName, email, password, termsAccepted } = organizationData;
      if (!companyName.trim() || !firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields.",
          variant: "destructive",
        });
        return false;
      }
      if (!termsAccepted) {
        toast({
          title: "Terms Required",
          description: "Please agree to the Terms of Service and Privacy Policy.",
          variant: "destructive",
        });
        return false;
      }
      if (password.length < 6) {
        toast({
          title: "Password Too Short",
          description: "Password must be at least 6 characters long.",
          variant: "destructive",
        });
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      let requestData;
      
      if (role === 'consultant') {
        requestData = {
          email: consultantData.email,
          password: consultantData.password,
          role: 'consultant',
          firstName: consultantData.firstName,
          lastName: consultantData.lastName
        };
      } else {
        requestData = {
          email: organizationData.email,
          password: organizationData.password,
          role: 'organization',
          firstName: organizationData.firstName,
          lastName: organizationData.lastName,
          organizationName: organizationData.companyName
        };
      }

      console.log('Sending registration request:', requestData);
      const response = await api.post('/auth/register', requestData);
      console.log('Registration response:', response.data);
      
      if (response.data.success && response.data.data) {
        const { token, tokens, user } = response.data.data;
        
        // Use the token from the response (either direct token or from tokens object)
        const authToken = token || tokens?.accessToken;
        
        if (authToken && user) {
          // Store authentication data
          login(authToken, user);
          
          toast({
            title: "Registration successful",
            description: `Your ${role} account has been created successfully.`,
          });
          
          // Redirect to email verification page
          navigate('/register/verify-email', { 
            state: { 
              email: requestData.email,
              role: role 
            } 
          });
        } else {
          throw new Error('Invalid registration response - missing token or user data');
        }
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error: unknown) {
      let errorMessage = 'An error occurred during registration.';
      
      // Handle Axios error responses
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { 
          response?: { 
            data?: { 
              message?: string;
              success?: boolean;
            };
            status?: number;
          } 
        };
        
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        } else if (axiosError.response?.status === 400) {
          errorMessage = 'Invalid registration data. Please check your information.';
        } else if (axiosError.response?.status === 409) {
          errorMessage = 'An account with this email already exists.';
        } else if (axiosError.response?.status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        }
      } else if (error instanceof Error && error.message) {
        errorMessage = error.message;
      }
      
      // Always show the error to the user
      toast({
        title: "Registration failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      
      <main className="flex-grow flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-lg">
          <Card className="border-0 shadow-lg">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold text-center">
                Create an Account
              </CardTitle>
              <CardDescription className="text-center">
                Sign up for Insight Advantage to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={role} onValueChange={handleRoleChange}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="consultant">I'm a Consultant</TabsTrigger>
                  <TabsTrigger value="organization">I'm an Organization</TabsTrigger>
                </TabsList>
                
                <TabsContent value="consultant">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input 
                          id="firstName" 
                          placeholder="John" 
                          required 
                          value={consultantData.firstName}
                          onChange={(e) => handleConsultantChange('firstName', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input 
                          id="lastName" 
                          placeholder="Doe" 
                          required 
                          value={consultantData.lastName}
                          onChange={(e) => handleConsultantChange('lastName', e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        placeholder="name@example.com" 
                        required 
                        value={consultantData.email}
                        onChange={(e) => handleConsultantChange('email', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input 
                        id="password" 
                        type="password" 
                        placeholder="Create a password" 
                        required 
                        value={consultantData.password}
                        onChange={(e) => handleConsultantChange('password', e.target.value)}
                      />
                      <p className="text-xs text-gray-500">
                        Must be at least 6 characters long
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="terms" 
                        required 
                        checked={consultantData.termsAccepted}
                        onCheckedChange={(checked) => handleConsultantChange('termsAccepted', checked as boolean)}
                      />
                      <Label htmlFor="terms" className="text-sm font-medium leading-none">
                        I agree to the{" "}
                        <Link to="/terms" className="text-brand-blue hover:underline">
                          Terms of Service
                        </Link>
                        {" "}and{" "}
                        <Link to="/privacy" className="text-brand-blue hover:underline">
                          Privacy Policy
                        </Link>
                      </Label>
                    </div>
                    
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? 'Creating Account...' : 'Sign Up as Consultant'}
                    </Button>
                  </form>
                </TabsContent>
                
                <TabsContent value="organization">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input 
                        id="companyName" 
                        placeholder="Acme Inc." 
                        required 
                        value={organizationData.companyName}
                        onChange={(e) => handleOrganizationChange('companyName', e.target.value)}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="orgFirstName">First Name</Label>
                        <Input 
                          id="orgFirstName" 
                          placeholder="Jane" 
                          required 
                          value={organizationData.firstName}
                          onChange={(e) => handleOrganizationChange('firstName', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="orgLastName">Last Name</Label>
                        <Input 
                          id="orgLastName" 
                          placeholder="Smith" 
                          required 
                          value={organizationData.lastName}
                          onChange={(e) => handleOrganizationChange('lastName', e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="workEmail">Work Email</Label>
                      <Input 
                        id="workEmail" 
                        type="email" 
                        placeholder="jane@company.com" 
                        required 
                        value={organizationData.email}
                        onChange={(e) => handleOrganizationChange('email', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="orgPassword">Password</Label>
                      <Input 
                        id="orgPassword" 
                        type="password" 
                        placeholder="Create a password" 
                        required 
                        value={organizationData.password}
                        onChange={(e) => handleOrganizationChange('password', e.target.value)}
                      />
                      <p className="text-xs text-gray-500">
                        Must be at least 6 characters long
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="orgTerms" 
                        required 
                        checked={organizationData.termsAccepted}
                        onCheckedChange={(checked) => handleOrganizationChange('termsAccepted', checked as boolean)}
                      />
                      <Label htmlFor="orgTerms" className="text-sm font-medium leading-none">
                        I agree to the{" "}
                        <Link to="/terms" className="text-brand-blue hover:underline">
                          Terms of Service
                        </Link>
                        {" "}and{" "}
                        <Link to="/privacy" className="text-brand-blue hover:underline">
                          Privacy Policy
                        </Link>
                      </Label>
                    </div>
                    
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? 'Creating Account...' : 'Sign Up as Organization'}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="w-full">
                  Google
                </Button>
                <Button variant="outline" className="w-full">
                  LinkedIn
                </Button>
              </div>
              <div className="text-center text-sm">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-brand-blue hover:underline">
                  Sign in
                </Link>
              </div>
            </CardFooter>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Register;
