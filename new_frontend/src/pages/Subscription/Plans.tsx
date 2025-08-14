
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Sparkles, Users, Building, Zap, Shield, Clock, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const SubscriptionPlans = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const consultantPlans = [
    {
      id: 'consultant-basic',
      name: 'Basic',
      price: '0',
      description: 'Perfect for consultants just getting started in their professional journey.',
      features: [
        {
          name: 'Create a professional profile',
          included: true,
        },
        {
          name: 'Upload up to 2 documents',
          included: true,
        },
        {
          name: 'Apply to up to 3 organizations monthly',
          included: true,
        },
        {
          name: 'Basic availability management',
          included: true,
        },
        {
          name: 'Email support',
          included: true,
        },
        {
          name: 'Upload unlimited documents',
          included: false,
        },
        {
          name: 'Priority profile visibility',
          included: false,
        },
        {
          name: 'Unlimited organization applications',
          included: false,
        },
      ],
      popular: false,
      stripePriceId: null,
      icon: <Users className="h-6 w-6" />,
    },
    {
      id: 'consultant-pro',
      name: 'Professional',
      price: '29',
      description: 'Ideal for established consultants seeking more opportunities and growth.',
      features: [
        {
          name: 'Create a professional profile',
          included: true,
        },
        {
          name: 'Upload unlimited documents',
          included: true,
        },
        {
          name: 'Apply to up to 10 organizations monthly',
          included: true,
        },
        {
          name: 'Advanced availability management',
          included: true,
        },
        {
          name: 'Priority profile visibility',
          included: true,
        },
        {
          name: 'Advanced analytics on profile views',
          included: true,
        },
        {
          name: 'Priority email & chat support',
          included: true,
        },
        {
          name: 'Featured profile status',
          included: false,
        },
      ],
      popular: true,
      stripePriceId: 'price_1Rj4AEFJdFvLjcgWFjta1XvL',
      icon: <Zap className="h-6 w-6" />,
    },
    {
      id: 'consultant-premium',
      name: 'Premium',
      price: '79',
      description: 'For elite consultants wanting maximum exposure and premium benefits.',
      features: [
        {
          name: 'All Professional tier features',
          included: true,
        },
        {
          name: 'Unlimited organization applications',
          included: true,
        },
        {
          name: 'Featured profile status',
          included: true,
        },
        {
          name: 'Direct introduction to organizations',
          included: true,
        },
        {
          name: 'Dedicated account manager',
          included: true,
        },
        {
          name: 'Early access to premium organizations',
          included: true,
        },
        {
          name: 'Priority phone support',
          included: true,
        },
      ],
      popular: false,
      stripePriceId: 'price_1Rj4AvFJdFvLjcgWgcQREMux',
      icon: <Star className="h-6 w-6" />,
    },
  ];
  
  const organizationPlans = [
    {
      id: 'org-basic',
      name: 'Basic',
      price: '0',
      description: 'Perfect for small businesses exploring consulting opportunities.',
      features: [
        {
          name: 'Create company profile',
          included: true,
        },
        {
          name: 'Basic consultant search',
          included: true,
        },
        {
          name: 'Contact up to 3 consultants monthly',
          included: true,
        },
        {
          name: 'View public consultant profiles',
          included: true,
        },
        {
          name: 'Email support',
          included: true,
        },
        {
          name: 'Advanced filtering options',
          included: false,
        },
        {
          name: 'Unlimited consultant messaging',
          included: false,
        },
      ],
      popular: false,
      stripePriceId: null,
      icon: <Building className="h-6 w-6" />,
    },
    {
      id: 'org-business',
      name: 'Business',
      price: '99',
      description: 'Ideal for growing companies with regular consulting needs.',
      features: [
        {
          name: 'Create enhanced company profile',
          included: true,
        },
        {
          name: 'Advanced consultant search & filtering',
          included: true,
        },
        {
          name: 'Contact up to 15 consultants monthly',
          included: true,
        },
        {
          name: 'Access to consultant documents',
          included: true,
        },
        {
          name: 'Team account (up to 5 users)',
          included: true,
        },
        {
          name: 'Priority email & chat support',
          included: true,
        },
        {
          name: 'Basic analytics dashboard',
          included: true,
        },
        {
          name: 'Premium consultant access',
          included: false,
        },
      ],
      popular: true,
      stripePriceId: 'price_1Rj4BiFJdFvLjcgWoQzMfril',
      icon: <Zap className="h-6 w-6" />,
    },
    {
      id: 'org-enterprise',
      name: 'Enterprise',
      price: '299',
      description: 'For large organizations with extensive consulting requirements.',
      features: [
        {
          name: 'All Business tier features',
          included: true,
        },
        {
          name: 'Unlimited consultant contacts',
          included: true,
        },
        {
          name: 'Team account (up to 20 users)',
          included: true,
        },
        {
          name: 'Premium consultant access',
          included: true,
        },
        {
          name: 'Dedicated account manager',
          included: true,
        },
        {
          name: 'Custom integration options',
          included: true,
        },
        {
          name: 'Advanced analytics dashboard',
          included: true,
        },
        {
          name: 'Priority phone support',
          included: true,
        },
      ],
      popular: false,
      stripePriceId: 'price_1Rj4ByFJdFvLjcgWwX1h0Dtv',
      icon: <Shield className="h-6 w-6" />,
    },
  ];

  const handleSelectPlan = (plan) => {
    console.log('Plan selected:', plan);
    
    // Remove React elements from plan object to avoid serialization issues
    const planForNavigation = {
      id: plan.id,
      name: plan.name,
      price: plan.price,
      description: plan.description,
      features: plan.features,
      popular: plan.popular,
      stripePriceId: plan.stripePriceId
    };
    
    toast({
      title: "Plan Selected",
      description: `You've selected the ${plan.name} plan. Proceeding to billing.`,
    });
    
    try {
      navigate('/subscription/billing', { state: { plan: planForNavigation } });
    } catch (error) {
      console.error('Navigation error:', error);
      toast({
        title: "Navigation Error",
        description: "Failed to navigate to billing page. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      
      <main className="flex-grow">
        {/* Hero Section - Professional */}
        <section className="relative py-20 md:py-28 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-gray-50">
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center max-w-4xl mx-auto">
              {/* Professional Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/10 border border-blue-200 rounded-full text-sm font-medium text-blue-700 mb-8">
                <Sparkles size={16} className="text-blue-600" />
                <span>Flexible Plans</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                Choose Your Professional Plan
              </h1>
              
              <p className="text-xl text-gray-600 mb-12 leading-relaxed max-w-3xl mx-auto">
                Select the subscription that best fits your needs and unlock the full potential of our platform.
              </p>

              {/* Trust indicators */}
              <div className="flex justify-center items-center gap-8 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>No Setup Fees</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  <span>Cancel Anytime</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>14-Day Free Trial</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Plans Section - Professional */}
        <section className="py-16 bg-white">
          <div className="container mx-auto max-w-7xl px-6">
            <Tabs defaultValue="consultant" className="space-y-12">
              
              {/* Professional Tab Selector */}
              <div className="flex justify-center">
                <TabsList className="bg-gray-100 p-1 rounded-xl h-auto">
                  <TabsTrigger 
                    value="consultant" 
                    className="px-8 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm text-gray-600 hover:text-gray-900"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    For Consultants
                  </TabsTrigger>
                  <TabsTrigger 
                    value="organization" 
                    className="px-8 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm text-gray-600 hover:text-gray-900"
                  >
                    <Building className="h-4 w-4 mr-2" />
                    For Organizations
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value="consultant">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {consultantPlans.map((plan) => (
                    <Card 
                      key={plan.id} 
                      className={`relative transition-all duration-300 hover:shadow-xl group flex flex-col h-full ${
                        plan.popular 
                          ? 'border-2 border-blue-500 shadow-lg scale-105' 
                          : 'border border-gray-200 shadow-md hover:border-gray-300'
                      }`}
                    >
                      {plan.popular && (
                        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                          <div className="bg-blue-600 text-white text-sm font-semibold px-6 py-2 rounded-full shadow-lg flex items-center gap-2">
                            <Sparkles className="h-4 w-4" />
                            Most Popular
                          </div>
                        </div>
                      )}

                      <CardHeader className="text-center pb-4 pt-8">
                        <div className="flex justify-center mb-4">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            plan.popular 
                              ? 'bg-blue-600 text-white' 
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {plan.icon}
                          </div>
                        </div>
                        
                        <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                          {plan.name}
                        </CardTitle>
                        
                        <CardDescription className="text-gray-600 mb-6 leading-relaxed">
                          {plan.description}
                        </CardDescription>
                        
                        <div className="text-center">
                          <div className="flex items-baseline justify-center gap-1">
                            <span className="text-4xl font-bold text-gray-900">
                              ${plan.price}
                            </span>
                            {plan.price !== '0' && <span className="text-gray-500 text-lg">/month</span>}
                          </div>
                          {plan.price === '0' && (
                            <p className="text-sm text-gray-500 mt-1">Forever free</p>
                          )}
                        </div>
                      </CardHeader>
                      
                      <CardContent className="flex-1 px-6">
                        <ul className="space-y-4">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <div className="flex-shrink-0 mt-0.5">
                                {feature.included ? (
                                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                                    <CheckCircle className="h-3 w-3 text-green-600" />
                                  </div>
                                ) : (
                                  <div className="w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center">
                                    <XCircle className="h-3 w-3 text-gray-400" />
                                  </div>
                                )}
                              </div>
                              <span className={`text-sm leading-relaxed ${
                                feature.included ? 'text-gray-700' : 'text-gray-400'
                              }`}>
                                {feature.name}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                      
                      <CardFooter className="p-6 pt-4">
                        <Button 
                          onClick={() => handleSelectPlan(plan)} 
                          className={`w-full h-11 font-medium transition-all duration-200 ${
                            plan.popular
                              ? 'bg-blue-600 hover:bg-blue-700 text-white'
                              : 'bg-white border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 text-gray-900 hover:text-blue-700'
                          }`}
                        >
                          {plan.price === '0' ? 'Get Started' : 'Subscribe Now'}
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="organization">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {organizationPlans.map((plan) => (
                    <Card 
                      key={plan.id} 
                      className={`relative transition-all duration-300 hover:shadow-xl group flex flex-col h-full ${
                        plan.popular 
                          ? 'border-2 border-blue-500 shadow-lg scale-105' 
                          : 'border border-gray-200 shadow-md hover:border-gray-300'
                      }`}
                    >
                      {plan.popular && (
                        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                          <div className="bg-blue-600 text-white text-sm font-semibold px-6 py-2 rounded-full shadow-lg flex items-center gap-2">
                            <Sparkles className="h-4 w-4" />
                            Most Popular
                          </div>
                        </div>
                      )}

                      <CardHeader className="text-center pb-4 pt-8">
                        <div className="flex justify-center mb-4">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            plan.popular 
                              ? 'bg-blue-600 text-white' 
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {plan.icon}
                          </div>
                        </div>
                        
                        <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                          {plan.name}
                        </CardTitle>
                        
                        <CardDescription className="text-gray-600 mb-6 leading-relaxed">
                          {plan.description}
                        </CardDescription>
                        
                        <div className="text-center">
                          <div className="flex items-baseline justify-center gap-1">
                            <span className="text-4xl font-bold text-gray-900">
                              ${plan.price}
                            </span>
                            {plan.price !== '0' && <span className="text-gray-500 text-lg">/month</span>}
                          </div>
                          {plan.price === '0' && (
                            <p className="text-sm text-gray-500 mt-1">Forever free</p>
                          )}
                        </div>
                      </CardHeader>
                      
                      <CardContent className="flex-1 px-6">
                        <ul className="space-y-4">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <div className="flex-shrink-0 mt-0.5">
                                {feature.included ? (
                                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                                    <CheckCircle className="h-3 w-3 text-green-600" />
                                  </div>
                                ) : (
                                  <div className="w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center">
                                    <XCircle className="h-3 w-3 text-gray-400" />
                                  </div>
                                )}
                              </div>
                              <span className={`text-sm leading-relaxed ${
                                feature.included ? 'text-gray-700' : 'text-gray-400'
                              }`}>
                                {feature.name}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                      
                      <CardFooter className="p-6 pt-4">
                        <Button 
                          onClick={() => handleSelectPlan(plan)} 
                          className={`w-full h-11 font-medium transition-all duration-200 ${
                            plan.popular
                              ? 'bg-blue-600 hover:bg-blue-700 text-white'
                              : 'bg-white border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 text-gray-900 hover:text-blue-700'
                          }`}
                        >
                          {plan.price === '0' ? 'Get Started' : 'Subscribe Now'}
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Professional Features Section */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Choose Insight Advantage?
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Professional features designed for modern businesses and consultants
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Enterprise Security</h3>
                <p className="text-gray-600 text-sm">Bank-level encryption and SOC 2 compliance for your data</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Verified Network</h3>
                <p className="text-gray-600 text-sm">All consultants undergo rigorous verification process</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">24/7 Support</h3>
                <p className="text-gray-600 text-sm">Round-the-clock professional support when you need it</p>
              </div>
            </div>
          </div>
        </section>

        {/* Custom Plan CTA - Professional */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-6">
            <Card className="max-w-4xl mx-auto border border-gray-200 shadow-lg">
              <CardContent className="p-8 md:p-12">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="text-center md:text-left">
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">Need a Custom Solution?</h3>
                    <p className="text-gray-600 text-lg leading-relaxed">
                      Contact us for enterprise-level solutions tailored to your specific business requirements.
                    </p>
                    
                    {/* Professional features */}
                    <div className="flex flex-wrap gap-4 mt-4 justify-center md:justify-start">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>Custom Integrations</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>Dedicated Support</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>Volume Discounts</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <Link to="/contact">
                      <Button className="bg-blue-600 hover:bg-blue-700 text-white h-12 px-8 font-medium">
                        Contact Sales
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default SubscriptionPlans;
