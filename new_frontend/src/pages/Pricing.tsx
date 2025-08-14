
import React, { useState } from 'react';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Check, Sparkles, Users, Zap, Shield, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const Pricing = () => {
  const [isYearly, setIsYearly] = useState(false);

  const plans = [
    {
      name: "Basic",
      monthlyPrice: 99,
      yearlyPrice: 79, // 20% discount
      period: isYearly ? "per month, billed annually" : "per month",
      description: "Perfect for small businesses just getting started",
      features: [
        "Access to 10 consultant profiles",
        "Basic matching algorithm",
        "Email support",
        "1 project at a time",
        "Standard contract templates"
      ],
      cta: "Get Started",
      popular: false,
      icon: <Users className="h-6 w-6" />,
      savings: isYearly ? "Save $240/year" : null,
    },
    {
      name: "Professional",
      monthlyPrice: 249,
      yearlyPrice: 199, // 20% discount
      period: isYearly ? "per month, billed annually" : "per month",
      description: "Ideal for growing businesses with regular consulting needs",
      features: [
        "Access to 50 consultant profiles",
        "Advanced matching algorithm",
        "Priority email and chat support",
        "5 concurrent projects",
        "Consultant verification",
        "Custom contract templates",
        "Basic analytics dashboard"
      ],
      cta: "Get Started",
      popular: true,
      icon: <Zap className="h-6 w-6" />,
      savings: isYearly ? "Save $600/year" : null,
    },
    {
      name: "Enterprise",
      monthlyPrice: 599,
      yearlyPrice: 479, // 20% discount
      period: isYearly ? "per month, billed annually" : "per month",
      description: "For organizations with complex consulting needs",
      features: [
        "Unlimited consultant access",
        "Premium matching with AI recommendations",
        "Dedicated account manager",
        "Unlimited projects",
        "Advanced contract management",
        "Full analytics dashboard",
        "Priority phone support",
        "Custom integrations"
      ],
      cta: "Contact Sales",
      popular: false,
      icon: <Shield className="h-6 w-6" />,
      savings: isYearly ? "Save $1,440/year" : null,
    }
  ];

  const getCurrentPrice = (plan: typeof plans[0]) => {
    return isYearly ? plan.yearlyPrice : plan.monthlyPrice;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1">
        {/* Hero Section - Professional */}
        <section className="relative py-20 md:py-28 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-gray-50">
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center max-w-4xl mx-auto">
              {/* Professional Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/10 border border-blue-200 rounded-full text-sm font-medium text-blue-700 mb-8">
                <Sparkles size={16} className="text-blue-600" />
                <span>Transparent Pricing</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                Simple, Professional Pricing
              </h1>
              
              <p className="text-xl text-gray-600 mb-12 leading-relaxed max-w-3xl mx-auto">
                Choose the plan that fits your organization's needs. All plans include access to our platform and verified consultant network.
              </p>

              {/* Pricing Toggle - Professional Design */}
              <div className="flex items-center justify-center mb-8">
                <div className="bg-gray-100 p-1 rounded-xl inline-flex items-center">
                  <button
                    onClick={() => setIsYearly(false)}
                    className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                      !isYearly 
                        ? 'bg-white text-gray-900 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setIsYearly(true)}
                    className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 relative ${
                      isYearly 
                        ? 'bg-white text-gray-900 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Annual
                    {/* Savings badge */}
                    <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                      Save 20%
                    </span>
                  </button>
                </div>
              </div>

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
                  <span>30-Day Money Back</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Cards - Professional Layout */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {plans.map((plan, index) => (
                <Card
                  key={index}
                  className={`relative transition-all duration-300 hover:shadow-xl group ${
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
                    
                    <CardDescription className="text-gray-600 mb-6">
                      {plan.description}
                    </CardDescription>
                    
                    <div className="text-center">
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-4xl font-bold text-gray-900">
                          ${getCurrentPrice(plan)}
                        </span>
                        <span className="text-gray-500 text-lg">/{isYearly ? 'mo' : 'month'}</span>
                      </div>
                      
                      {isYearly && (
                        <div className="mt-1">
                          <span className="text-sm text-gray-400 line-through">
                            ${plan.monthlyPrice}/mo
                          </span>
                          <span className="ml-2 text-sm text-green-600 font-medium">
                            {plan.savings}
                          </span>
                        </div>
                      )}
                      
                      <p className="text-sm text-gray-500 mt-2">{plan.period}</p>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="flex-1 px-6">
                    <ul className="space-y-4">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                            <Check className="h-3 w-3 text-green-600" />
                          </div>
                          <span className="text-gray-700 text-sm leading-relaxed">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  
                  <div className="p-6 pt-4">
                    <Link to="/subscription/plans">
                      <Button 
                        className={`w-full h-11 font-medium transition-all duration-200 ${
                          plan.popular
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-900 hover:text-gray-900'
                        }`}
                      >
                        {plan.cta}
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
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
                Professional features designed for modern businesses
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Enterprise Security</h3>
                <p className="text-gray-600 text-sm">Bank-level encryption and SOC 2 compliance</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Verified Experts</h3>
                <p className="text-gray-600 text-sm">All consultants undergo rigorous verification</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">24/7 Support</h3>
                <p className="text-gray-600 text-sm">Round-the-clock professional support</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="max-w-3xl mx-auto space-y-6">
              <Card className="border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900">Can I change my plan anytime?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.</p>
                </CardContent>
              </Card>

              <Card className="border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900">What payment methods do you accept?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">We accept all major credit cards, PayPal, and bank transfers for enterprise plans.</p>
                </CardContent>
              </Card>

              <Card className="border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900">Is there a free trial?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Yes, we offer a 14-day free trial with full access to all features in your chosen plan.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Pricing;
